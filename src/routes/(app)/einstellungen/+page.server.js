import { fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { hashePasswort, pruefePasswort } from '#lib/server/auth.js';
import { beendeAndereSessions, beendeSession } from '#lib/server/session.js';
import { setzeFlash } from '#lib/server/flash.js';
import { pruefeName, pruefePasswortwechsel, pruefeKontoLoeschen } from '#lib/validierung.js';
import { istDemoKonto } from '#lib/demo.js';

// Einstellungen (D59): Name und Passwort ändern, Konto löschen. Alle drei Actions arbeiten nur mit
// locals.user aus der Session, nie mit einer ID oder E-Mail aus dem Formular.
// `bereich` sagt der Seite, bei welcher Karte Fehler oder Meldung stehen.

const DEMO_GESPERRT = 'Im Demo-Konto nicht möglich.';

// Liest das Formular und prüft Demo-Sperre und Eingaben.
// Gibt { antwort } (Fehler für die Seite) oder { daten, werte } zurück.
async function pruefeEingabe({ request, locals }, bereich, pruefung) {
	if (istDemoKonto(locals.user.email)) {
		return { antwort: fail(403, { bereich, meldung: DEMO_GESPERRT }) };
	}
	const daten = Object.fromEntries(await request.formData());
	const { ok, fehler, werte } = pruefung(daten);
	if (!ok) return { antwort: fail(400, { bereich, fehler, werte }) };
	return { daten, werte };
}

async function passwortStimmt(locals, passwort) {
	const user = await db.getUserByEmail(locals.user.email);
	return pruefePasswort(passwort, user?.passwordHash);
}

function falschesPasswort(bereich, feld) {
	return fail(400, { bereich, fehler: { [feld]: 'Das Passwort ist falsch.' } });
}

export function load({ locals }) {
	return { istDemo: istDemoKonto(locals.user.email) };
}

export const actions = {
	name: async (event) => {
		const { antwort, werte } = await pruefeEingabe(event, 'name', pruefeName);
		if (antwort) return antwort;

		await db.updateUserName(event.locals.user.id, werte.name);
		setzeFlash(event.cookies, 'erfolg', 'Name gespeichert.');
		redirect(303, '/einstellungen');
	},

	passwort: async (event) => {
		const { antwort, daten } = await pruefeEingabe(event, 'passwort', pruefePasswortwechsel);
		if (antwort) return antwort;

		const { locals, cookies } = event;
		if (!(await passwortStimmt(locals, daten.aktuellesPasswort))) {
			return falschesPasswort('passwort', 'aktuellesPasswort');
		}
		await db.updatePasswordHash(locals.user.id, await hashePasswort(daten.neuesPasswort));
		// Erst nach dem Speichern: Wer mit dem alten Passwort angemeldet war, fliegt raus
		await beendeAndereSessions(cookies, locals.user.id);
		setzeFlash(cookies, 'erfolg', 'Passwort geändert.');
		redirect(303, '/einstellungen');
	},

	loeschen: async (event) => {
		const { antwort, daten } = await pruefeEingabe(event, 'loeschen', pruefeKontoLoeschen);
		if (antwort) return antwort;

		const { locals, cookies } = event;
		if (!(await passwortStimmt(locals, daten.passwortLoeschen))) {
			return falschesPasswort('loeschen', 'passwortLoeschen');
		}
		await db.deleteUser(locals.user.id);
		// Die Session ist schon gelöscht; hier verschwindet das Cookie
		await beendeSession(cookies);
		setzeFlash(cookies, 'erfolg', 'Dein Konto und deine Daten sind gelöscht.');
		redirect(303, '/login');
	}
};
