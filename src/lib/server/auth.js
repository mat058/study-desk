import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';

// Passwörter und Session-IDs (D25, D34). Reine Funktionen: kein Datenbankzugriff,
// kein SvelteKit. So lässt sich alles ohne Datenbank testen (auth.test.js).

// scrypt in der asynchronen Variante: rechnet im Hintergrund und blockiert den Server nicht
const scryptAsync = promisify(scrypt);

const SALT_BYTES = 16;
const HASH_BYTES = 64;

const TAG_MS = 24 * 60 * 60 * 1000;
export const SESSION_TAGE_ANGEMELDET_BLEIBEN = 30;
export const SESSION_TAGE_STANDARD = 1;

// Gültig aufgebauter Hash, den keiner kennt. Der Login rechnet gegen ihn, wenn die E-Mail unbekannt ist,
// damit die Antwort gleich lange dauert wie bei einem echten Konto (siehe login/+page.server.js).
// Er muss das echte Format haben, sonst bräche pruefePasswort sofort ab und der Schutz wäre weg.
export const ATTRAPPEN_HASH = `${'00'.repeat(SALT_BYTES)}:${'00'.repeat(HASH_BYTES)}`;

// Macht aus einem Passwort den Text «salt:hash» (beides hex).
// Der Salt ist pro Passwort zufällig: Zwei User mit demselben Passwort haben
// trotzdem verschiedene Hashes, und vorgerechnete Tabellen helfen einem Angreifer nicht.
export async function hashePasswort(passwort) {
	const salt = randomBytes(SALT_BYTES);
	const hash = await scryptAsync(passwort, salt, HASH_BYTES);
	return `${salt.toString('hex')}:${hash.toString('hex')}`;
}

// Stimmt das Passwort mit dem gespeicherten «salt:hash» überein?
// Bei kaputtem Format gibt es false statt eines Absturzes.
export async function pruefePasswort(passwort, gespeichert) {
	if (typeof passwort !== 'string' || typeof gespeichert !== 'string') return false;
	const teile = gespeichert.split(':');
	if (teile.length !== 2) return false;

	const salt = Buffer.from(teile[0], 'hex');
	const erwartet = Buffer.from(teile[1], 'hex');
	if (salt.length !== SALT_BYTES || erwartet.length !== HASH_BYTES) return false;

	const berechnet = await scryptAsync(passwort, salt, HASH_BYTES);
	// timingSafeEqual braucht gleich lange Puffer (oben geprüft) und vergleicht immer
	// alle Bytes, egal wo der erste Unterschied liegt (schützt vor Zeitmessung)
	return timingSafeEqual(berechnet, erwartet);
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
