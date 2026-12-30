// Feste Auswahllisten der App. Eine Quelle für die Validierung (validierung.js)
// und später für die Dropdowns in den Formularen.
// `wert` wird in MongoDB gespeichert, `label` sieht der User.

// `icon` ist der Name in Icon.svelte: die eine Zuordnung für alle Ansichten (D49)
// `ereignis`: findet zu einem Zeitpunkt statt (man geht hin); alles andere ist eine Aufgabe (man erledigt
// sie bis zu einer Frist). Davon hängen die erlaubten Status und «Verpasst»/«Überfällig» ab (D52).
export const TYPEN = [
	{ wert: 'abgabe', label: 'Abgabe', icon: 'file-up' },
	{ wert: 'pruefung', label: 'Prüfung', icon: 'graduation-cap', ereignis: true },
	{ wert: 'praesentation', label: 'Präsentation', icon: 'presentation', ereignis: true },
	{ wert: 'uebung', label: 'Übung', icon: 'pencil', ohneErgebnis: true },
	{
		wert: 'praesenz',
		nurKalender: true,
		label: 'Präsenzpflicht',
		icon: 'user-check',
		ereignis: true,
		ohneBewertung: true
	}
];

// Unbekannte Typen (sollte nie vorkommen) gelten als Aufgabe
export function istEreignis(typ) {
	return TYPEN.some((eintrag) => eintrag.wert === typ && eintrag.ereignis === true);
}

// Gibt es bei diesem Typ eine Note oder Pass/Fail? (Bei der Präsenzpflicht nicht.)
export function istBewertbar(typ) {
	return !TYPEN.some((eintrag) => eintrag.wert === typ && eintrag.ohneBewertung === true);
}

// Gibt es bei Pass/Fail ein Feld «Ergebnis»? Bei Übungen nicht: «Erledigt» sagt alles (10l).
export function hatErgebnis(typ) {
	return !TYPEN.some((eintrag) => eintrag.wert === typ && eintrag.ohneErgebnis === true);
}

export const STATI = [
	{ wert: 'offen', label: 'Offen' },
	{ wert: 'in-arbeit', label: 'In Arbeit' },
	{ wert: 'erledigt', label: 'Erledigt' }
];

export const PRIORITAETEN = [
	{ wert: 'tief', label: 'Tief' },
	{ wert: 'mittel', label: 'Mittel' },
	{ wert: 'hoch', label: 'Hoch' }
];

// Die sieben Farben aus dem Mockup (M09), in der Reihenfolge der Auswahl
export const MODUL_FARBEN = [
	{ wert: '#3b82f6', label: 'Blau' },
	{ wert: '#10b981', label: 'Grün' },
	{ wert: '#f59e0b', label: 'Orange' },
	{ wert: '#ef4444', label: 'Rot' },
	{ wert: '#8b5cf6', label: 'Violett' },
	{ wert: '#ec4899', label: 'Pink' },
	{ wert: '#64748b', label: 'Grau' }
];

// Leistungsnachweise pro Modul (US-17)
export const MAX_LEISTUNGSNACHWEISE = 10;

// Standardwerte für neue Abgaben
export const STANDARD_TYP = 'abgabe';
export const STANDARD_ZEIT = '23:59';
export const STANDARD_PRIORITAET = 'mittel';
export const STANDARD_STATUS = 'offen';

// Nur die Werte, z. B. für Prüfungen wie `WERTE.typ.includes(x)`
export const WERTE = {
	typ: TYPEN.map((eintrag) => eintrag.wert),
	status: STATI.map((eintrag) => eintrag.wert),
	prioritaet: PRIORITAETEN.map((eintrag) => eintrag.wert),
	farbe: MODUL_FARBEN.map((eintrag) => eintrag.wert)
};

// Steht der Typ nur im Kalender (Präsenzpflicht, D63)? Termine, Dashboard und Module zeigen ihn nicht.
export function istNurKalender(typ) {
	return TYPEN.some((eintrag) => eintrag.wert === typ && eintrag.nurKalender);
}
