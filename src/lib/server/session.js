import { dev } from '$app/env';
import db from '#lib/server/db.js';
import {
	neueSessionId,
	hasheSessionId,
	sessionAblauf,
	istAbgelaufen,
	SESSION_TAGE_ANGEMELDET_BLEIBEN
} from '#lib/server/auth.js';

// Verbindet auth.js (Krypto), db.js (Datenbank) und das Cookie des Browsers.
// Login, Registrieren, Abmelden und der Hook benutzen alle diese Funktionen,
// damit die Regeln (Cookie-Optionen, Ablauf) nur an einer Stelle stehen.

export const SESSION_COOKIE = 'session';

const EIN_TAG_SEKUNDEN = 24 * 60 * 60;

// Eigenschaften des Cookies (D25):
//  - httpOnly: JavaScript im Browser kommt nicht an das Cookie (schützt vor Diebstahl durch XSS)
//  - secure: wird nur über HTTPS gesendet. In dev aus, damit der Test auch über http://127.0.0.1 oder
//    im Netzwerk klappt (SvelteKit macht es standardmässig gleich)
//  - sameSite lax: wird bei Anfragen von fremden Seiten nicht mitgeschickt (ausser beim blossen Link-Klick)
//  - path '/': gilt für die ganze App; ohne path liesse sich das Cookie von anderen Pfaden aus nicht löschen
function cookieOptionen() {
	return { path: '/', httpOnly: true, secure: !dev, sameSite: 'lax' };
}

// Startet eine Session für den User: ID erzeugen, Hash in der Datenbank speichern,
// die echte ID ins Cookie. Mit «Angemeldet bleiben» hält das Cookie 30 Tage,
// sonst ist es ein Session-Cookie und verschwindet beim Schliessen des Browsers.
// passwortVersion: die Version, die zum geprüften Passwort gehört (0 bis zum ersten Wechsel).
export async function starteSession(cookies, userId, angemeldetBleiben, passwortVersion = 0) {
	// Eine noch vorhandene alte Session beenden: bei jedem Login gibt es eine neue ID
	await beendeSession(cookies);

	const id = neueSessionId();
	await db.createSession(hasheSessionId(id), userId, sessionAblauf(angemeldetBleiben), {
		passwortVersion,
		angemeldetBleiben
	});

	const optionen = cookieOptionen();
	if (angemeldetBleiben) {
		optionen.maxAge = SESSION_TAGE_ANGEMELDET_BLEIBEN * EIN_TAG_SEKUNDEN;
	}
	cookies.set(SESSION_COOKIE, id, optionen);
}

// Beendet die Session: aus der Datenbank löschen und das Cookie entfernen.
// Tut nichts Schlimmes, wenn es gar keine Session gibt.
export async function beendeSession(cookies) {
	const id = cookies.get(SESSION_COOKIE);
	if (id) {
		await db.deleteSession(hasheSessionId(id));
		cookies.delete(SESSION_COOKIE, cookieOptionen());
	}
}

// Nach einem Passwortwechsel: Dieser Browser bekommt eine neue Session-ID (ein früher kopiertes
// Cookie nützt nichts mehr), alle anderen Sessions des Users werden gelöscht.
export async function erneuereSession(cookies, userId, passwortVersion) {
	const alteId = cookies.get(SESSION_COOKIE);
	const alte = alteId ? await db.getSession(hasheSessionId(alteId)) : null;
	await starteSession(cookies, userId, alte?.angemeldetBleiben ?? false, passwortVersion);
	await db.deleteOtherSessions(userId, hasheSessionId(cookies.get(SESSION_COOKIE)));
}

// Wer ist angemeldet? Gibt { id, email, name } oder null zurück.
export async function ladeUser(cookies) {
	const id = cookies.get(SESSION_COOKIE);
	if (!id) return null;

	const sessionHash = hasheSessionId(id);
	const session = await db.getSession(sessionHash);

	// Cookie ohne passende Session (gelöscht, nie vorhanden) oder abgelaufen:
	// aufräumen und als nicht angemeldet behandeln. Das Ablaufdatum prüfen wir selbst,
	// weil die Datenbank abgelaufene Sessions erst verzögert löscht.
	if (!session || istAbgelaufen(session)) {
		await beendeSession(cookies);
		return null;
	}

	const user = await db.getUserById(session.userId);
	// Eine Session von vor dem letzten Passwortwechsel gilt nicht mehr
	if (!user || (session.passwortVersion ?? 0) !== (user.passwortVersion ?? 0)) {
		await beendeSession(cookies);
		return null;
	}

	return { id: user._id, email: user.email, name: user.name };
}
