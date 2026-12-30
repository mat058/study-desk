// Daten für scripts/seed.js (ohne Datenbank, darum mit Vitest testbar: seed-daten.test.js).
// Module wie im Mockup M07, Abgaben wie im Mockup M04. Die Dozierenden sind erfundene Platzhalter.

import { MODUL_FARBEN } from '../src/lib/konstanten.js';
import { pruefeRegistrierung } from '../src/lib/validierung.js';
import { DEMO_EMAIL } from '../src/lib/demo.js';

export const SEMESTER = 'HS26';
const farbe = (name) => MODUL_FARBEN.find((eintrag) => eintrag.label === name).wert;

export const MODULE = [
	{
		name: 'Prototyping',
		kuerzel: 'PT',
		ects: 6,
		dozierende: 'B. Beispiel, M. Muster',
		farbe: farbe('Blau')
	},
	{ name: 'Mathematik', kuerzel: 'MA', ects: 6, dozierende: 'A. Muster', farbe: farbe('Grün') },
	{
		name: 'Requirements Engineering',
		kuerzel: 'RE',
		ects: 3,
		dozierende: 'C. Beispiel',
		farbe: farbe('Orange')
	},
	{
		name: 'Datenanalyse',
		kuerzel: 'DA',
		ects: 3,
		dozierende: 'D. Beispiel',
		farbe: farbe('Violett')
	},
	{ name: 'Englisch', kuerzel: 'EN', ects: 3, dozierende: 'E. Beispiel', farbe: farbe('Pink') }
];

// Leistungsnachweise (D68): [Bezeichnung, Form, Bewertung, Gewicht in %, Dauer in Min.]
export const NACHWEISE = {
	PT: [
		['Prototyp mit Dokumentation', 'Einzelarbeit', 'note', '100', ''],
		['Wöchentliche Übungen', 'Einzelarbeit', 'passfail', '', '']
	],
	MA: [
		['Zwischenprüfung', 'schriftlich', 'note', '40', '90'],
		['Modulendprüfung', 'schriftlich', 'note', '60', '120']
	],
	EN: [
		['Essay', 'Einzelarbeit', 'note', '40', ''],
		['Kurzvortrag', 'mündlich', 'note', '30', '10'],
		['Schlussprüfung', 'schriftlich', 'note', '30', '60']
	]
};
// Eine eingetragene Note, damit der Block die «Vorläufige Note» zeigt
export const NACHWEIS_NOTEN = [{ kuerzel: 'MA', index: 0, note: 3.5 }];

// Die Feldnamen des Modul-Formulars (ln-name-0, …), so prüft pruefeModul die Nachweise wie in der App
export function nachweisFelder(liste = []) {
	const namen = ['name', 'form', 'bewertung', 'gewichtung', 'dauer'];
	return Object.fromEntries(
		liste.flatMap((werte, i) => namen.map((name, j) => [`ln-${name}-${i}`, werte[j]]))
	);
}

// Noten wie im Mockup M20 (US-31): Gesamtschnitt 4.65 bei 72 ECTS.
export const ASSESSMENT_BIS = 'FS26';
// Endnoten der Seed-Module im laufenden Semester; die übrigen sind noch offen
export const MODULNOTEN = { MA: 3.5, RE: 5.5, DA: 5 };

// Nachgetragene Module früherer Semester: [Name, Note], je 6 ECTS
export const NACHGETRAGEN_ECTS = 6;
export const NACHGETRAGEN = {
	HS25: [
		['Programmieren 1', 5],
		['Mathematik 1', 5],
		['Betriebswirtschaft', 5],
		['Kommunikation', 4.5],
		['Wirtschaftsinformatik', 4.5]
	],
	FS26: [
		['Software Engineering 1', 3.5],
		['Statistik', 4.5],
		['Recht', 5],
		['Datenbanken', 5],
		['Wirtschaftsenglisch', 5]
	]
};

// Abgaben wie im Mockup M04. `tage` = Abstand zu heute (negativ = in der Vergangenheit),
// so gibt es bei jedem Lauf überfällige, heutige und spätere Abgaben.
export const ABGABEN = [
	{ kuerzel: 'MA', titel: 'Übung 4', typ: 'uebung', tage: -3, prioritaet: 'hoch', status: 'offen' },
	{
		kuerzel: 'RE',
		titel: 'Übung 10 – Use Cases',
		typ: 'uebung',
		tage: 0,
		prioritaet: 'mittel',
		status: 'in-arbeit',
		notiz: 'Use-Case-Diagramm + 2 ausformulierte Use Cases'
	},
	{
		kuerzel: 'DA',
		titel: 'Übung 10 – SQL Joins',
		typ: 'uebung',
		tage: 1,
		prioritaet: 'mittel',
		status: 'offen'
	},
	{
		kuerzel: 'PT',
		titel: 'Mockups Figma',
		typ: 'abgabe',
		tage: 2,
		prioritaet: 'hoch',
		status: 'in-arbeit'
	},
	{ kuerzel: 'MA', titel: 'Serie 7', typ: 'abgabe', tage: 4, prioritaet: 'tief', status: 'offen' },
	{
		kuerzel: 'EN',
		titel: 'Essay – Erster Entwurf',
		typ: 'abgabe',
		tage: 6,
		prioritaet: 'mittel',
		status: 'offen'
	},
	{
		kuerzel: 'MA',
		titel: 'Zwischenprüfung',
		typ: 'pruefung',
		tage: 12,
		zeit: '10:15',
		prioritaet: 'hoch',
		status: 'offen'
	},
	{
		kuerzel: 'PT',
		titel: 'Usability-Test',
		typ: 'abgabe',
		tage: 20,
		prioritaet: 'hoch',
		status: 'offen'
	},
	{
		kuerzel: 'EN',
		titel: 'Kurzvortrag',
		typ: 'praesentation',
		tage: 25,
		zeit: '13:00',
		prioritaet: 'mittel',
		status: 'offen'
	},
	{
		kuerzel: 'DA',
		titel: 'Übung 9 – Normalisierung',
		typ: 'uebung',
		tage: -6,
		prioritaet: 'mittel',
		status: 'erledigt'
	},
	{
		kuerzel: 'RE',
		titel: 'Übung 9 – Stakeholder',
		typ: 'uebung',
		tage: -5,
		prioritaet: 'tief',
		status: 'erledigt'
	},
	{
		kuerzel: 'PT',
		titel: 'Übung 8 – Understand',
		typ: 'uebung',
		tage: -10,
		prioritaet: 'mittel',
		status: 'erledigt'
	}
];

// Demo-Konto für Dozierende und Usability-Test (AP 9, #38). Die Adresse steht in src/lib/demo.js.
// Das Passwort steht nie im Code: Es kommt aus der Umgebungsvariable DEMO_PASSWORT, die nur
// Matteo setzt.
export { DEMO_EMAIL };
export const DEMO_NAME = 'Demo Studentin';

// Prüft das Demo-Passwort mit denselben Regeln wie die Registrierung (mind. 8 Zeichen …).
// Gibt null zurück, wenn es passt, sonst den Fehlertext. Das Passwort selbst wird nie ausgegeben.
export function pruefeDemoPasswort(passwort) {
	const { fehler } = pruefeRegistrierung({
		name: DEMO_NAME,
		email: DEMO_EMAIL,
		passwort,
		passwortWiederholung: passwort
	});
	// Name und E-Mail sind feste Werte (Test in seed-daten.test.js), es zählt nur das Passwort
	if (fehler.passwort) return fehler.passwort;
	return null;
}

// Lernsessions des Demo-Kontos (US-34). `tage` wie bei ABGABEN, nie in der Zukunft.
export const LERNZEITEN = [
	{ kuerzel: 'PT', tage: 0, minuten: 70, notiz: 'Figma-Wireframes' },
	{ kuerzel: 'MA', tage: -1, minuten: 50, notiz: 'Serie 7 vorbereitet', art: 'timer' },
	{ kuerzel: 'RE', tage: -1, minuten: 60, notiz: 'Use Cases lesen' },
	{ kuerzel: 'PT', tage: -2, minuten: 90, notiz: 'Skizzen iPad' },
	{ kuerzel: 'DA', tage: -8, minuten: 45, notiz: 'SQL Joins' }
];
