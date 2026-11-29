// Feste Auswahllisten der App. Eine Quelle für die Validierung (validierung.js)
// und später für die Dropdowns in den Formularen.
// `wert` wird in MongoDB gespeichert, `label` sieht der User.

export const TYPEN = [
	{ wert: 'abgabe', label: 'Abgabe' },
	{ wert: 'pruefung', label: 'Prüfung' },
	{ wert: 'uebung', label: 'Übung' },
	{ wert: 'praesentation', label: 'Präsentation' }
];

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
