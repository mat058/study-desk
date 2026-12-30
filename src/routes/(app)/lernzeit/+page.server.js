import { fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { setzeFlash } from '#lib/server/flash.js';
import { pruefeDauer } from '#lib/validierung.js';
import { modulOptionen } from '#lib/abgaben.js';
import {
	ARTEN,
	dauerText,
	datumMitTag,
	neusteZuerst,
	waehlbareModule,
	wochenSummen,
	zielProzent,
	timerDauerMs,
	korrekturWerte
} from '#lib/lernzeit.js';
import { aktuellesSemester } from '#lib/semester.js';
import { heuteZuerich, jetztZuerich } from '#lib/datum.js';

// Lernzeit (Mockup M11, US-33 bis US-35)

// So viele Sessions zeigt die Tabelle ohne «Alle anzeigen»
const ANZAHL_SESSIONS = 10;

const TIMER_WEG = 'Der Timer läuft nicht mehr.';

// Was die Seite vom laufenden Timer braucht; die Dauer rechnet der Server
function timerAnsicht(timer, modulNachId) {
	if (!timer) return null;
	const { kuerzel = '?', name = '' } = modulNachId.get(timer.moduleId) ?? {};
	const ms = timerDauerMs(timer);
	return {
		id: timer.id,
		modul: `${kuerzel} – ${name}`,
		ms,
		laeuft: timer.laeuftSeit !== null,
		seit: jetztZuerich(timer.gestartetAm).zeit,
		korrektur: korrekturWerte(ms)
	};
}

export async function load({ locals, url }) {
	const userId = locals.user.id;
	const [module, sessions, konto, timer] = await Promise.all([
		db.getModules(userId),
		db.getLernzeiten(userId),
		db.getKontoEinstellungen(userId),
		db.getTimer(userId)
	]);
	const modulNachId = new Map(module.map((modul) => [modul._id, modul]));
	const alle = url.searchParams.get('alle') === '1';

	const zeile = ({ _id, moduleId, datum, minuten, notiz, art }) => {
		const { kuerzel = '?', name = '', farbe } = modulNachId.get(moduleId) ?? {};
		return {
			_id,
			modul: { kuerzel, name, farbe },
			datumText: datumMitTag(datum),
			notiz,
			dauer: dauerText(minuten),
			art: ARTEN[art] ?? ARTEN.manuell
		};
	};

	const sortiert = neusteZuerst(sessions);
	const semester = aktuellesSemester(heuteZuerich());
	const semesterModule = waehlbareModule(module, semester);
	const woche = wochenSummen(sessions, semesterModule);
	const ziel = konto.wochenzielStunden;
	return {
		semester,
		total: dauerText(woche.total),
		timer: timerAnsicht(timer, modulNachId),
		modulOptionen: modulOptionen(semesterModule),
		ziel: ziel === null ? null : { stunden: ziel, prozent: zielProzent(woche.total, ziel) },
		woche: woche.zeilen.map(({ modul: { _id, kuerzel, name, farbe }, minuten, anteil }) => ({
			_id,
			kuerzel,
			name,
			farbe,
			dauer: dauerText(minuten),
			anteil
		})),
		sessions: (alle ? sortiert : sortiert.slice(0, ANZAHL_SESSIONS)).map(zeile),
		anzahl: sortiert.length,
		gekuerzt: !alle && sortiert.length > ANZAHL_SESSIONS
	};
}

// Alle Actions führen auf dieselbe Seite zurück, auch ohne JavaScript
function zurueck(cookies, art, text) {
	if (text) setzeFlash(cookies, art, text);
	redirect(303, '/lernzeit');
}

async function formular(request) {
	return Object.fromEntries(await request.formData());
}

export const actions = {
	start: async ({ request, cookies, locals }) => {
		const userId = locals.user.id;
		const { moduleId } = await formular(request);
		const module = waehlbareModule(await db.getModules(userId), aktuellesSemester(heuteZuerich()));
		if (!module.some((modul) => modul._id === moduleId)) {
			return fail(400, { fehler: { moduleId: 'Bitte ein Modul wählen.' } });
		}
		if (!(await db.starteTimer(userId, moduleId))) {
			zurueck(cookies, 'fehler', 'Es läuft schon ein Timer.');
		}
		zurueck(cookies);
	},

	pause: async ({ request, cookies, locals }) => {
		const { timerId } = await formular(request);
		await db.pausiereTimer(locals.user.id, timerId);
		zurueck(cookies);
	},

	weiter: async ({ request, cookies, locals }) => {
		const { timerId } = await formular(request);
		await db.setzeTimerFort(locals.user.id, timerId);
		zurueck(cookies);
	},

	// Speichert die gezählte Zeit als Session. Ab 12 Stunden nur mit korrigierter Dauer aus dem Formular.
	stopp: async ({ request, cookies, locals }) => {
		const userId = locals.user.id;
		const daten = await formular(request);
		const timer = await db.getTimer(userId);
		if (!timer || timer.id !== daten.timerId) zurueck(cookies, 'fehler', TIMER_WEG);

		const ms = timerDauerMs(timer);
		let minuten = Math.floor(ms / 60000);
		if (korrekturWerte(ms)) {
			if (daten.stunden === undefined) {
				return fail(400, { meldung: 'Bitte zuerst die Dauer prüfen.' });
			}
			const { ok, fehler, werte } = pruefeDauer(daten);
			if (!ok) return fail(400, { fehler, werte });
			minuten = werte.dauer;
		}

		// Ab hier gehört der Timer dieser Anfrage allein
		const genommen = await db.nimmTimer(userId, timer.id);
		if (!genommen) zurueck(cookies, 'fehler', TIMER_WEG);
		if (minuten < 1) zurueck(cookies, 'fehler', 'Unter 1 Minute: nichts gespeichert.');

		let session;
		try {
			session = await db.createLernzeit(userId, {
				moduleId: genommen.moduleId,
				datum: heuteZuerich(genommen.gestartetAm),
				minuten,
				art: 'timer'
			});
		} catch (fehler) {
			await db.setzeTimerZurueck(userId, genommen);
			throw fehler;
		}
		if (!session) zurueck(cookies, 'fehler', 'Das Modul gibt es nicht mehr.');
		zurueck(cookies, 'erfolg', `Session gespeichert (${dauerText(minuten)}).`);
	},

	verwerfen: async ({ request, cookies, locals }) => {
		const { timerId } = await formular(request);
		const genommen = await db.nimmTimer(locals.user.id, timerId);
		if (!genommen) zurueck(cookies, 'fehler', TIMER_WEG);
		zurueck(cookies, 'erfolg', 'Timer verworfen.');
	}
};
