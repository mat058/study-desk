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

// Passwörter werden NICHT getrimmt (Leerzeichen können gewollt sein) und kommen nie in `werte`,
// damit sie nicht ans Formular zurückgeschickt werden.
function passwortText(wert) {
	return typeof wert === 'string' ? wert : '';
}

// Einfache Form «x@y.z»; ob die Adresse wirklich existiert, lässt sich nur mit einer Mail prüfen
const EMAIL_FORM = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PASSWORT_MIN = 8;
// Obergrenze, damit niemand mit riesigen Eingaben den Server mit scrypt beschäftigt
const PASSWORT_MAX = 128;
// Längste mögliche E-Mail-Adresse (RFC 5321); Registrierung und Login prüfen beide dagegen
const EMAIL_MAX = 254;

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

// Datum und Uhrzeit. Ein leeres Datum ist nur mit dem Häkchen «Termin noch offen» erlaubt, damit
// niemand aus Versehen ohne Frist speichert. Ergänzt `fehler` und kann `werte.zeit` ändern.
function pruefeFrist(fehler, werte) {
	if (werte.terminOffen) {
		if (werte.datum !== '') {
			fehler.datum = 'Bitte entweder ein Datum eingeben oder «Termin noch offen» ankreuzen.';
		} else {
			// Ohne Datum gibt es keine Uhrzeit, auch bei Prüfungen
			werte.zeit = '';
		}
		return;
	}

	if (werte.datum === '') {
		fehler.datum = 'Bitte ein Datum eingeben.';
	} else if (!istEchtesDatum(werte.datum)) {
		fehler.datum = 'Bitte ein gültiges Datum eingeben.';
	}

	// Ohne Uhrzeit gilt 23:59 – ausser bei Prüfungen: Dort hat jede Prüfung ihre eigene Uhrzeit,
	// ein leeres Feld darf nicht still zu 23:59 werden (Issue #81).
	if (werte.zeit === '' && werte.typ !== 'pruefung') {
		werte.zeit = STANDARD_ZEIT;
	}

	// Uhrzeit HH:MM von 00:00 bis 23:59
	if (werte.zeit === '') {
		fehler.zeit = 'Bitte die Uhrzeit der Prüfung eingeben.';
	} else if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(werte.zeit)) {
		fehler.zeit = 'Bitte eine Uhrzeit im Format HH:MM eingeben.';
	}
}

export function pruefeAbgabe(daten) {
	const fehler = {};
	const werte = {
		moduleId: text(daten.moduleId),
		titel: text(daten.titel),
		// Leere optionale Felder bekommen den Standardwert (US-09); die Uhrzeit weiter unten, weil sie vom Typ abhängt
		typ: text(daten.typ) || STANDARD_TYP,
		datum: text(daten.datum),
		zeit: text(daten.zeit),
		// Checkbox «Termin noch offen»; wird nicht gespeichert, gespeichert werden leeres Datum und Zeit
		terminOffen: daten.terminOffen === 'on',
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

	pruefeFrist(fehler, werte);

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

export function pruefeRegistrierung(daten) {
	const fehler = {};
	const werte = {
		name: text(daten.name),
		email: text(daten.email).toLowerCase()
	};
	const passwort = passwortText(daten.passwort);
	const wiederholung = passwortText(daten.passwortWiederholung);

	pflichttext(fehler, 'name', werte.name, 'einen Namen', 100);

	if (werte.email === '') {
		fehler.email = 'Bitte eine E-Mail-Adresse eingeben.';
	} else if (werte.email.length > EMAIL_MAX || !EMAIL_FORM.test(werte.email)) {
		fehler.email = 'Bitte eine gültige E-Mail-Adresse eingeben.';
	}

	if (passwort === '') {
		fehler.passwort = 'Bitte ein Passwort eingeben.';
	} else if (passwort.length < PASSWORT_MIN) {
		fehler.passwort = `Das Passwort muss mindestens ${PASSWORT_MIN} Zeichen lang sein.`;
	} else if (passwort.length > PASSWORT_MAX) {
		fehler.passwort = `Maximal ${PASSWORT_MAX} Zeichen erlaubt.`;
	}

	if (wiederholung === '') {
		fehler.passwortWiederholung = 'Bitte das Passwort wiederholen.';
	} else if (wiederholung !== passwort) {
		fehler.passwortWiederholung = 'Die Passwörter stimmen nicht überein.';
	}

	return { ok: Object.keys(fehler).length === 0, fehler, werte };
}

// Beim Login wird nur geprüft, dass etwas eingegeben wurde. Ob E-Mail und Passwort stimmen,
// entscheidet die Action; sie meldet beides mit derselben Meldung (US-02).
export function pruefeLogin(daten) {
	const fehler = {};
	const werte = {
		email: text(daten.email).toLowerCase(),
		// Eine Checkbox schickt «on», wenn sie angekreuzt ist, sonst nichts
		angemeldetBleiben: daten.angemeldetBleiben === 'on'
	};
	const passwort = passwortText(daten.passwort);

	if (werte.email === '') {
		fehler.email = 'Bitte eine E-Mail-Adresse eingeben.';
	} else if (werte.email.length > EMAIL_MAX) {
		// Gar nicht erst in die Datenbank fragen; die Meldung verrät nichts über vorhandene Konten
		fehler.email = 'Bitte eine gültige E-Mail-Adresse eingeben.';
	}

	if (passwort === '') {
		fehler.passwort = 'Bitte ein Passwort eingeben.';
	} else if (passwort.length > PASSWORT_MAX) {
		// Riesige Passwörter gar nicht erst an scrypt geben (siehe PASSWORT_MAX)
		fehler.passwort = `Maximal ${PASSWORT_MAX} Zeichen erlaubt.`;
	}

	return { ok: Object.keys(fehler).length === 0, fehler, werte };
}
