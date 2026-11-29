import { fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { pruefePasswort } from '#lib/server/auth.js';
import { starteSession } from '#lib/server/session.js';
import { pruefeLogin } from '#lib/validierung.js';

// Dieselbe Meldung für «E-Mail unbekannt» und «Passwort falsch»: So verrät der Login
// nicht, welche E-Mail-Adressen registriert sind (US-02).
const FALSCHER_LOGIN = 'E-Mail oder Passwort ist falsch.';

// Ein gültiger scrypt-Hash, gegen den wir rechnen, wenn die E-Mail unbekannt ist. Sonst ginge die
// Antwort bei unbekannter E-Mail viel schneller (kein scrypt) – an der Zeit sähe man, ob es das Konto gibt.
const ATTRAPPEN_HASH = `${'00'.repeat(16)}:${'00'.repeat(64)}`;

export const actions = {
	default: async ({ request, cookies }) => {
		const formular = await request.formData();
		const daten = Object.fromEntries(formular);
		const { ok, fehler, werte } = pruefeLogin(daten);
		if (!ok) return fail(400, { fehler, werte });

		const user = await db.getUserByEmail(werte.email);
		const stimmt = await pruefePasswort(daten.passwort, user?.passwordHash ?? ATTRAPPEN_HASH);
		if (!user || !stimmt) {
			return fail(400, { fehler: { formular: FALSCHER_LOGIN }, werte });
		}

		await starteSession(cookies, user._id, werte.angemeldetBleiben);
		redirect(303, '/');
	}
};
