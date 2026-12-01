import { fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { hashePasswort } from '#lib/server/auth.js';
import { starteSession } from '#lib/server/session.js';
import { setzeFlash } from '#lib/server/flash.js';
import { pruefeRegistrierung } from '#lib/validierung.js';

export const actions = {
	default: async ({ request, cookies }) => {
		const formular = await request.formData();
		const daten = Object.fromEntries(formular);
		const { ok, fehler, werte } = pruefeRegistrierung(daten);
		if (!ok) return fail(400, { fehler, werte });

		// Das Passwort steht bewusst nicht in `werte` (siehe validierung.js), darum direkt aus `daten`.
		// Gespeichert wird nur der Hash, nie das Passwort (US-01)
		const passwordHash = await hashePasswort(daten.passwort);
		const user = await db.createUser({ ...werte, passwordHash });
		if (!user) {
			// createUser gibt null zurück, wenn die E-Mail schon vergeben ist
			return fail(400, {
				fehler: { email: 'Diese E-Mail-Adresse ist bereits registriert.' },
				werte
			});
		}

		// Nach dem Registrieren gleich angemeldet (ohne «Angemeldet bleiben»)
		await starteSession(cookies, user._id, false);
		setzeFlash(cookies, 'erfolg', 'Konto erstellt – du bist angemeldet.');
		redirect(303, '/');
	}
};
