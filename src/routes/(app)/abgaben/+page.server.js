import { redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { setzeFlash } from '#lib/server/flash.js';
import { aktuellesSemester } from '#lib/semester.js';
import { heuteZuerich, verschiebeMonat } from '#lib/datum.js';
import { baueKalender } from '#lib/kalender.js';
import { pruefeNeuesDatum } from '#lib/validierung.js';
import {
	STATUS_FILTER,
	typOptionen,
	ohneNurKalender,
	SORTIERUNGEN,
	leseFilter,
	filterAktiv,
	sortiereAbgaben,
	sortierKoepfe,
	abgabeGespeichert,
	waehleAnsicht,
	filterAdresse,
	filtereAbgaben,
	kopfzeileEintraege,
	erledigteTreffer,
	anzahlFilter,
	pruefeStatuswechsel,
	statusMeldung,
	ruecksprungZiel,
	bereiteZeileAuf,
	ABGABE_NICHT_GEFUNDEN
} from '#lib/abgaben.js';

// Abgaben als Liste (Mockup M04, US-09–US-13), Kanban (M05, 10a, D43) oder Kalender (M10, 10i, D50).
// Zwei Datenbank-Aufrufe (Module, Abgaben) gleichzeitig (#78), gefiltert und sortiert wird in abgaben.js (D44). Filter und
// Ansicht kommen aus der Adresse (?status=…&modul=…&typ=…&q=…&sort=…&ansicht=…&monat=…), so
// funktionieren sie ohne JavaScript (normales GET-Formular, Links).
export async function load({ locals, url }) {
	const userId = locals.user.id;
	// Den Abo-Link braucht nur das Fenster im Kalender (10r)
	const imKalender = waehleAnsicht(url.searchParams.get('ansicht')) === 'kalender';
	const [module, alleTermine, konto] = await Promise.all([
		db.getModules(userId),
		db.getDeadlines(userId),
		imKalender ? db.getKontoEinstellungen(userId) : null
	]);

	// Werte aus der Adresse sind Benutzereingabe: nur bekannte Filter und eigene Module gelten
	const filter = leseFilter(url.searchParams, module);
	// Die Präsenzpflicht steht nur im Kalender (D63)
	const abgaben = filter.ansicht === 'kalender' ? alleTermine : ohneNurKalender(alleTermine);
	// Ein Zeitpunkt für Filter, Zeilen und Zählung, sonst könnten sie auf der Fristminute abweichen
	const jetzt = new Date();
	const sichtbar = filtereAbgaben(abgaben, filter, jetzt);
	const modulNachId = new Map(module.map((modul) => [modul._id, modul]));
	// Reihenfolge: erst filtern, dann sortieren. Das Kanban gruppiert danach nach Status – so gilt die
	// Sortierung innerhalb jeder Spalte
	const zeilen = sortiereAbgaben(
		sichtbar.map((abgabe) => bereiteZeileAuf(abgabe, modulNachId, jetzt)),
		filter.sort,
		filter.umgekehrt
	);
	const heute = heuteZuerich(jetzt);
	const monat = filter.monat || heute.slice(0, 7);
	const kalender = filter.ansicht === 'kalender' ? baueKalender(zeilen, monat, heute) : null;
	// Adresse desselben Kalenders in einem anderen Monat ('' = aktueller Monat)
	const zumMonat = (ziel) => filterAdresse({ ...filter, monat: ziel });

	return {
		abgaben: zeilen,
		sortierung: filter.ansicht === 'liste' ? sortierKoepfe(filter) : undefined,
		aboLink: konto?.icsToken ? `${url.origin}/abo/${konto.icsToken}.ics` : null,
		// Nach einer Aktion im Fenster bzw. im Block «Ohne Datum» bleibt er offen
		aboOffen: url.searchParams.get('abo') === '1',
		ohneDatumOffen: url.searchParams.get('ohnedatum') === '1',
		erledigteTreffer: erledigteTreffer(abgaben, filter),
		filter,
		kalender,
		kalenderNavigation: kalender
			? {
					zurueck: zumMonat(verschiebeMonat(monat, -1)),
					heute: zumMonat(''),
					weiter: zumMonat(verschiebeMonat(monat, 1))
				}
			: null,
		// Umschalter Liste | Kanban: Modul, Typ, Suche und Sortierung bleiben beim Wechsel. Der
		// Status-Filter gilt nur in der Liste – zurück aus dem Kanban gilt wieder der Standard (Offen).
		// Der Kalender hat einen eigenen Eintrag in der Sidebar und übernimmt keine Filter (D60).
		ansichten: [
			{
				wert: 'liste',
				label: 'Liste',
				adresse: filterAdresse({
					...filter,
					status: filter.ansicht === 'liste' ? filter.status : 'aktiv',
					ansicht: 'liste'
				})
			},
			{
				wert: 'kanban',
				label: 'Kanban',
				adresse: filterAdresse({ ...filter, ansicht: 'kanban' })
			}
		],
		// Leer-Zustand: alle Filter weg und auch Erledigte zeigen, in derselben Ansicht
		zuruecksetzen: filterAdresse({ status: 'alle', ansicht: filter.ansicht, monat: filter.monat }),
		// Link neben dem Filter: zurück zu den Standardwerten, nur wenn ein Filter abweicht
		filterAktiv: filterAktiv(filter),
		standardAdresse: filterAdresse({ ansicht: filter.ansicht, monat: filter.monat }),
		// «7 von 12 Einträgen · HS26» (Mockup-Befund 4), im Kalender «5 Termine im Januar 2027»
		kopfzeile: kalender
			? `${kalender.anzahl} ${kalender.anzahl === 1 ? 'Termin' : 'Termine'} im ${kalender.titel}`
			: `${kopfzeileEintraege(abgaben, filter, jetzt)} · ${aktuellesSemester(heute)}`,
		anzahlFilter: anzahlFilter(filter),
		hatAbgaben: abgaben.length > 0,
		hatModule: module.length > 0,
		statusOptionen: STATUS_FILTER,
		modulFilterOptionen: [
			{ wert: 'alle', label: 'Alle Module' },
			...module.map((modul) => ({ wert: modul._id, label: `${modul.kuerzel} – ${modul.name}` }))
		],
		typOptionen: typOptionen(filter.ansicht),
		sortOptionen: SORTIERUNGEN
	};
}

// Die Abgabe gibt es nicht mehr (z. B. in einem zweiten Tab gelöscht): roter Toast, zurück zur Liste.
// redirect() wirft eine Ausnahme, danach läuft die Action nicht weiter.
function nichtGefunden(cookies) {
	setzeFlash(cookies, 'fehler', ABGABE_NICHT_GEFUNDEN);
	redirect(303, '/abgaben');
}

export const actions = {
	// «Ohne Datum» im Kalender (10r): Das Datumsfeld neben dem Termin speichert direkt. Danach derselbe
	// Monat mit denselben Filtern, der Block bleibt offen.
	datum: async ({ request, cookies, locals }) => {
		const daten = await request.formData();
		const userId = locals.user.id;
		const [abgabe, module] = await Promise.all([
			db.getDeadline(userId, String(daten.get('id') ?? '')),
			db.getModules(userId)
		]);
		if (!abgabe) nichtGefunden(cookies);

		const { fehler, werte } = pruefeNeuesDatum(daten.get('datum'), abgabe.typ);
		if (abgabe.datum !== '') {
			// Zweiter Tab: Ein inzwischen gesetztes Datum nicht überschreiben
			setzeFlash(cookies, 'fehler', `«${abgabe.titel}» hat inzwischen schon ein Datum.`);
		} else if (fehler) {
			setzeFlash(cookies, 'fehler', fehler);
		} else {
			// Ein neu gesetzter Tag gilt allein, nicht mehr für die ganze Woche (D67)
			const neu = abgabe.ganzeWoche ? { ...werte, ganzeWoche: false } : werte;
			if (!(await db.updateDeadline(userId, abgabe._id, neu))) nichtGefunden(cookies);
			const gespeichert = { titel: abgabe.titel, status: abgabe.status, datum: werte.datum };
			setzeFlash(cookies, 'erfolg', abgabeGespeichert(gespeichert, ''));
		}

		const filter = { ...leseFilter(daten, module), ansicht: 'kalender' };
		redirect(303, `${filterAdresse(filter)}&ohnedatum=1#ohne-datum`);
	},

	// Status-Auswahl einer Zeile und Ziehen im Kanban (US-12, D52). Das Formular schickt die ID, den
	// angezeigten Status («von») und den gewünschten («ziel»). Beides prüft pruefeStatuswechsel gegen den
	// gespeicherten Termin: nur erlaubte Werte, und nichts, wenn die Anzeige veraltet ist. Das Feld
	// «status» ist der Status-FILTER der Liste, nicht der neue Status.
	status: async ({ request, cookies, locals }) => {
		const daten = await request.formData();
		const userId = locals.user.id;

		// Die Module braucht es für die Filter weiter unten; beides gleichzeitig laden (#78)
		const [abgabe, module] = await Promise.all([
			db.getDeadline(userId, String(daten.get('id') ?? '')),
			db.getModules(userId)
		]);
		if (!abgabe) nichtGefunden(cookies);

		// Filterwerte sind Benutzereingabe (versteckte Felder mit denselben Namen wie in der Adresse):
		// wieder prüfen, mit derselben Funktion wie in load
		const filter = leseFilter(daten, module);

		const wechsel = pruefeStatuswechsel(abgabe, daten.get('von'), daten.get('ziel'));
		if (wechsel.fehler) setzeFlash(cookies, 'fehler', wechsel.fehler);
		if (wechsel.status) {
			const geaendert = await db.updateDeadline(userId, abgabe._id, { status: wechsel.status });
			if (!geaendert) nichtGefunden(cookies);

			// Jeder Wechsel wird bestätigt, auch wenn man ihn in der Zeile sieht (D57)
			setzeFlash(cookies, 'erfolg', statusMeldung(abgabe.titel, wechsel.status, filter));
		}

		// Zurück in dieselbe gefilterte Ansicht oder in den Modul-Space, aus dem geklickt wurde (AP 8).
		// Im Modul-Space und im Kalender springt der Anker zum Termin, sonst wäre die Gruppe mit den
		// Übungen wieder zu (10l, 10i).
		const ziel = ruecksprungZiel(daten.get('zurueck'), filter, module);
		const mitAnker = ziel.startsWith('/module/') || filter.ansicht === 'kalender';
		redirect(303, mitAnker ? `${ziel}#termin-${abgabe._id}` : ziel);
	}
};
