import db from '#lib/server/db.js';
import { heuteZuerich, formatiereTagLang } from '#lib/datum.js';
import { aktuellesSemester } from '#lib/semester.js';
import { ohneNurKalender, bereiteZeileAuf } from '#lib/abgaben.js';
import {
	kennzahlen,
	kommendeAbgaben,
	naechsteAbgaben,
	ueberfaelligeAbgaben,
	wochenText,
	wochenHinweis,
	relativerTag,
	rueckstandText,
	abgabenProModul,
	modulZeile,
	UEBERFAELLIG_ANZAHL
} from '#lib/dashboard.js';
import { schnitt, formatiereSchnitt } from '#lib/noten.js';
import { wochenSummen, zielProzent, dauerText } from '#lib/lernzeit.js';

// Dashboard (Mockup M03, Leer-Zustand M19; #26, #32, #16).
// Die Datenbank-Aufrufe laufen gleichzeitig (#78); alle Zahlen werden im Code gerechnet (in Zürcher Zeit).
export async function load({ locals }) {
	const userId = locals.user.id;
	// Eine Abfrage für beides (#78): Für den Schnitt zählen auch die nachgetragenen Module,
	// überall sonst auf dem Dashboard nicht.
	const [alleModule, alleTermine, sessions, konto] = await Promise.all([
		db.getAlleModule(userId),
		db.getDeadlines(userId),
		db.getLernzeiten(userId),
		db.getKontoEinstellungen(userId)
	]);
	const module = alleModule.filter((modul) => !modul.nurNote);
	// Die Präsenzpflicht steht nur im Kalender (D63)
	const abgaben = ohneNurKalender(alleTermine);

	const jetzt = new Date();
	const semester = aktuellesSemester(heuteZuerich(jetzt));
	const modulNachId = new Map(module.map((modul) => [modul._id, modul]));

	// Fortschritt zählt nur Abgaben der Module des aktuellen Semesters
	const semesterModule = module.filter((modul) => modul.semester === semester);
	const semesterIds = new Set(semesterModule.map((modul) => modul._id));
	const semesterAbgaben = abgaben.filter((abgabe) => semesterIds.has(abgabe.moduleId));

	const zahlen = kennzahlen(abgaben, jetzt, semesterAbgaben);
	const erste = zahlen.ersteUeberfaellige;
	const ersteModul = erste ? modulNachId.get(erste.moduleId) : null;
	const zaehler = abgabenProModul(abgaben, jetzt);

	const naechste = naechsteAbgaben(abgaben, jetzt);
	const ueberfaellige = ueberfaelligeAbgaben(abgaben, jetzt);
	// Frist der nächsten kommenden Abgabe (für «nächste: in 14 Tagen» bei 0 Abgaben in der Woche)
	const hinweis = wochenHinweis(
		zahlen.dieseWoche,
		kommendeAbgaben(abgaben, jetzt)[0]?.datum ?? null,
		jetzt
	);

	// Eine Zeile für beide Listen: Felder für die Seite (ohne userId) plus «heute», «seit 3 Tagen» …
	const zeile = (abgabe) => {
		const aufbereitet = bereiteZeileAuf(abgabe, modulNachId, jetzt);
		return {
			...aufbereitet,
			relativ: aufbereitet.rueckstand
				? rueckstandText(abgabe, jetzt)
				: relativerTag(abgabe.datum, jetzt)
		};
	};

	// Lernzeit der Woche (US-35); ohne Module und ohne Sessions gibt es nichts zu zeigen
	const lernMinuten = wochenSummen(sessions, [], jetzt).total;
	const zielStunden = konto.wochenzielStunden;
	const lernzeit =
		module.length === 0 && sessions.length === 0
			? null
			: {
					total: dauerText(lernMinuten),
					ziel:
						zielStunden === null
							? null
							: { stunden: zielStunden, prozent: zielProzent(lernMinuten, zielStunden) }
				};

	return {
		lernzeit,
		datumszeile: `${formatiereTagLang(jetzt)} · ${semester}`,
		kennzahlen: {
			ueberfaellig: zahlen.ueberfaellig,
			// «MA · Übung 4 seit 1 Tag» bzw. «DB · Quick Check 2 verpasst»
			ueberfaelligZeile: erste
				? `${ersteModul?.kuerzel ?? '?'} · ${erste.titel} ${rueckstandText(erste, jetzt)}`
				: '',
			dieseWoche: zahlen.dieseWoche,
			// Zeitraum und Hinweis kommen vom Server, damit Schwelle und Texte nur in dashboard.js stehen
			wochenZeitraum: wochenText(jetzt),
			wochenHinweis: hinweis,
			erledigt: zahlen.erledigt,
			gesamt: zahlen.gesamt
		},
		naechste: naechste.map(zeile),
		// Die ältesten drei; die Seite zeigt bei mehr einen Link auf /abgaben (Anzahl: kennzahlen.ueberfaellig)
		ueberfaellige: ueberfaellige.slice(0, UEBERFAELLIG_ANZAHL).map(zeile),
		module: semesterModule.map(({ _id, name, kuerzel, semester, ects, dozierende, farbe }) => ({
			_id,
			name,
			kuerzel,
			semester,
			ects,
			dozierende,
			farbe,
			zeile: modulZeile(zaehler[_id])
		})),
		semester,
		notenschnitt: formatiereSchnitt(schnitt(alleModule)),
		hatModule: module.length > 0,
		hatAbgaben: abgaben.length > 0
	};
}
