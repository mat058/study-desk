import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';

// Passwörter und Session-IDs (D25, D34). Reine Funktionen: kein Datenbankzugriff,
// kein SvelteKit. So lässt sich alles ohne Datenbank testen (auth.test.js).

// scrypt in der asynchronen Variante: rechnet im Hintergrund und blockiert den Server nicht
const scryptAsync = promisify(scrypt);

const SALT_BYTES = 16;
const HASH_BYTES = 64;

// Kosten von scrypt nach OWASP-Minimum (Password Storage Cheat Sheet): N = 2^17, r = 8, p = 1.
// Speicherbedarf pro Hash etwa 128 * N * r Bytes = 128 MiB. Je teurer ein Hash, desto langsamer
// kommt ein Angreifer voran, der gestohlene Hashes durchprobiert. Dauer auf Matteos Mac: siehe D34.
const SCRYPT_LOG_N = 17;
const SCRYPT_R = 8;
const SCRYPT_P = 1;

// Grenzen für Parameter, die aus einem gespeicherten Hash gelesen werden.
// So kann auch ein verdorbener Eintrag in der Datenbank den Server nicht mit Riesenwerten lahmlegen.
const LOG_N_MIN = 14;
const LOG_N_MAX = 18;
const R_MAX = 8;
const P_MAX = 4;

const TAG_MS = 24 * 60 * 60 * 1000;
export const SESSION_TAGE_ANGEMELDET_BLEIBEN = 30;
export const SESSION_TAGE_STANDARD = 1;

// Rechnet den scrypt-Hash. maxmem muss Node ausdrücklich erlaubt werden: Der Standard von 32 MiB
// reicht für N = 2^17 nicht (Fehler «memory limit exceeded»). Doppelter Bedarf als Spielraum.
function rechneScrypt(passwort, salt, logN, r, p) {
	const N = 2 ** logN;
	return scryptAsync(passwort, salt, HASH_BYTES, { N, r, p, maxmem: 2 * 128 * N * r });
}

// Baut den gespeicherten Text: «scrypt$17$8$1$salt$hash» (Salt und Hash als hex).
// Die Parameter stehen mit drin. So können wir die Kosten später erhöhen, und alte Hashes
// lassen sich trotzdem noch prüfen, weil pruefePasswort ihre eigenen Parameter liest.
function hashAlsText(logN, r, p, salt, hash) {
	return ['scrypt', logN, r, p, salt.toString('hex'), hash.toString('hex')].join('$');
}

function ganzzahlZwischen(wert, min, max) {
	return Number.isInteger(wert) && wert >= min && wert <= max;
}

// Liest einen gespeicherten Hash. Gibt null zurück, wenn Format oder Parameter nicht stimmen.
function lies(gespeichert) {
	const teile = gespeichert.split('$');
	if (teile.length !== 6 || teile[0] !== 'scrypt') return null;

	const [logN, r, p] = teile.slice(1, 4).map(Number);
	const zahlenOk =
		ganzzahlZwischen(logN, LOG_N_MIN, LOG_N_MAX) &&
		ganzzahlZwischen(r, 1, R_MAX) &&
		ganzzahlZwischen(p, 1, P_MAX);
	if (!zahlenOk) return null;

	const salt = Buffer.from(teile[4], 'hex');
	const hash = Buffer.from(teile[5], 'hex');
	if (salt.length !== SALT_BYTES || hash.length !== HASH_BYTES) return null;

	return { logN, r, p, salt, hash };
}

// Gültig aufgebauter Hash mit denselben Kosten, den keiner kennt. Der Login rechnet gegen ihn,
// wenn die E-Mail unbekannt ist, damit die Antwort gleich lange dauert wie bei einem echten Konto
// (siehe login/+page.server.js). Er muss das echte Format und dieselben Parameter haben,
// sonst bräche pruefePasswort sofort ab oder rechnete kürzer, und der Schutz wäre weg.
export const ATTRAPPEN_HASH = hashAlsText(
	SCRYPT_LOG_N,
	SCRYPT_R,
	SCRYPT_P,
	Buffer.alloc(SALT_BYTES),
	Buffer.alloc(HASH_BYTES)
);

// Macht aus einem Passwort den gespeicherten Text (Format siehe hashAlsText).
// Der Salt ist pro Passwort zufällig: Zwei User mit demselben Passwort haben
// trotzdem verschiedene Hashes, und vorgerechnete Tabellen helfen einem Angreifer nicht.
export async function hashePasswort(passwort) {
	const salt = randomBytes(SALT_BYTES);
	const hash = await rechneScrypt(passwort, salt, SCRYPT_LOG_N, SCRYPT_R, SCRYPT_P);
	return hashAlsText(SCRYPT_LOG_N, SCRYPT_R, SCRYPT_P, salt, hash);
}

// Stimmt das Passwort mit dem gespeicherten Hash überein?
// Gerechnet wird mit den Parametern aus dem gespeicherten Text, nicht mit den aktuellen.
// Bei kaputtem Format gibt es false statt eines Absturzes.
export async function pruefePasswort(passwort, gespeichert) {
	if (typeof passwort !== 'string' || typeof gespeichert !== 'string') return false;
	const teile = lies(gespeichert);
	if (!teile) return false;

	const berechnet = await rechneScrypt(passwort, teile.salt, teile.logN, teile.r, teile.p);
	// timingSafeEqual braucht gleich lange Puffer (in lies geprüft) und vergleicht immer
	// alle Bytes, egal wo der erste Unterschied liegt (schützt vor Zeitmessung)
	return timingSafeEqual(berechnet, teile.hash);
}

// Zufällige Session-ID mit 256 Bit; sie steht im Cookie des Browsers
export function neueSessionId() {
	return randomBytes(32).toString('base64url');
}

// In der Datenbank steht nur der SHA-256-Hash der Session-ID (D34).
// Wer die Datenbank lesen kann, kann so keine fremde Session übernehmen.
// Ein schneller Hash genügt hier, weil die ID schon zufällig und lang ist (anders als ein Passwort).
export function hasheSessionId(id) {
	return createHash('sha256').update(id).digest('hex');
}

// Wann läuft die Session ab? `jetzt` ist ein Parameter, damit die Funktion testbar ist.
export function sessionAblauf(angemeldetBleiben, jetzt = new Date()) {
	const tage = angemeldetBleiben ? SESSION_TAGE_ANGEMELDET_BLEIBEN : SESSION_TAGE_STANDARD;
	return new Date(jetzt.getTime() + tage * TAG_MS);
}

// Ist die Session abgelaufen? Die Datenbank löscht abgelaufene Sessions nur verzögert
// (TTL-Index, etwa im Minutentakt), darum prüfen wir selbst.
export function istAbgelaufen(session, jetzt = new Date()) {
	return !session?.expiresAt || session.expiresAt.getTime() <= jetzt.getTime();
}
