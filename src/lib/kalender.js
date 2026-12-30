// Monatsansicht der Termine (10i, D50): reine Funktionen ohne Datenbank, getestet in kalender.test.js.
// Die Zeilen kommen aus bereiteZeileAuf (abgaben.js), schon gefiltert und nach Datum sortiert.

import {
	MONATE,
	WOCHENTAGE,
	datumPlusTage,
	fristAusWoche,
	arbeitswoche,
	fristDatum,
	formatiereDatum,
	terminArt
} from '#lib/datum.js';
import { teileUebungen, teileSpalte } from '#lib/abgaben.js';

// Höchstens so viele Zeilen zeigt ein Tag direkt, der Rest ist aufklappbar
const ZEILEN_PRO_TAG = 3;

// '2027-01-05' → 'Di, 5. Januar' (Handy-Ansicht und Screenreader)
export function formatiereKalendertag(datum) {
	const [jahr, monat, tag] = datum.split('-').map(Number);
	// getUTCDay zählt ab Sonntag (0); verschoben, damit der Montag 0 ist
	const wochentag = (new Date(Date.UTC(jahr, monat - 1, tag)).getUTCDay() + 6) % 7;
	return `${WOCHENTAGE[wochentag].label.slice(0, 2)}, ${tag}. ${MONATE[monat - 1]}`;
}

// Die Wochen eines Monats ('2027-01'), Montag bis Sonntag, 5 oder 6 Stück. Tage der Nachbarmonate
// füllen den Rand. Ein Februar mit genau 4 Wochen bekommt eine fünfte, damit das Raster nicht springt.
export function monatsraster(monat) {
	const letzter = fristDatum(monat);
	let datum = fristAusWoche(`${monat}-01`, 1, 0);
	const wochen = [];
	while (wochen.length < 5 || datum <= letzter) {
		const woche = [];
		for (let i = 0; i < 7; i++) {
			woche.push({ datum, tag: Number(datum.slice(8)), imMonat: datum.startsWith(monat) });
			datum = datumPlusTage(datum, 1);
		}
		wochen.push(woche);
	}
	return wochen;
}

// Die Termine eines Tages in Zeilen: zuerst alle anderen Typen, dann die Übungen. Ab drei Übungen
// bilden sie eine aufklappbare Gruppe (wie im Modul-Space, 10l). So verschwindet eine Prüfung nie
// hinter Übungen. Ergebnis: { sichtbar, weitere, anzahlWeitere }, ein Eintrag ist
// { art: 'termin', abgabe } oder { art: 'uebungen', abgaben }.
export function teileTag(zeilen, maxZeilen = ZEILEN_PRO_TAG) {
	// Ab drei Übungen: `uebungen` ist die Gruppe und `rest` alles andere, sonst ist alles in `rest`
	const { uebungen, rest } = teileUebungen(zeilen);
	// Einzelne Übungen ans Ende (false vor true; die Reihenfolge bleibt sonst erhalten)
	const einzeln = [...rest].sort((a, b) => (a.typ === 'uebung') - (b.typ === 'uebung'));

	const eintraege = einzeln.map((abgabe) => ({ art: 'termin', abgabe }));
	if (uebungen.length > 0) eintraege.push({ art: 'uebungen', abgaben: uebungen });

	const { sichtbar, weitere } = teileSpalte(eintraege, maxZeilen);
	const anzahlWeitere = weitere.reduce(
		(summe, eintrag) => summe + (eintrag.art === 'uebungen' ? eintrag.abgaben.length : 1),
		0
	);
	return { sichtbar, weitere, anzahlWeitere };
}

// Kopf einer Übungsgruppe: «5 Übungen · 2 erledigt · 1 überfällig». «überfällig» kommt getrennt, weil
// die Ansicht es wie einen einzelnen überfälligen Eintrag hervorhebt (Farbe und Warn-Icon).
export function gruppenText(uebungen) {
	const teile = [`${uebungen.length} Übungen`];
	const erledigt = uebungen.filter((zeile) => zeile.status === 'erledigt').length;
	if (erledigt > 0) teile.push(`${erledigt} erledigt`);
	const ueberfaellig = uebungen.filter((zeile) => zeile.zustand === 'ueberfaellig').length;
	return {
		text: teile.join(' · '),
		ueberfaellig: ueberfaellig > 0 ? `${ueberfaellig} überfällig` : ''
	};
}

// An welchen Tagen steht ein Termin? Die Präsenzpflicht einer ganzen Woche Montag bis Freitag (D67).
function tageVon({ datum, ganzeWoche }) {
	return ganzeWoche && terminArt(datum) === 'datum' ? arbeitswoche(datum) : [datum];
}

// Alles, was die Kalender-Ansicht für einen Monat braucht. `heute`: Datum in Zürich (JJJJ-MM-TT).
export function baueKalender(zeilen, monat, heute) {
	const nachTag = new Map();
	for (const zeile of zeilen) {
		if (terminArt(zeile.datum) !== 'datum') continue;
		const tage = tageVon(zeile);
		// Steht ein Termin an mehreren Tagen, braucht jedes Vorkommen eigene IDs. Der erste Tag im
		// gezeigten Monat behält die ID ohne Zusatz: Dorthin springt man nach einem Statuswechsel.
		const haupttag = tage.find((tag) => tag.startsWith(monat)) ?? tage[0];
		for (const tag of tage) {
			if (!nachTag.has(tag)) nachTag.set(tag, []);
			nachTag.get(tag).push(tag === haupttag ? zeile : { ...zeile, idZusatz: `-${tag}` });
		}
	}

	const wochen = monatsraster(monat).map((woche) =>
		woche.map((tag) => {
			const termine = nachTag.get(tag.datum) ?? [];
			return {
				...tag,
				heute: tag.datum === heute,
				label: formatiereKalendertag(tag.datum),
				anzahl: termine.length,
				...teileTag(termine)
			};
		})
	);

	// Ohne genaues Datum: eigene Listen ohne Zeilen-Grenze, damit nichts verloren geht
	const nurMonat = zeilen.filter((zeile) => zeile.datum === monat);
	const offen = zeilen.filter((zeile) => terminArt(zeile.datum) === 'offen');
	const [, monatsZahl] = monat.split('-').map(Number);

	return {
		monat,
		titel: formatiereDatum(monat),
		monatsName: MONATE[monatsZahl - 1],
		// Alles, was in diesen Monat gehört: mit Datum oder nur mit dem Monat. Jeder Termin zählt einmal,
		// auch wenn er an fünf Tagen steht.
		anzahl: zeilen.filter((zeile) => tageVon(zeile).some((tag) => tag.startsWith(monat))).length,
		wochen,
		nurMonat: { anzahl: nurMonat.length, ...teileTag(nurMonat, Infinity) },
		// Ohne Datum: eine Zeile pro Termin, ohne Übungs-Gruppe (10r: jede bekommt ein Datumsfeld)
		offen
	};
}
