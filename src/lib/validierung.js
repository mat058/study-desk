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
	istBewertbar,
	STANDARD_PRIORITAET,
	STANDARD_STATUS,
	MAX_LEISTUNGSNACHWEISE
} from '#lib/konstanten.js';
import { MAX_NACHTRAG } from '#lib/noten.js';
import { istEchtesDatum, istEchterMonat, terminArt } from '#lib/datum.js';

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

// Regeln für ein NEUES Passwort samt Wiederholung (Registrierung und Passwortwechsel)
function pruefeNeuesPasswort(fehler, daten, feld, feldWiederholung) {
	const passwort = passwortText(daten[feld]);
	const wiederholung = passwortText(daten[feldWiederholung]);

	if (passwort === '') {
		fehler[feld] = 'Bitte ein Passwort eingeben.';
	} else if (passwort.length < PASSWORT_MIN) {
		fehler[feld] = `Das Passwort muss mindestens ${PASSWORT_MIN} Zeichen lang sein.`;
	} else if (passwort.length > PASSWORT_MAX) {
		fehler[feld] = `Maximal ${PASSWORT_MAX} Zeichen erlaubt.`;
	}

	if (wiederholung === '') {
		fehler[feldWiederholung] = 'Bitte das Passwort wiederholen.';
	} else if (wiederholung !== passwort) {
		fehler[feldWiederholung] = 'Die Passwörter stimmen nicht überein.';
	}
}

// Ein vorhandenes Passwort (Login, Bestätigung in den Einstellungen): nur, ob etwas da ist.
// Ob es stimmt, entscheidet die Action.
function pruefeVorhandenesPasswort(fehler, daten, feld) {
	const passwort = passwortText(daten[feld]);
	if (passwort === '') {
		fehler[feld] = 'Bitte ein Passwort eingeben.';
	} else if (passwort.length > PASSWORT_MAX) {
		// Riesige Passwörter gar nicht erst an scrypt geben (siehe PASSWORT_MAX)
		fehler[feld] = `Maximal ${PASSWORT_MAX} Zeichen erlaubt.`;
	}
}

function pruefeNamensfeld(fehler, name) {
	pflichttext(fehler, 'name', name, 'einen Namen', 100);
}

// Der Browser schickt Zeilenumbrüche als \r\n; sie sollen nur ein Zeichen zählen
function mehrzeilig(wert) {
	return text(wert).replace(/\r\n/g, '\n');
}

function maximal(fehler, feld, wert, maxLaenge) {
	if (wert.length > maxLaenge) fehler[feld] = `Maximal ${maxLaenge} Zeichen erlaubt.`;
}

// Die Zeilen heissen im Formular ln-name-0, ln-form-0, … Eine Zeile ohne Text und Zahlen gilt als
// entfernt (so löscht man auch ohne JavaScript); die vorgewählte Bewertung allein zählt nicht.
function leseLeistungsnachweise(daten) {
	const liste = [];
	for (let i = 0; i < MAX_LEISTUNGSNACHWEISE; i++) {
		const feld = (name) => text(daten[`ln-${name}-${i}`]);
		const nachweis = {
			name: feld('name'),
			form: feld('form'),
			bewertung: feld('bewertung'),
			gewichtung: feld('gewichtung'),
			dauer: feld('dauer')
		};
		const { name, form, gewichtung, dauer } = nachweis;
		// Woher die Zeile stammt, damit ihre Note erhalten bleibt (uebernimmNoten). Kein Inhalt.
		const altname = feld('altname');
		if (altname) Object.assign(nachweis, { alt: feld('alt'), altname });
		if (name || form || gewichtung || dauer) liste.push(nachweis);
	}
	return liste;
}

// Ergänzt `fehler` und wandelt Gewichtung und Dauer in Zahlen um. `i` ist die Position in der
// bereinigten Liste, so wie das Formular sie nach einem Fehler wieder anzeigt.
function pruefeLeistungsnachweis(fehler, nachweis, i) {
	pflichttext(fehler, `ln-name-${i}`, nachweis.name, 'eine Bezeichnung', 100);
	maximal(fehler, `ln-form-${i}`, nachweis.form, 100);
	if (!BEWERTUNGEN.some((eintrag) => eintrag.wert === nachweis.bewertung)) {
		fehler[`ln-bewertung-${i}`] = 'Bitte eine gültige Bewertung wählen.';
	}

	// Anders als bei Terminen (pruefeBewertung) hat auch Pass/Fail eine Gewichtung, meist 0 %
	if (nachweis.gewichtung !== '') {
		if (!/^\d{1,3}$/.test(nachweis.gewichtung) || Number(nachweis.gewichtung) > 100) {
			fehler[`ln-gewichtung-${i}`] = 'Bitte eine ganze Zahl von 0 bis 100 eingeben.';
		} else {
			nachweis.gewichtung = Number(nachweis.gewichtung);
		}
	}

	if (nachweis.dauer !== '') {
		if (!/^\d{1,3}$/.test(nachweis.dauer)) {
			fehler[`ln-dauer-${i}`] = 'Bitte die Dauer in Minuten eingeben.';
		} else {
			// «0 Minuten» heisst in den Modulbeschreibungen: keine Dauer
			nachweis.dauer = Number(nachweis.dauer) || '';
		}
	}
}

const ECTS_FEHLER = 'ECTS muss eine ganze Zahl zwischen 1 und 30 sein.';

// ECTS: ganze Zahl von 1 bis 30 (als Text geprüft, dann in eine Zahl umgewandelt); sonst null
export function alsEcts(wert) {
	if (!/^\d+$/.test(wert)) return null;
	const zahl = Number(wert);
	return zahl >= 1 && zahl <= 30 ? zahl : null;
}

export function pruefeModul(daten) {
	const fehler = {};
	const werte = {
		name: text(daten.name),
		kuerzel: text(daten.kuerzel),
		semester: text(daten.semester).toUpperCase(),
		ects: text(String(daten.ects ?? '')),
		dozierende: text(daten.dozierende),
		dozierendeEmail: text(daten.dozierendeEmail),
		farbe: text(daten.farbe),
		// Infos zum Modul (US-17): alle freiwillig
		sprache: text(daten.sprache),
		praesenz: mehrzeilig(daten.praesenz),
		notizen: mehrzeilig(daten.notizen),
		leistungsnachweise: leseLeistungsnachweise(daten)
	};

	pflichttext(fehler, 'name', werte.name, 'einen Namen', 100);
	pflichttext(fehler, 'kuerzel', werte.kuerzel, 'ein Kürzel', 10);

	// Semester: HS oder FS plus zwei Ziffern, z. B. HS26
	if (!/^(HS|FS)\d{2}$/.test(werte.semester)) {
		fehler.semester = 'Bitte ein Semester wie HS26 oder FS27 eingeben.';
	}

	const ects = alsEcts(werte.ects);
	if (ects === null) {
		fehler.ects = ECTS_FEHLER;
	} else {
		werte.ects = ects;
	}

	if (werte.dozierende.length > 200) {
		fehler.dozierende = 'Maximal 200 Zeichen erlaubt.';
	}

	// Freiwillig, genau eine Adresse (D63). Sie steht nie im PDF.
	const email = werte.dozierendeEmail;
	if (
		email !== '' &&
		(email.length > EMAIL_MAX || !EMAIL_FORM.test(email) || email.includes(','))
	) {
		fehler.dozierendeEmail = 'Bitte eine gültige E-Mail-Adresse eingeben.';
	}

	if (!WERTE.farbe.includes(werte.farbe)) {
		fehler.farbe = 'Bitte eine Farbe wählen.';
	}

	maximal(fehler, 'sprache', werte.sprache, 40);
	maximal(fehler, 'praesenz', werte.praesenz, 500);
	maximal(fehler, 'notizen', werte.notizen, 2000);
	werte.leistungsnachweise.forEach((nachweis, i) => pruefeLeistungsnachweis(fehler, nachweis, i));

	return { ok: Object.keys(fehler).length === 0, fehler, werte };
}

// Die drei Arten von Termin im Formular (Feld «Wann?», D49)
const TERMIN_ARTEN = ['datum', 'monat', 'offen'];

// Welches Datum meint das Formular? Nur die gewählte Art zählt: Ohne JavaScript schickt der Browser
// alle Felder mit. «Nur Monat» kommt aus zwei Dropdowns (monat '01'…'12', jahr) oder, beim Import,
// schon als 'YYYY-MM' in `datum`.
export function datumAusFormular({ terminArt: art, datum, monat, jahr }) {
	if (art === 'offen') return '';
	if (art !== 'monat') return text(datum);
	if (monat === undefined && jahr === undefined) return text(datum);
	return text(monat) && text(jahr) ? `${text(jahr)}-${text(monat)}` : '';
}

// Datum und Uhrzeit je nach Art. Ergänzt `fehler` und setzt `werte.datum` und `werte.zeit`.
function pruefeFrist(fehler, werte) {
	if (!TERMIN_ARTEN.includes(werte.terminArt)) {
		fehler.terminArt = 'Bitte wählen, wann der Termin ist.';
		return;
	}

	if (werte.terminArt !== 'datum') {
		// Ohne Tag gibt es keine Uhrzeit
		werte.zeit = '';
		// Beides leer heisst «Ohne Datum»; nur eines von beiden ist ein Fehler
		const allesLeer = werte.datum === '' && werte.monat === '' && werte.jahr === '';
		if (werte.terminArt === 'monat' && !allesLeer && !istEchterMonat(werte.datum)) {
			fehler.monat = 'Bitte Monat und Jahr wählen.';
		}
		return;
	}

	// Kein Datum ist erlaubt (D51). Eine Uhrzeit ohne Datum ginge aber still verloren (H5).
	if (werte.datum === '') {
		if (werte.zeit !== '') {
			fehler.datum = 'Bitte ein Datum eingeben oder die Uhrzeit leeren.';
		}
		return;
	}
	if (!istEchtesDatum(werte.datum)) {
		fehler.datum = 'Bitte ein gültiges Datum eingeben (Jahr 2000 bis 2099).';
	}

	// Ohne Uhrzeit gilt 23:59 (US-09) – ausser bei Prüfungen: Dort hat jede ihre eigene Uhrzeit,
	// ein leeres Feld bleibt leer und wird nie still zu 23:59 (D46, D49).
	if (werte.zeit === '' && werte.typ !== 'pruefung') {
		werte.zeit = STANDARD_ZEIT;
	}

	// Uhrzeit HH:MM von 00:00 bis 23:59
	if (werte.zeit !== '' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(werte.zeit)) {
		fehler.zeit = 'Bitte eine Uhrzeit im Format HH:MM eingeben.';
	}
}

// Nur das Datum eines Termins ohne Datum (10r, Kalender): dieselben Regeln wie im Termin-Formular.
// Ergebnis: { werte: { datum, zeit }, fehler: Text oder '' }
export function pruefeNeuesDatum(datum, typ) {
	const fehler = {};
	const werte = { terminArt: 'datum', datum: text(datum), zeit: '', typ };
	pruefeFrist(fehler, werte);
	if (werte.datum === '') fehler.datum = 'Bitte ein Datum eingeben.';
	return { fehler: fehler.datum ?? '', werte: { datum: werte.datum, zeit: werte.zeit } };
}

const NOTE_FEHLER = 'Bitte eine Note von 1.0 bis 6.0 eingeben.';

// Komma oder Punkt, höchstens zwei Nachkommastellen, Schweizer Skala 1 bis 6; sonst null
export function alsNote(wert) {
	if (!/^\d([.,]\d{1,2})?$/.test(wert)) return null;
	const zahl = Number(wert.replace(',', '.'));
	return zahl >= 1 && zahl <= 6 ? zahl : null;
}

export const BEWERTUNGEN = [
	{ wert: '', label: 'Keine' },
	{ wert: 'note', label: 'Note' },
	{ wert: 'passfail', label: 'Pass/Fail' }
];

export const BESTANDEN = [
	{ wert: '', label: 'Noch offen' },
	{ wert: 'ja', label: 'Bestanden' },
	{ wert: 'nein', label: 'Nicht bestanden' }
];

// Die Art der Bewertung eines Eintrags. Alte Einträge haben nur die Gewichtung und gelten als «note».
export function bewertungVon({ bewertung, gewichtung }) {
	if (typeof bewertung === 'string') return bewertung.trim();
	return text(String(gewichtung ?? '')) === '' ? '' : 'note';
}

// Bewertung eines Termins (D51): alles freiwillig. Was nicht zur gewählten Art passt, wird geleert.
export function pruefeBewertung(daten) {
	const fehler = {};
	// Ein Typ ohne Bewertung (Präsenzpflicht) leert alles, wie jede unpassende Angabe
	const art = istBewertbar(text(daten.typ)) ? bewertungVon(daten) : '';
	const benotet = art === 'note';
	const werte = {
		bewertung: art,
		gewichtung: benotet ? text(String(daten.gewichtung ?? '')) : '',
		note: benotet ? text(String(daten.note ?? '')) : '',
		bestanden: art === 'passfail' ? text(daten.bestanden) : ''
	};

	if (!BEWERTUNGEN.some((eintrag) => eintrag.wert === art)) {
		fehler.bewertung = 'Bitte eine gültige Bewertung wählen.';
	}
	if (!BESTANDEN.some((eintrag) => eintrag.wert === werte.bestanden)) {
		fehler.bestanden = 'Bitte «Bestanden» oder «Nicht bestanden» wählen.';
	}

	if (werte.gewichtung !== '') {
		if (!/^\d{1,3}$/.test(werte.gewichtung) || Number(werte.gewichtung) > 100) {
			fehler.gewichtung = 'Bitte eine ganze Zahl von 0 bis 100 eingeben.';
		} else {
			werte.gewichtung = Number(werte.gewichtung);
		}
	}

	if (werte.note !== '') {
		const zahl = alsNote(werte.note);
		if (werte.gewichtung === '') {
			fehler.note = 'Zuerst Gewichtung eingeben.';
		} else if (zahl === null) {
			fehler.note = NOTE_FEHLER;
		} else {
			werte.note = zahl;
		}
	}

	return { fehler, werte };
}

// Die eigene Notiz eines Termins; gleiche Grenze im Formular und in den Termin-Details
function pruefeNotiz(fehler, notiz) {
	if (notiz.length > 2000) {
		fehler.notiz = 'Maximal 2000 Zeichen erlaubt.';
	}
}

// Die Angaben, die man im Modul-Space direkt beim Termin ändert (D53): Bewertung und eigene Notiz.
// `werte` enthält nur diese fünf Felder, alles andere aus der Anfrage fällt weg. `typ` ist der Typ
// des gespeicherten Termins, nie ein Wert aus dem Formular.
export function pruefeAngaben(daten, typ) {
	const bewertung = pruefeBewertung({ ...daten, typ });
	const fehler = { ...bewertung.fehler };
	const werte = { ...bewertung.werte, notiz: text(daten.notiz) };
	pruefeNotiz(fehler, werte.notiz);
	return { ok: Object.keys(fehler).length === 0, fehler, werte };
}

export function pruefeAbgabe(daten) {
	const fehler = {};
	// Ohne Feld «terminArt» (Import, Seed) ergibt sich die Art aus dem Format des Datums
	const art =
		text(daten.terminArt) || (terminArt(text(daten.datum)) === 'monat' ? 'monat' : 'datum');
	const werte = {
		moduleId: text(daten.moduleId),
		titel: text(daten.titel),
		// Leere optionale Felder bekommen den Standardwert (US-09); die Uhrzeit weiter unten, weil sie vom Typ abhängt
		typ: text(daten.typ) || STANDARD_TYP,
		terminArt: art,
		datum: datumAusFormular({ ...daten, terminArt: art }),
		// monat und jahr füllen nach einem Fehler das Formular wieder; gespeichert wird nur `datum`
		monat: text(daten.monat),
		jahr: text(daten.jahr),
		zeit: text(daten.zeit),
		prioritaet: text(daten.prioritaet) || STANDARD_PRIORITAET,
		status: text(daten.status) || STANDARD_STATUS,
		notiz: text(daten.notiz),
		ort: text(daten.ort)
	};
	const bewertung = pruefeBewertung(daten);
	Object.assign(werte, bewertung.werte);

	// Ob das Modul wirklich dem User gehört, prüft db.js
	if (werte.moduleId === '') {
		fehler.moduleId = 'Bitte ein Modul wählen.';
	}

	pflichttext(fehler, 'titel', werte.titel, 'einen Titel', 120);

	if (!WERTE.typ.includes(werte.typ)) {
		fehler.typ = 'Bitte einen gültigen Typ wählen.';
	}

	pruefeFrist(fehler, werte);
	Object.assign(fehler, bewertung.fehler);
	if (werte.ort.length > 100) {
		fehler.ort = 'Maximal 100 Zeichen erlaubt.';
	}

	if (!WERTE.prioritaet.includes(werte.prioritaet)) {
		fehler.prioritaet = 'Bitte eine gültige Priorität wählen.';
	}

	if (!WERTE.status.includes(werte.status)) {
		fehler.status = 'Bitte einen gültigen Status wählen.';
	}

	pruefeNotiz(fehler, werte.notiz);

	return { ok: Object.keys(fehler).length === 0, fehler, werte };
}

export function pruefeRegistrierung(daten) {
	const fehler = {};
	const werte = {
		name: text(daten.name),
		email: text(daten.email).toLowerCase()
	};
	pruefeNamensfeld(fehler, werte.name);

	if (werte.email === '') {
		fehler.email = 'Bitte eine E-Mail-Adresse eingeben.';
	} else if (werte.email.length > EMAIL_MAX || !EMAIL_FORM.test(werte.email)) {
		fehler.email = 'Bitte eine gültige E-Mail-Adresse eingeben.';
	}

	pruefeNeuesPasswort(fehler, daten, 'passwort', 'passwortWiederholung');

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

	if (werte.email === '') {
		fehler.email = 'Bitte eine E-Mail-Adresse eingeben.';
	} else if (werte.email.length > EMAIL_MAX) {
		// Gar nicht erst in die Datenbank fragen; die Meldung verrät nichts über vorhandene Konten
		fehler.email = 'Bitte eine gültige E-Mail-Adresse eingeben.';
	}

	pruefeVorhandenesPasswort(fehler, daten, 'passwort');

	return { ok: Object.keys(fehler).length === 0, fehler, werte };
}

// ---------------------------------------------------------------------------
// Einstellungen (D59). Passwörter kommen auch hier nie in `werte`.
// ---------------------------------------------------------------------------

export function pruefeName(daten) {
	const fehler = {};
	const werte = { name: text(daten.name) };
	pruefeNamensfeld(fehler, werte.name);
	return { ok: Object.keys(fehler).length === 0, fehler, werte };
}

export function pruefePasswortwechsel(daten) {
	const fehler = {};
	pruefeVorhandenesPasswort(fehler, daten, 'aktuellesPasswort');
	pruefeNeuesPasswort(fehler, daten, 'neuesPasswort', 'neuesPasswortWiederholung');
	if (!fehler.neuesPasswort && daten.neuesPasswort === daten.aktuellesPasswort) {
		fehler.neuesPasswort = 'Das neue Passwort muss sich vom aktuellen unterscheiden.';
	}
	return { ok: Object.keys(fehler).length === 0, fehler, werte: {} };
}

export function pruefeKontoLoeschen(daten) {
	const fehler = {};
	pruefeVorhandenesPasswort(fehler, daten, 'passwortLoeschen');
	return { ok: Object.keys(fehler).length === 0, fehler, werte: {} };
}

// ---------------------------------------------------------------------------
// Noten (US-31): Endnote eines Moduls und nachgetragene Module
// ---------------------------------------------------------------------------

const SEMESTER_FORM = /^(HS|FS)\d{2}$/;
const SEMESTER_FEHLER = 'Bitte ein Semester wie HS26 oder FS27 wählen.';

// Die Note direkt in der Zeile. Leer ist erlaubt und löscht sie.
export function pruefeModulNote(daten) {
	const fehler = {};
	const werte = { note: text(daten.note) };
	if (werte.note !== '') {
		const zahl = alsNote(werte.note);
		if (zahl === null) fehler.note = NOTE_FEHLER;
		else werte.note = zahl;
	}
	return { ok: Object.keys(fehler).length === 0, fehler, werte };
}

// Note oder Ergebnis eines Leistungsnachweises (D68). `bewertung` ist die des gespeicherten
// Nachweises, nie ein Wert aus der Anfrage. Die Note hat dieselben Regeln wie die Modulnote.
export function pruefeNachweisNote(daten, bewertung) {
	if (bewertung === 'note') return pruefeModulNote(daten);
	const werte = { bestanden: text(daten.bestanden) };
	const gueltig = BESTANDEN.some((eintrag) => eintrag.wert === werte.bestanden);
	const fehler = gueltig ? {} : { bestanden: 'Bitte «Bestanden» oder «Nicht bestanden» wählen.' };
	return { ok: gueltig, fehler, werte };
}

// Prüft Name, ECTS und Note; bei nachgetragenen Modulen sind alle drei Pflicht.
// `endung` ist die Zeile beim Nachtragen: '-2' ergibt die Feldnamen 'name-2', 'ects-2', 'note-2'.
function pruefeNotenFelder(fehler, modul, endung = '') {
	pflichttext(fehler, `name${endung}`, modul.name, 'einen Namen', 100);

	const ects = alsEcts(modul.ects);
	if (ects === null) fehler[`ects${endung}`] = ECTS_FEHLER;
	else modul.ects = ects;

	const note = alsNote(modul.note);
	if (note === null) fehler[`note${endung}`] = NOTE_FEHLER;
	else modul.note = note;
}

// Ein nachgetragenes Modul bearbeiten
export function pruefeNotenModul(daten) {
	const fehler = {};
	const werte = {
		name: text(daten.name),
		ects: text(daten.ects),
		note: text(daten.note),
		semester: text(daten.semester).toUpperCase()
	};
	pruefeNotenFelder(fehler, werte);
	if (!SEMESTER_FORM.test(werte.semester)) fehler.semester = SEMESTER_FEHLER;
	return { ok: Object.keys(fehler).length === 0, fehler, werte };
}

// Frühere Module nachtragen: Die Felder heissen name-0, ects-0, note-0, name-1 … Ganz leere Zeilen
// werden ignoriert; die Fehler zählen nach der Position in der bereinigten Liste, so zeigt das
// Formular sie wieder an. Alles oder nichts: Bei einem Fehler wird keine Zeile gespeichert.
export function pruefeNachtrag(daten) {
	const fehler = {};
	const zeilen = [];
	// Ein Index mehr als erlaubt, damit zu viele Zeilen auffallen statt still zu verschwinden
	for (let i = 0; i <= MAX_NACHTRAG; i++) {
		const zeile = {
			name: text(daten[`name-${i}`]),
			ects: text(daten[`ects-${i}`]),
			note: text(daten[`note-${i}`])
		};
		if (zeile.name || zeile.ects || zeile.note) zeilen.push(zeile);
	}

	if (zeilen.length === 0) fehler.formular = 'Bitte mindestens ein Modul eintragen.';
	if (zeilen.length > MAX_NACHTRAG) {
		fehler.formular = `Höchstens ${MAX_NACHTRAG} Module auf einmal.`;
	}

	const namen = new Set();
	zeilen.forEach((zeile, i) => {
		pruefeNotenFelder(fehler, zeile, `-${i}`);
		const name = zeile.name.toLowerCase();
		if (name && namen.has(name)) fehler[`name-${i}`] = 'Dieses Modul steht schon weiter oben.';
		namen.add(name);
	});

	const werte = {
		semester: text(daten.semester).toUpperCase(),
		assessmentBis: text(daten.assessmentBis).toUpperCase(),
		zeilen
	};
	if (!SEMESTER_FORM.test(werte.semester)) fehler.semester = SEMESTER_FEHLER;
	Object.assign(fehler, pruefeAssessmentBis(werte).fehler);

	return { ok: Object.keys(fehler).length === 0, fehler, werte };
}

// «Assessment bis und mit»: ein Semester oder leer («noch offen»)
export function pruefeAssessmentBis(daten) {
	const fehler = {};
	const werte = { assessmentBis: text(daten.assessmentBis).toUpperCase() };
	if (werte.assessmentBis !== '' && !SEMESTER_FORM.test(werte.assessmentBis)) {
		fehler.assessmentBis = SEMESTER_FEHLER;
	}
	return { ok: Object.keys(fehler).length === 0, fehler, werte };
}

// Eigene Minuscredit-Grenzen (D60): leer = Standard (null), sonst 0 bis 60 in halben Schritten
export function pruefeMinusGrenzen(daten) {
	const fehler = {};
	const werte = {};
	for (const feld of ['minusAssessment', 'minusHauptstudium']) {
		const eingabe = text(daten[feld]);
		const zahl = /^\d{1,2}([.,]\d{1,2})?$/.test(eingabe) ? Number(eingabe.replace(',', '.')) : NaN;
		if (eingabe === '') {
			werte[feld] = null;
		} else if (zahl <= 60 && Number.isInteger(zahl * 2)) {
			werte[feld] = zahl;
		} else {
			werte[feld] = eingabe;
			fehler[feld] = 'Bitte eine Zahl von 0 bis 60 eingeben (halbe Werte möglich).';
		}
	}
	return { ok: Object.keys(fehler).length === 0, fehler, werte };
}

// ---------------------------------------------------------------------------
// Lernzeit (US-34, D64)
// ---------------------------------------------------------------------------

const MAX_SESSION_MINUTEN = 24 * 60;

// Stunden und Minuten aus zwei Feldern zu Minuten (`dauer`); leer zählt als 0.
// Ergänzt `fehler`. Gilt fürs Nachtragen und für die Korrektur eines vergessenen Timers.
export function pruefeDauer(daten) {
	const fehler = {};
	const werte = { stunden: text(daten.stunden), minuten: text(daten.minuten), dauer: null };
	if (!/^\d{0,2}$/.test(werte.stunden) || Number(werte.stunden) > 24) {
		fehler.stunden = 'Bitte 0 bis 24 Stunden eingeben.';
	}
	if (!/^\d{0,2}$/.test(werte.minuten) || Number(werte.minuten) > 59) {
		fehler.minuten = 'Bitte 0 bis 59 Minuten eingeben.';
	}
	if (Object.keys(fehler).length === 0) {
		werte.dauer = Number(werte.stunden) * 60 + Number(werte.minuten);
		if (werte.dauer < 1) fehler.minuten = 'Bitte mindestens 1 Minute eingeben.';
		if (werte.dauer > MAX_SESSION_MINUTEN) fehler.stunden = 'Höchstens 24 Stunden.';
	}
	return { ok: Object.keys(fehler).length === 0, fehler, werte };
}

// modulIds: die wählbaren Module des Users; heute: Zürcher Datum (keine Sessions in der Zukunft)
export function pruefeSession(daten, { modulIds, heute }) {
	const dauer = pruefeDauer(daten);
	const fehler = { ...dauer.fehler };
	const werte = {
		...dauer.werte,
		moduleId: text(daten.moduleId),
		datum: text(daten.datum),
		notiz: text(daten.notiz)
	};
	if (!modulIds.includes(werte.moduleId)) fehler.moduleId = 'Bitte ein Modul wählen.';
	if (!istEchtesDatum(werte.datum)) {
		fehler.datum = 'Bitte ein gültiges Datum eingeben.';
	} else if (werte.datum > heute) {
		fehler.datum = 'Das Datum darf nicht in der Zukunft liegen.';
	}
	maximal(fehler, 'notiz', werte.notiz, 200);
	return { ok: Object.keys(fehler).length === 0, fehler, werte };
}

// Wochenziel in Stunden (D64): leer = kein Ziel (null), sonst 1 bis 100 in halben Schritten
export function pruefeWochenziel(daten) {
	const fehler = {};
	const eingabe = text(daten.wochenziel);
	const zahl = /^\d{1,3}([.,]\d)?$/.test(eingabe) ? Number(eingabe.replace(',', '.')) : NaN;
	const werte = { wochenziel: null };
	if (eingabe !== '') {
		if (zahl >= 1 && zahl <= 100 && Number.isInteger(zahl * 2)) {
			werte.wochenziel = zahl;
		} else {
			werte.wochenziel = eingabe;
			fehler.wochenziel = 'Bitte eine Zahl von 1 bis 100 eingeben (halbe Stunden möglich).';
		}
	}
	return { ok: Object.keys(fehler).length === 0, fehler, werte };
}
