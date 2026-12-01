// Reine Logik für das Dashboard (ohne Datenbank, mit Vitest getestet).
// Die Seite holt nur Module und Abgaben (zwei Datenbank-Aufrufe), alles Weitere rechnet dieser Code.
// Datumsfragen laufen über datum.js in Zürcher Zeit (D30): Netlify rechnet in UTC.

import { heuteZuerich, tageBis, datumPlusTage, formatiereDatumKurz } from '#lib/datum.js';
import { deadlineZustand } from '#lib/abgaben.js';

// Ist die Abgabe noch zu tun? (offen oder in Arbeit)
function istAktiv(abgabe) {
	return abgabe.status !== 'erledigt';
}

// Montag und Sonntag der aktuellen Woche in Zürich als 'YYYY-MM-DD'
export function wochenbereich(jetzt = new Date()) {
	const heute = heuteZuerich(jetzt);
	const [jahr, monat, tag] = heute.split('-').map(Number);
	// Wochentag des Zürcher Datums: 0 = Sonntag, 1 = Montag … (aus dem Datum, nicht aus der Serverzeit)
	const wochentag = new Date(Date.UTC(jahr, monat - 1, tag)).getUTCDay();
	const seitMontag = (wochentag + 6) % 7; // Montag 0, Sonntag 6
	const montag = datumPlusTage(heute, -seitMontag);
	return { montag, sonntag: datumPlusTage(montag, 6) };
}

// Kennzahlen für die vier Karten (Mockup M03).
//   ueberfaellig        – offen/in Arbeit mit vorbeigegangener Frist
//   ersteUeberfaellige  – die älteste davon (für die Zeile «MA · Übung 4 seit 1 Tag») oder null
//   dieseWoche          – offen/in Arbeit, noch nicht überfällig, Frist bis Sonntag
//   erledigt / gesamt   – Fortschritt; gezählt werden die Abgaben aus `semesterAbgaben`
//                         (die Seite gibt nur die Abgaben der Module des aktuellen Semesters mit)
export function kennzahlen(abgaben, jetzt = new Date(), semesterAbgaben = abgaben) {
	const { sonntag } = wochenbereich(jetzt);
	const ueberfaellige = abgaben.filter(
		(abgabe) => deadlineZustand(abgabe, jetzt) === 'ueberfaellig'
	);
	const dieseWoche = abgaben.filter((abgabe) => {
		const zustand = deadlineZustand(abgabe, jetzt);
		return (zustand === 'heute' || zustand === 'offen') && abgabe.datum <= sonntag;
	});
	return {
		ueberfaellig: ueberfaellige.length,
		ersteUeberfaellige: sortiereNachFrist(ueberfaellige)[0] ?? null,
		dieseWoche: dieseWoche.length,
		erledigt: semesterAbgaben.filter((abgabe) => !istAktiv(abgabe)).length,
		gesamt: semesterAbgaben.length
	};
}

// Ab so vielen offenen Abgaben in einer Woche warnt das Dashboard (Mockup M03, US-24 als Hinweis)
export const BELASTUNG_HOCH = 3;

// Nach Datum und Uhrzeit, früheste zuerst (eine Kopie, die Eingabe bleibt unverändert)
function sortiereNachFrist(abgaben) {
	return [...abgaben].sort((a, b) => `${a.datum} ${a.zeit}`.localeCompare(`${b.datum} ${b.zeit}`));
}

// Die nächsten n offenen Abgaben (auch überfällige, die stehen dann zuerst)
export function naechsteAbgaben(abgaben, n = 5) {
	return sortiereNachFrist(abgaben.filter(istAktiv)).slice(0, n);
}

// «heute», «morgen», «in 3 Tagen», «seit 1 Tag», «seit 4 Tagen» (Kalendertage in Zürich)
export function relativerTag(datum, jetzt = new Date()) {
	const tage = tageBis(datum, jetzt);
	if (tage === 0) return 'heute';
	if (tage === 1) return 'morgen';
	if (tage > 1) return `in ${tage} Tagen`;
	if (tage === -1) return 'seit 1 Tag';
	return `seit ${-tage} Tagen`;
}

// Zähler pro Modul: { [moduleId]: { offen, ueberfaellig, erledigt, gesamt, naechste } }
//   offen        – offen/in Arbeit (inklusive überfällige)
//   naechste     – Datum der nächsten offenen, noch nicht überfälligen Abgabe oder null
export function abgabenProModul(abgaben, jetzt = new Date()) {
	const ergebnis = {};
	for (const abgabe of sortiereNachFrist(abgaben)) {
		const z = (ergebnis[abgabe.moduleId] ??= {
			offen: 0,
			ueberfaellig: 0,
			erledigt: 0,
			gesamt: 0,
			naechste: null
		});
		z.gesamt += 1;
		const zustand = deadlineZustand(abgabe, jetzt);
		if (zustand === 'erledigt') {
			z.erledigt += 1;
			continue;
		}
		z.offen += 1;
		if (zustand === 'ueberfaellig') z.ueberfaellig += 1;
		else if (z.naechste === null) z.naechste = abgabe.datum;
	}
	return ergebnis;
}

// Zeile auf der Modulkarte (Mockup M07/M03) aus den Zählern eines Moduls.
// art: 'leer' | 'warnung' | 'offen' | 'erledigt' (für die Farbe); anteil: erledigt / gesamt (0–1)
export function modulZeile(zaehler) {
	if (!zaehler || zaehler.gesamt === 0) {
		return { text: 'noch keine Abgaben', art: 'leer', anteil: 0 };
	}
	const anteil = zaehler.erledigt / zaehler.gesamt;
	if (zaehler.ueberfaellig > 0) {
		return { text: `${zaehler.ueberfaellig} überfällig`, art: 'warnung', anteil };
	}
	if (zaehler.offen > 0) {
		// '2026-11-22' → '22.11.' (Jahr weg, kurz wie im Mockup)
		const naechste = zaehler.naechste
			? ` · nächste ${formatiereDatumKurz(zaehler.naechste).slice(0, 6)}`
			: '';
		return { text: `${zaehler.offen} offen${naechste}`, art: 'offen', anteil };
	}
	return { text: 'alles erledigt', art: 'erledigt', anteil };
}
