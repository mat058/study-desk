import { dev } from '$app/env';

// Flash-Meldung: eine kurze Nachricht («Konto erstellt …»), die genau einmal angezeigt wird.
//
// Warum ein Cookie? Nach einer Form Action leiten wir mit redirect(303) weiter
// (Post/Redirect/Get). Der Browser lädt die Zielseite dann mit einer neuen Anfrage,
// die Rückgabe der Action geht dabei verloren. Das Cookie überbrückt die beiden Anfragen:
// die Action schreibt es, der nächste load liest und löscht es (D30).
// Es funktioniert auch ohne JavaScript.

export const FLASH_COOKIE = 'flash';
export const FLASH_ARTEN = ['erfolg', 'fehler'];
export const MAX_TEXT = 200;

// 60 Sekunden reichen für die eine Weiterleitung. Wird das Cookie nie gelesen
// (z. B. Tab geschlossen), verschwindet es von selbst und taucht nicht später auf.
const MAX_ALTER_SEKUNDEN = 60;

// Gleiche Optionen beim Setzen und Löschen, sonst löscht der Browser das Cookie nicht.
//  - httpOnly: Das Cookie wird nur vom Server gelesen, JavaScript im Browser braucht es nicht
//  - sameSite lax: Es muss nach der Weiterleitung mitkommen, wird aber nicht von fremden Seiten geschickt
//  - secure: nur über HTTPS; lokal gibt es kein https, darum nur ausserhalb von dev
function cookieOptionen() {
	return { path: '/', httpOnly: true, secure: !dev, sameSite: 'lax' };
}

// Baut den Cookie-Wert. SvelteKit kodiert den Wert beim Setzen selbst (encodeURIComponent),
// darum hier nur JSON, sonst wäre er doppelt kodiert.
// Eine unbekannte Art ist ein Fehler im Code (kein Benutzerfehler), darum wird geworfen.
export function serialisiereFlash(art, text) {
	if (!FLASH_ARTEN.includes(art)) {
		throw new Error(`Unbekannte Flash-Art: ${art}`);
	}
	// Kürzen, damit ein sehr langer Text (z. B. ein langer Name) das Cookie nicht sprengt
	return JSON.stringify({ art, text: String(text).trim().slice(0, MAX_TEXT) });
}

// Liest den Cookie-Wert zurück. Das Cookie kommt vom Browser und kann verändert sein:
// alles, was nicht genau passt, wird zu null (keine Meldung statt Fehlerseite).
export function parseFlash(wert) {
	if (!wert) return null;

	let daten;
	try {
		daten = JSON.parse(wert);
	} catch {
		return null;
	}

	if (!daten || typeof daten !== 'object') return null;
	const { art, text } = daten;
	if (!FLASH_ARTEN.includes(art)) return null;
	if (typeof text !== 'string' || text.length === 0 || text.length > MAX_TEXT) return null;

	return { art, text };
}

// In der Action aufrufen, kurz vor dem redirect.
export function setzeFlash(cookies, art, text) {
	cookies.set(FLASH_COOKIE, serialisiereFlash(art, text), {
		...cookieOptionen(),
		maxAge: MAX_ALTER_SEKUNDEN
	});
}

// Im load aufrufen: gibt { art, text } oder null zurück und löscht das Cookie sofort,
// damit die Meldung beim Neuladen nicht ein zweites Mal erscheint.
export function liesFlash(cookies) {
	const wert = cookies.get(FLASH_COOKIE);
	if (wert === undefined) return null;

	cookies.delete(FLASH_COOKIE, cookieOptionen());
	return parseFlash(wert);
}
