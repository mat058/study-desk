// Prüft Formulareingaben (reine Funktionen ohne Datenbank, getestet in validierung.test.js).
// Jede Funktion gibt zurück:
//   ok     – true, wenn alles stimmt
//   fehler – { feldname: 'Fehlertext' }, nur für fehlerhafte Felder (Text steht beim Feld)
//   werte  – die bereinigten Eingaben (getrimmt, ECTS als Zahl, Standardwerte eingesetzt).
//            Mit `werte` wird gespeichert, bei Fehlern damit das Formular wieder befüllt.

import {
	WERTE,
	STANDARD_TYP,
	STANDARD_ZEIT,
	STANDARD_PRIORITAET,
	STANDARD_STATUS
} from '#lib/konstanten.js';
import { istEchtesDatum } from '#lib/datum.js';

// Formularwerte sind Text (oder fehlen). Alles andere zählt als leer.
function text(wert) {
	return typeof wert === 'string' ? wert.trim() : '';
}

// Prüft die Länge eines Pflichtfelds und trägt bei Bedarf einen Fehler ein
function pflichttext(fehler, feld, wert, bezeichnung, maxLaenge) {
	if (wert === '') {
		fehler[feld] = `Bitte ${bezeichnung} eingeben.`;
	} else if (wert.length > maxLaenge) {
		fehler[feld] = `Maximal ${maxLaenge} Zeichen erlaubt.`;
	}
}

export function pruefeModul(daten) {
	const fehler = {};
	const werte = {
		name: text(daten.name),
		kuerzel: text(daten.kuerzel),
		semester: text(daten.semester).toUpperCase(),
		ects: text(String(daten.ects ?? '')),
		dozierende: text(daten.dozierende),
		farbe: text(daten.farbe)
	};

	pflichttext(fehler, 'name', werte.name, 'einen Namen', 100);
	pflichttext(fehler, 'kuerzel', werte.kuerzel, 'ein Kürzel', 10);

	// Semester: HS oder FS plus zwei Ziffern, z. B. HS26
	if (!/^(HS|FS)\d{2}$/.test(werte.semester)) {
		fehler.semester = 'Bitte ein Semester wie HS26 oder FS27 eingeben.';
	}

	// ECTS: ganze Zahl von 1 bis 30 (als Text geprüft, dann in eine Zahl umgewandelt)
	if (!/^\d+$/.test(werte.ects) || Number(werte.ects) < 1 || Number(werte.ects) > 30) {
		fehler.ects = 'ECTS muss eine ganze Zahl zwischen 1 und 30 sein.';
	} else {
		werte.ects = Number(werte.ects);
	}

	if (werte.dozierende.length > 200) {
		fehler.dozierende = 'Maximal 200 Zeichen erlaubt.';
	}

	if (!WERTE.farbe.includes(werte.farbe)) {
		fehler.farbe = 'Bitte eine Farbe wählen.';
	}

	return { ok: Object.keys(fehler).length === 0, fehler, werte };
}

export function pruefeAbgabe(daten) {
	const fehler = {};
	const werte = {
		moduleId: text(daten.moduleId),
		titel: text(daten.titel),
		// Leere optionale Felder bekommen den Standardwert (US-09)
		typ: text(daten.typ) || STANDARD_TYP,
		datum: text(daten.datum),
		zeit: text(daten.zeit) || STANDARD_ZEIT,
		prioritaet: text(daten.prioritaet) || STANDARD_PRIORITAET,
		status: text(daten.status) || STANDARD_STATUS,
		notiz: text(daten.notiz)
	};

	// Ob das Modul wirklich dem User gehört, prüft db.js
	if (werte.moduleId === '') {
		fehler.moduleId = 'Bitte ein Modul wählen.';
	}

	pflichttext(fehler, 'titel', werte.titel, 'einen Titel', 120);

	if (!WERTE.typ.includes(werte.typ)) {
		fehler.typ = 'Bitte einen gültigen Typ wählen.';
	}

	if (werte.datum === '') {
		fehler.datum = 'Bitte ein Datum eingeben.';
	} else if (!istEchtesDatum(werte.datum)) {
		fehler.datum = 'Bitte ein gültiges Datum eingeben.';
	}

	// Uhrzeit HH:MM von 00:00 bis 23:59
	if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(werte.zeit)) {
		fehler.zeit = 'Bitte eine Uhrzeit im Format HH:MM eingeben.';
	}

	if (!WERTE.prioritaet.includes(werte.prioritaet)) {
		fehler.prioritaet = 'Bitte eine gültige Priorität wählen.';
	}

	if (!WERTE.status.includes(werte.status)) {
		fehler.status = 'Bitte einen gültigen Status wählen.';
	}

	if (werte.notiz.length > 2000) {
		fehler.notiz = 'Maximal 2000 Zeichen erlaubt.';
	}

	return { ok: Object.keys(fehler).length === 0, fehler, werte };
}
