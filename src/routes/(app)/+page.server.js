import db from '#lib/server/db.js';
import { heuteZuerich, formatiereTagLang } from '#lib/datum.js';
import { aktuellesSemester } from '#lib/semester.js';
import { bereiteZeileAuf } from '#lib/abgaben.js';
import {
	kennzahlen,
	naechsteAbgaben,
	relativerTag,
	abgabenProModul,
	modulZeile,
	BELASTUNG_HOCH
} from '#lib/dashboard.js';

// Dashboard (Mockup M03, Leer-Zustand M19; #26, #32, #16).
// Zwei Datenbank-Aufrufe; alle Zahlen rechnet dashboard.js im Code (in Zürcher Zeit).
export async function load({ locals }) {
	const userId = locals.user.id;
	const module = await db.getModules(userId);
	const abgaben = await db.getDeadlines(userId);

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

	return {
		datumszeile: `${formatiereTagLang(jetzt)} · ${semester}`,
		kennzahlen: {
			ueberfaellig: zahlen.ueberfaellig,
			// «MA · Übung 4 seit 1 Tag»
			ueberfaelligZeile: erste
				? `${ersteModul?.kuerzel ?? '?'} · ${erste.titel} ${relativerTag(erste.datum, jetzt)}`
				: '',
			dieseWoche: zahlen.dieseWoche,
			belastungHoch: zahlen.dieseWoche >= BELASTUNG_HOCH,
			erledigt: zahlen.erledigt,
			gesamt: zahlen.gesamt
		},
		naechste: naechsteAbgaben(abgaben, 5).map((abgabe) => ({
			...bereiteZeileAuf(abgabe, modulNachId, jetzt),
			relativ: relativerTag(abgabe.datum, jetzt)
		})),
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
		hatModule: module.length > 0,
		hatAbgaben: abgaben.length > 0
	};
}
