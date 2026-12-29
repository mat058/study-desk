// Reine Logik für die Seite «Noten» (US-31, US-32): Schnitt, Plus/Minus und Minuscredits.
//
// Regeln nach der Studienordnung der ZHAW SML, § 13, 17 und 22
// (https://www.lexfind.ch/tol/23638/de, abgerufen am 23.12.2026). Eine Rundungsregel nennt sie
// nicht, darum wird ungerundet gerechnet und erst für die Anzeige auf zwei Stellen gerundet.
//
// Gerechnet wird in Hundertsteln (ganze Zahlen): (3.9 − 4) × 6 wäre als Kommazahl −0.6000000000000001.

import { semesterWert, vergleicheSemesterNeuesteZuerst } from '#lib/semester.js';

// Höchstens so viele Minuscredits sind erlaubt (§ 13 Abs. 1 lit. d, § 17 Abs. 1 lit. d). Das ist der
// Standard der ZHAW SML; unter «Einstellungen» kann jedes Konto eigene Grenzen setzen (D60).
export const GRENZE_ASSESSMENT = 12;
export const GRENZE_HAUPTSTUDIUM = 18;
// Bachelor: 180 ECTS
export const ECTS_TOTAL = 180;
// Zum Bestehen braucht es Note × ECTS = 4 × ECTS: 240 im Assessment (60 ECTS) und 480 im
// Hauptstudium (120 ECTS), § 13 und § 17 Abs. 1 lit. c
const NOTENPUNKTE_PRO_ECTS = 4;
export const MAX_NACHTRAG = 20;

export function hatNote(modul) {
	return typeof modul.note === 'number';
}

// (Note − 4) × ECTS in Hundertsteln
function punkte100(modul) {
	return (Math.round(modul.note * 100) - 400) * modul.ects;
}

function summe(module, wert) {
	return module.reduce((total, modul) => total + wert(modul), 0);
}

// Notenpunkte eines Moduls (Note × ECTS); ohne Note null
export function notenpunkte(modul) {
	return hatNote(modul) ? (Math.round(modul.note * 100) * modul.ects) / 100 : null;
}

// Schnitt nach ECTS über alle Module mit Note; ohne Note null
export function schnitt(module) {
	const benotet = module.filter(hatNote);
	const ects = summe(benotet, (m) => m.ects);
	if (ects === 0) return null;
	return summe(benotet, (m) => Math.round(m.note * 100) * m.ects) / ects / 100;
}

// Plus- oder Minuspunkte eines Moduls; ohne Note null
export function plusMinus(modul) {
	return hatNote(modul) ? punkte100(modul) / 100 : null;
}

// Summe der Minuswerte als positive Zahl. Pluspunkte gleichen sie NICHT aus.
export function minuscredits(module) {
	return summe(module.filter(hatNote), (m) => Math.max(0, -punkte100(m))) / 100;
}

// Bis und mit `assessmentBis` ist Assessment; ohne Angabe gilt alles als Assessment
export function phaseVon(semester, assessmentBis) {
	if (!assessmentBis) return 'assessment';
	return semesterWert(semester) <= semesterWert(assessmentBis) ? 'assessment' : 'hauptstudium';
}

export const PHASEN = {
	assessment: { label: 'Assessment', grenze: GRENZE_ASSESSMENT },
	hauptstudium: { label: 'Hauptstudium', grenze: GRENZE_HAUPTSTUDIUM }
};

// Gleicher Modulname im gleichen Semester würde doppelt zählen. `eigeneId` beim Bearbeiten.
export function istNameFrei(module, name, semester, eigeneId = null) {
	const gesucht = name.trim().toLowerCase();
	return !module.some(
		(modul) =>
			modul._id !== eigeneId &&
			modul.semester === semester &&
			modul.name.trim().toLowerCase() === gesucht
	);
}

// Die Gegenrichtung beim Anlegen und Bearbeiten eines normalen Moduls (#110): Fehlertext, wenn es
// schon nachgetragen ist, sonst ''. Zwei normale Module mit gleichem Namen bleiben erlaubt.
export function nachtragFehler(module, name, semester) {
	const nachtraege = module.filter((modul) => modul.nurNote);
	if (istNameFrei(nachtraege, name, semester)) return '';
	return `«${name.trim()}» ist im ${semester} schon nachgetragen. Lösche den Nachtrag zuerst unter «Noten».`;
}

// Nur die Felder, die die Seite braucht (keine userId an den Browser)
function fuerSeite({ _id, name, kuerzel, farbe, ects, note, nurNote }) {
	return { _id, name, kuerzel, farbe, ects, note, nurNote: nurNote === true };
}

function semesterStand(semester, module, assessmentBis, laufendesSemester) {
	const benotet = module.filter(hatNote);
	return {
		semester,
		phase: phaseVon(semester, assessmentBis),
		laeuft: semester === laufendesSemester,
		nachgetragen: module.every((m) => m.nurNote),
		ects: summe(module, (m) => m.ects),
		ectsBenotet: summe(benotet, (m) => m.ects),
		anzahlBenotet: benotet.length,
		schnitt: schnitt(module),
		module: module.map(fuerSeite)
	};
}

// Alles für die Seite «Noten». `module` sind alle Module des Users, auch die nachgetragenen.
// `grenzen`: eigene Minuscredit-Grenzen { assessment, hauptstudium }; fehlt eine, gilt der Standard.
export function notenUebersicht(module, assessmentBis, laufendesSemester, grenzen = {}) {
	// ?? und nicht ||: Eine eigene Grenze von 0 ist gewollt
	const grenzeVon = (name) => grenzen[name] ?? PHASEN[name].grenze;

	const namen = [...new Set(module.map((m) => m.semester))].sort(vergleicheSemesterNeuesteZuerst);
	const semester = namen.map((name) =>
		semesterStand(
			name,
			module.filter((m) => m.semester === name),
			assessmentBis,
			laufendesSemester
		)
	);

	const inPhase = (phase) => module.filter((m) => phaseVon(m.semester, assessmentBis) === phase);
	const ectsBenotet = (liste) => summe(liste.filter(hatNote), (m) => m.ects);

	const phase = phaseVon(laufendesSemester, assessmentBis);
	const benotet = inPhase(phase).filter(hatNote);
	return {
		gesamt: {
			schnitt: schnitt(module),
			ects: ectsBenotet(module),
			ectsAssessment: ectsBenotet(inPhase('assessment')),
			ectsHauptstudium: ectsBenotet(inPhase('hauptstudium')),
			anzahlSemester: semester.filter((s) => s.anzahlBenotet > 0).length
		},
		semester,
		neustesMitNote: semester.find((s) => s.anzahlBenotet > 0) ?? null,
		// Minuscredits der laufenden Phase: Im Hauptstudium zählt es wieder ab 0
		minus: { phase, wert: minuscredits(inPhase(phase)), grenze: grenzeVon(phase) },
		// Nur die laufende Phase; Module ohne Note zählen weder beim Erreichten noch beim Nötigen
		notenpunkte: {
			phase,
			erreicht: summe(benotet, (m) => Math.round(m.note * 100) * m.ects) / 100,
			noetig: NOTENPUNKTE_PRO_ECTS * ectsBenotet(benotet)
		},
		// Trennzeile «Assessment abgeschlossen», erst wenn das laufende Semester danach liegt
		assessmentAbgeschlossen:
			phase === 'hauptstudium'
				? { wert: minuscredits(inPhase('assessment')), grenze: grenzeVon('assessment') }
				: null
	};
}

export function formatiereSchnitt(wert) {
	if (wert === null) return '–';
	// Erst den Rechenrest entfernen (4.3749999 → 4.375), dann auf zwei Stellen runden
	return (Math.round(Math.round(wert * 1e6) / 1e4) / 100).toFixed(2);
}

// Mindestens eine, höchstens zwei Nachkommastellen: 5 → '5.0', 4.75 → '4.75'
export function formatiereZahl(wert) {
	const zwei = wert.toFixed(2);
	return zwei.endsWith('0') ? zwei.slice(0, -1) : zwei;
}

// Notenpunkte und Grenzen: ohne «.0» bei ganzen Zahlen: 240, 52.5
export function formatierePunkte(wert) {
	return Number.isInteger(wert) ? String(wert) : formatiereZahl(wert);
}

// Text eines Grenzen-Felds: nach einem abgeschickten Formular das Eingegebene (auch ein geleertes
// Feld, `null`), sonst die gespeicherte Grenze. `??` genügt hier nicht: `null` ist eine Eingabe.
export function grenzeFeldText(werte, feld, gespeichert) {
	const wert = werte ? werte[feld] : gespeichert;
	if (wert === null || wert === undefined) return '';
	return typeof wert === 'number' ? formatierePunkte(wert) : wert;
}

export function formatierePlusMinus(wert) {
	const vorzeichen = wert > 0 ? '+' : wert < 0 ? '−' : '±';
	return `${vorzeichen}${formatiereZahl(Math.abs(wert))}`;
}
