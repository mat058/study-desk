// Reine Logik für das Dashboard (ohne Datenbank, mit Vitest getestet).
// Die Seite holt nur Module und Abgaben (zwei Datenbank-Aufrufe), alles Weitere rechnet dieser Code.
// Datumsfragen laufen über datum.js in Zürcher Zeit (D30): Netlify rechnet in UTC.

import {
	heuteZuerich,
	tageBis,
	datumPlusTage,
	formatiereTagMonat,
	vergleicheNachFrist,
	terminArt,
	fristDatum,
	MONATE
} from '#lib/datum.js';
import { deadlineZustand, istRueckstand } from '#lib/abgaben.js';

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

// Zahlen für die Blöcke auf dem Dashboard (Mockup M03, D66).
//   ueberfaellig        – überfällig oder verpasst (istRueckstand, D66)
//   ersteUeberfaellige  – die älteste davon (für die Zeile «MA · Übung 4 seit 1 Tag») oder null
//   dieseWoche          – offen/in Arbeit, noch nicht überfällig, Frist bis Sonntag
//   erledigt / gesamt   – Fortschritt; gezählt werden die Abgaben aus `semesterAbgaben`
//                         (die Seite gibt nur die Abgaben der Module des aktuellen Semesters mit)
export function kennzahlen(abgaben, jetzt = new Date(), semesterAbgaben = abgaben) {
	const { sonntag } = wochenbereich(jetzt);
	const ueberfaellige = ueberfaelligeAbgaben(abgaben, jetzt);
	const dieseWoche = abgaben.filter((abgabe) => {
		const zustand = deadlineZustand(abgabe, jetzt);
		// «Nur Monat» zählt nicht mit, sonst warnt die Belastung ohne bekanntes Datum
		if (terminArt(abgabe.datum) !== 'datum') return false;
		return (zustand === 'heute' || zustand === 'offen') && abgabe.datum <= sonntag;
	});
	return {
		ueberfaellig: ueberfaellige.length,
		ersteUeberfaellige: ueberfaellige[0] ?? null,
		dieseWoche: dieseWoche.length,
		erledigt: semesterAbgaben.filter((abgabe) => !istAktiv(abgabe)).length,
		gesamt: semesterAbgaben.length
	};
}

// Ab so vielen offenen Abgaben in einer Woche warnt das Dashboard (Mockup M03, US-24 als Hinweis)
export const BELASTUNG_HOCH = 3;

// So viele überfällige Abgaben zeigt der eigene Block auf dem Dashboard (der Rest: Link auf /abgaben)
export const UEBERFAELLIG_ANZAHL = 3;

// Nach Datum und Uhrzeit, früheste zuerst (eine Kopie, die Eingabe bleibt unverändert)
function sortiereNachFrist(abgaben) {
	return [...abgaben].sort(vergleicheNachFrist);
}

// Alle kommenden Abgaben: offen oder in Arbeit, Frist (Datum + Zeit) noch nicht vorbei.
// Überfällige stehen im eigenen Block (ueberfaelligeAbgaben). Darum braucht die Funktion `jetzt`:
// ob eine Frist vorbei ist, hängt von der Uhrzeit ab (heute 08:00 ist um 14:00 überfällig).
export function kommendeAbgaben(abgaben, jetzt = new Date()) {
	const kommende = abgaben.filter((abgabe) => {
		const zustand = deadlineZustand(abgabe, jetzt);
		return zustand === 'heute' || zustand === 'offen';
	});
	return sortiereNachFrist(kommende);
}

// So viele Tage zeigt «Nächste Termine» auf dem Dashboard, heute mitgezählt (D63)
export const DASHBOARD_TAGE = 14;

// Liegt in diesen Tagen nichts, zeigt der Block die nächsten so viele Termine (D68)
export const DASHBOARD_ERSATZ = 5;

// Die kommenden Abgaben der nächsten 14 Tage. «Nur Monat» zählt, sobald das Monatsende darin liegt.
// Gibt es dort keine, sind es die nächsten fünf, egal wie weit weg: Der Block ist nie unnötig leer.
export function naechsteAbgaben(abgaben, jetzt = new Date()) {
	const letzterTag = datumPlusTage(heuteZuerich(jetzt), DASHBOARD_TAGE - 1);
	const kommende = kommendeAbgaben(abgaben, jetzt);
	const bald = kommende.filter((abgabe) => fristDatum(abgabe.datum) <= letzterTag);
	return bald.length > 0 ? bald : kommende.slice(0, DASHBOARD_ERSATZ);
}

// Alles Überfällige und Verpasste, das Älteste zuerst
export function ueberfaelligeAbgaben(abgaben, jetzt = new Date()) {
	return sortiereNachFrist(abgaben.filter((abgabe) => istRueckstand(abgabe, jetzt)));
}

// Was hinter einem Termin im Rückstand steht: «verpasst» bzw. «seit 2 Tagen»
export function rueckstandText(abgabe, jetzt = new Date()) {
	if (deadlineZustand(abgabe, jetzt) === 'vorbei') return 'verpasst';
	return relativerTag(abgabe.datum, jetzt, true);
}

// Zeitraum der aktuellen Woche für die Karte «Diese Woche»: «Mo 21.–So 27.12.».
// Über den Monats- oder Jahreswechsel steht der Monat bei beiden Tagen: «Mo 28.12.–So 03.01.».
export function wochenText(jetzt = new Date()) {
	const { montag, sonntag } = wochenbereich(jetzt);
	const von = formatiereTagMonat(montag);
	const bis = formatiereTagMonat(sonntag);
	// '28.12.' → '28.' (Monat weglassen, wenn beide Tage im selben Monat liegen)
	const vonText = montag.slice(0, 7) === sonntag.slice(0, 7) ? von.slice(0, 3) : von;
	return `Mo ${vonText}–So ${bis}`;
}

// Untertitel der Karte «Diese Woche» (rot bei Warnung; der Zeitraum steht neutral in `zusatz`):
//   ab BELASTUNG_HOCH Terminen nur die Warnung (Zahl rot, kein Text, D60); bei 0 die nächste Frist («nächste: in 14 Tagen»),
//   damit «0» nicht ratlos macht (Kurztest P2). `naechsteDatum` ist die Frist der nächsten kommenden
//   Abgabe oder null. Sonst kein Hinweis.
export function wochenHinweis(anzahl, naechsteDatum, jetzt = new Date()) {
	if (anzahl >= BELASTUNG_HOCH) return { text: '', warnung: true };
	if (anzahl === 0 && naechsteDatum) {
		return { text: `nächste: ${relativerTag(naechsteDatum, jetzt)}`, warnung: false };
	}
	return { text: '', warnung: false };
}

// «heute», «morgen», «in 3 Tagen», «seit 1 Tag», «seit 4 Tagen» (Kalendertage in Zürich).
// ueberfaellig: Ist die Frist schon vorbei? Eine Abgabe von heute 08:00 ist um 14:00 überfällig,
// liegt aber noch auf demselben Kalendertag – dann heisst es «heute überfällig» statt nur «heute»
// (sonst zeigte nur die rote Farbe den Zustand, Review AP 7).
export function relativerTag(datum, jetzt = new Date(), ueberfaellig = false) {
	const tage = tageBis(datum, jetzt);
	if (terminArt(datum) === 'monat' && tage >= 0) return monatText(datum, jetzt);
	if (tage === 0) return ueberfaellig ? 'heute überfällig' : 'heute';
	if (tage === 1) return 'morgen';
	if (tage > 1) return `in ${tage} Tagen`;
	if (tage === -1) return 'seit 1 Tag';
	return `seit ${-tage} Tagen`;
}

// «diesen Monat» bzw. «im Januar»; liegt der Monat ein Jahr oder mehr voraus, mit Jahreszahl
function monatText(datum, jetzt) {
	const [jahr, monat] = datum.split('-').map(Number);
	const [heuteJahr, heuteMonat] = heuteZuerich(jetzt).split('-').map(Number);
	const abstand = (jahr - heuteJahr) * 12 + (monat - heuteMonat);
	if (abstand === 0) return 'diesen Monat';
	return `im ${MONATE[monat - 1]}${abstand >= 12 ? ` ${jahr}` : ''}`;
}

// Zähler pro Modul: { [moduleId]: { offen, ueberfaellig, verpasst, erledigt, gesamt, naechste } }
//   offen        – offen/in Arbeit (inklusive überfällige und verpasste)
//   naechste     – Datum der nächsten offenen Abgabe mit Termin in der Zukunft oder null
export function abgabenProModul(abgaben, jetzt = new Date()) {
	const ergebnis = {};
	for (const abgabe of sortiereNachFrist(abgaben)) {
		// Beim ersten Treffer eines Moduls die Zähler anlegen
		if (!ergebnis[abgabe.moduleId]) {
			ergebnis[abgabe.moduleId] = {
				offen: 0,
				ueberfaellig: 0,
				verpasst: 0,
				erledigt: 0,
				gesamt: 0,
				naechste: null
			};
		}
		const stand = ergebnis[abgabe.moduleId];

		stand.gesamt += 1;
		const zustand = deadlineZustand(abgabe, jetzt);
		if (zustand === 'erledigt') {
			stand.erledigt += 1;
			continue;
		}
		stand.offen += 1;
		if (zustand === 'ueberfaellig') {
			stand.ueberfaellig += 1;
		} else if (zustand === 'vorbei' && istRueckstand(abgabe, jetzt)) {
			stand.verpasst += 1;
		} else if (zustand !== 'ohne-termin' && zustand !== 'vorbei' && stand.naechste === null) {
			stand.naechste = abgabe.datum;
		}
	}
	return ergebnis;
}

// Mini-Kennzahlen im Modul-Space (AP 8): offen = noch zu tun und nicht überfällig (inkl. «in Arbeit»),
// überfällig (auch verpasst, D66), erledigt und gesamt. `abgaben` sind nur die Abgaben dieses einen Moduls.
export function modulKennzahlen(abgaben, jetzt = new Date()) {
	const zahlen = { offen: 0, ueberfaellig: 0, erledigt: 0, gesamt: abgaben.length };
	for (const abgabe of abgaben) {
		const zustand = deadlineZustand(abgabe, jetzt);
		if (zustand === 'erledigt') zahlen.erledigt += 1;
		else if (istRueckstand(abgabe, jetzt)) zahlen.ueberfaellig += 1;
		else zahlen.offen += 1;
	}
	return zahlen;
}

// Zeile auf der Modulkarte (Mockup M07/M03) aus den Zählern eines Moduls.
// art: 'leer' | 'warnung' | 'offen' | 'erledigt' (für die Farbe); anteil: erledigt / gesamt (0–1)
export function modulZeile(zaehler) {
	if (!zaehler || zaehler.gesamt === 0) {
		return { text: 'noch keine Termine', art: 'leer', anteil: 0 };
	}
	const anteil = zaehler.erledigt / zaehler.gesamt;
	const { ueberfaellig, verpasst } = zaehler;
	if (ueberfaellig + verpasst > 0) {
		// `offen` enthält beide: abziehen, sonst zählten sie doppelt (wie in modulKennzahlen)
		const uebrige = zaehler.offen - ueberfaellig - verpasst;
		const teile = [];
		if (ueberfaellig > 0) teile.push(`${ueberfaellig} überfällig`);
		if (verpasst > 0) teile.push(`${verpasst} verpasst`);
		if (uebrige > 0) teile.push(`${uebrige} offen`);
		return { text: teile.join(' · '), art: 'warnung', anteil };
	}
	if (zaehler.offen > 0) {
		const naechste = zaehler.naechste ? ` · nächste ${formatiereTagMonat(zaehler.naechste)}` : '';
		return { text: `${zaehler.offen} offen${naechste}`, art: 'offen', anteil };
	}
	return { text: 'alles erledigt', art: 'erledigt', anteil };
}
