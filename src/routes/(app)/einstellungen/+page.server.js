import { fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { hashePasswort, pruefePasswort, neueSessionId } from '#lib/server/auth.js';
import { erneuereSession, beendeSession } from '#lib/server/session.js';
import { setzeFlash } from '#lib/server/flash.js';
import {
	pruefeName,
	pruefePasswortwechsel,
	pruefeKontoLoeschen,
	pruefeMinusGrenzen,
	pruefeWochenziel,
	pruefeAssessmentBis
} from '#lib/validierung.js';
import { istDemoKonto } from '#lib/demo.js';
import { aktuellesSemester, vergangeneSemester, SEMESTER_AUSWAHL } from '#lib/semester.js';
import { heuteZuerich, waehleMonat } from '#lib/datum.js';
import { filterAdresse } from '#lib/abgaben.js';

// Einstellungen (D59, D60): Name und Passwort ändern, eigene Minuscredit-Grenzen, Kalender-Abo,
// Konto löschen.
// Alle Actions arbeiten nur mit locals.user aus der Session, nie mit einer ID oder E-Mail aus dem Formular.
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

// Gibt den gespeicherten Hash zurück, wenn das Passwort dazu passt, sonst null
async function gepruefterHash(locals, passwort) {
	const user = await db.getUserByEmail(locals.user.email);
	return (await pruefePasswort(passwort, user?.passwordHash)) ? user.passwordHash : null;
}

function falschesPasswort(bereich, feld) {
	return fail(400, { bereich, fehler: { [feld]: 'Das Passwort ist falsch.' } });
}

// Nach einer Abo-Aktion zurück zur Karte oder, mit `zurueck` = Monat, ins Fenster im Kalender (10r).
// Aus dem Formular kommt nur der Monat, nie eine Adresse.
async function leseZurueck(request) {
	return waehleMonat((await request.formData()).get('zurueck'));
}

function aboGespeichert(cookies, monat, meldung) {
	setzeFlash(cookies, 'erfolg', meldung);
	if (!monat) redirect(303, '/einstellungen#kalender-abo');
	redirect(303, `${filterAdresse({ ansicht: 'kalender', monat })}&abo=1`);
}

export async function load({ locals, url }) {
	const { minusGrenzen, assessmentBis, icsToken, wochenzielStunden } =
		await db.getKontoEinstellungen(locals.user.id);
	const aboLink = icsToken ? `${url.origin}/abo/${icsToken}.ics` : null;
	const semesterOptionen = vergangeneSemester(
		aktuellesSemester(heuteZuerich()),
		SEMESTER_AUSWAHL,
		assessmentBis
	);
	return {
		istDemo: istDemoKonto(locals.user.email),
		minusGrenzen,
		assessmentBis,
		semesterOptionen,
		aboLink,
		wochenzielStunden
	};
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
		const alterHash = await gepruefterHash(locals, daten.aktuellesPasswort);
		if (!alterHash) return falschesPasswort('passwort', 'aktuellesPasswort');

		const neuerHash = await hashePasswort(daten.neuesPasswort);
		const version = await db.updatePasswordHash(locals.user.id, alterHash, neuerHash);
		if (version === null) {
			const meldung =
				'Das Passwort wurde soeben geändert. Wirst du abgemeldet, melde dich mit dem neuen an.';
			return fail(409, { bereich: 'passwort', meldung });
		}
		// Die anderen Sessions sind durch die neue Version schon ungültig; hier werden sie gelöscht
		await erneuereSession(cookies, locals.user.id, version);
		setzeFlash(cookies, 'erfolg', 'Passwort geändert.');
		redirect(303, '/einstellungen');
	},

	grenzen: async (event) => {
		const { antwort, werte } = await pruefeEingabe(event, 'grenzen', pruefeMinusGrenzen);
		if (antwort) return antwort;

		await db.setzeMinusGrenzen(event.locals.user.id, {
			assessment: werte.minusAssessment,
			hauptstudium: werte.minusHauptstudium
		});
		setzeFlash(event.cookies, 'erfolg', 'Grenzen gespeichert.');
		redirect(303, '/einstellungen#noten');
	},

	wochenziel: async (event) => {
		const { antwort, werte } = await pruefeEingabe(event, 'wochenziel', pruefeWochenziel);
		if (antwort) return antwort;

		await db.setzeWochenziel(event.locals.user.id, werte.wochenziel);
		setzeFlash(event.cookies, 'erfolg', 'Wochenziel gespeichert.');
		redirect(303, '/einstellungen#lernzeit');
	},

	// «Assessment bis und mit»: hier immer änderbar, auf «Noten» nur, solange es fehlt. `zurueck` führt
	// dorthin zurück; angenommen wird nur genau dieser Wert, nie eine Adresse aus dem Formular.
	assessment: async (event) => {
		const { antwort, daten, werte } = await pruefeEingabe(event, 'assessment', pruefeAssessmentBis);
		if (antwort) return antwort;

		await db.setzeAssessmentBis(event.locals.user.id, werte.assessmentBis);
		setzeFlash(event.cookies, 'erfolg', 'Assessment gespeichert.');
		redirect(303, daten.zurueck === 'noten' ? '/noten' : '/einstellungen#noten');
	},

	// Kalender-Abo: auch im Demo-Konto erlaubt (nur erfundene Daten, der Link liest nur).
	// neueSessionId() liefert 32 zufällige Bytes, dieselbe Stärke wie eine Session-ID.
	aboErstellen: async ({ request, cookies, locals }) => {
		const monat = await leseZurueck(request);
		await db.erstelleIcsToken(locals.user.id, neueSessionId());
		aboGespeichert(cookies, monat, 'Abo-Link erstellt.');
	},

	aboErneuern: async ({ request, cookies, locals }) => {
		const monat = await leseZurueck(request);
		await db.erneuereIcsToken(locals.user.id, neueSessionId());
		aboGespeichert(cookies, monat, 'Neuer Link erstellt. Der alte gilt nicht mehr.');
	},

	aboBeenden: async ({ request, cookies, locals }) => {
		const monat = await leseZurueck(request);
		await db.loescheIcsToken(locals.user.id);
		aboGespeichert(cookies, monat, 'Abo beendet. Der Link gilt nicht mehr.');
	},

	loeschen: async (event) => {
		const { antwort, daten } = await pruefeEingabe(event, 'loeschen', pruefeKontoLoeschen);
		if (antwort) return antwort;

		const { locals, cookies } = event;
		if (!(await gepruefterHash(locals, daten.passwortLoeschen))) {
			return falschesPasswort('loeschen', 'passwortLoeschen');
		}
		await db.deleteUser(locals.user.id);
		// Die Session ist schon gelöscht; hier verschwindet das Cookie
		await beendeSession(cookies);
		setzeFlash(cookies, 'erfolg', 'Dein Konto und deine Daten sind gelöscht.');
		redirect(303, '/login');
	}
};
