import { fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { pruefePasswort, ATTRAPPEN_HASH } from '#lib/server/auth.js';
import { starteSession } from '#lib/server/session.js';
import { setzeFlash } from '#lib/server/flash.js';
import { pruefeLogin } from '#lib/validierung.js';
import { vorname } from '#lib/name.js';

// Dieselbe Meldung für «E-Mail unbekannt» und «Passwort falsch»: So verrät der Login
// nicht, welche E-Mail-Adressen registriert sind (US-02).
const FALSCHER_LOGIN = 'E-Mail oder Passwort ist falsch.';

export const actions = {
	default: async ({ request, cookies }) => {
		const formular = await request.formData();
		const daten = Object.fromEntries(formular);
		const { ok, fehler, werte } = pruefeLogin(daten);
		if (!ok) return fail(400, { fehler, werte });

		// Das Passwort steht bewusst nicht in `werte` (siehe validierung.js), darum direkt aus `daten`.
		// Auch bei unbekannter E-Mail wird gehasht (gegen den Attrappen-Hash): Die Antwort dauert
		// gleich lange, man kann an der Zeit nicht ablesen, ob es das Konto gibt.
		const user = await db.getUserByEmail(werte.email);
		const gespeicherterHash = user ? user.passwordHash : ATTRAPPEN_HASH;
		const stimmt = await pruefePasswort(daten.passwort, gespeicherterHash);
		if (!user || !stimmt) {
			return fail(400, { fehler: { formular: FALSCHER_LOGIN }, werte });
		}

		const { angemeldetBleiben } = werte;
		await starteSession(cookies, user._id, angemeldetBleiben, user.passwortVersion);
		setzeFlash(cookies, 'erfolg', `Willkommen zurück, ${vorname(user.name)}.`);
		redirect(303, '/');
	}
};
