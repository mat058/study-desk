// Reine Hilfsfunktionen für die Abgaben-Seiten (ohne Datenbank, mit Vitest getestet).
// `abgaben` ist die Liste, wie sie db.getDeadlines liefert; alle Datumsfragen laufen über datum.js
// (Zeitzone Europe/Zurich, D30).

import { STATI } from '#lib/konstanten.js';
import { istUeberfaellig, heuteZuerich } from '#lib/datum.js';

// Reihenfolge beim Klick auf den Status-Button (US-12): Offen → In Arbeit → Erledigt → Offen.
// Ein unbekannter Status (sollte nie vorkommen) beginnt wieder bei «offen».
export function naechsterStatus(status) {
	const werte = STATI.map((eintrag) => eintrag.wert);
	const stelle = werte.indexOf(status);
	if (stelle === -1) return werte[0];
	return werte[(stelle + 1) % werte.length];
}

// Wie steht eine Abgabe zeitlich? Für Farbe und Badge in der Liste.
//   'erledigt'     – Status erledigt (dann spielt das Datum keine Rolle mehr)
//   'ueberfaellig' – Frist (Datum + Zeit) vorbei
//   'heute'        – Frist heute, noch nicht vorbei
//   'offen'        – Frist später
export function deadlineZustand(abgabe, jetzt = new Date()) {
	if (abgabe.status === 'erledigt') return 'erledigt';
	if (istUeberfaellig(abgabe.datum, abgabe.zeit, jetzt)) return 'ueberfaellig';
	if (abgabe.datum === heuteZuerich(jetzt)) return 'heute';
	return 'offen';
}

// Status-Filter der Liste. `param` kommt aus ?status=… und ist Benutzereingabe:
// nur 'alle' und 'erledigt' werden übernommen, alles andere ergibt den Standard 'aktiv' (Offen + In Arbeit).
export const STATUS_FILTER = [
	{ wert: 'aktiv', label: 'Offen + In Arbeit' },
	{ wert: 'alle', label: 'Alle' },
	{ wert: 'erledigt', label: 'Erledigt' }
];

export function waehleStatusFilter(param) {
	return STATUS_FILTER.some((filter) => filter.wert === param) ? param : 'aktiv';
}

// Modul-Filter: nur die ID eines eigenen Moduls wird übernommen, sonst 'alle'
export function waehleModulFilter(param, module) {
	return module.some((modul) => modul._id === param) ? param : 'alle';
}

export function filtereAbgaben(abgaben, { status = 'aktiv', modulId = 'alle' } = {}) {
	return abgaben.filter((abgabe) => {
		if (modulId !== 'alle' && abgabe.moduleId !== modulId) return false;
		if (status === 'aktiv') return abgabe.status !== 'erledigt';
		if (status === 'erledigt') return abgabe.status === 'erledigt';
		return true;
	});
}

// Kopfzeile (Mockup-Befund 4): «12 Einträge» oder «7 von 12 Einträgen»
export function zaehleEintraege(sichtbar, gesamt) {
	if (sichtbar === gesamt) return gesamt === 1 ? '1 Eintrag' : `${gesamt} Einträge`;
	return `${sichtbar} von ${gesamt} ${gesamt === 1 ? 'Eintrag' : 'Einträgen'}`;
}

// Adresse der Liste mit Filtern; Standardwerte bleiben weg, damit die Adresse kurz bleibt.
// Die Werte laufen vorher durch waehleStatusFilter / waehleModulFilter.
export function filterAdresse({ status = 'aktiv', modulId = 'alle' } = {}) {
	const teile = new URLSearchParams();
	if (status !== 'aktiv') teile.set('status', status);
	if (modulId !== 'alle') teile.set('modul', modulId);
	const text = teile.toString();
	return text ? `/abgaben?${text}` : '/abgaben';
}

// Anzeigetext zu einem gespeicherten Wert, z. B. labelFuer(TYPEN, 'pruefung') → 'Prüfung'
export function labelFuer(liste, wert) {
	return liste.find((eintrag) => eintrag.wert === wert)?.label ?? wert;
}

// Fehlertext (roter Toast), wenn eine Abgabe beim Speichern oder Löschen nicht mehr existiert
export const ABGABE_NICHT_GEFUNDEN = 'Abgabe nicht gefunden – vielleicht wurde sie schon gelöscht.';

export function abgabeGespeichert(titel) {
	return `Abgabe «${titel}» gespeichert.`;
}

export function abgabeGeloescht(titel) {
	return `Abgabe «${titel}» gelöscht.`;
}
