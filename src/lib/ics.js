// Baut die .ics-Datei für das Kalender-Abo (US-27, D60) nach RFC 5545. Reine Funktionen ohne
// Datenbank und ohne Bibliothek. Aus einem Termin werden nur Typ, Titel, Ort, Datum und Uhrzeit
// gelesen: Notizen, Hinweise und Noten kommen nie in die Datei.

import { TYPEN } from '#lib/konstanten.js';
import {
	zeitFuersFeld,
	datumPlusTage,
	zuerichNachUtc,
	istEchtesDatum,
	arbeitswoche
} from '#lib/datum.js';

// Höchstlänge einer Zeile in Bytes (RFC 5545, 3.1)
const MAX_BYTES = 75;
// DTSTAMP ist Pflicht; alte Termine ohne gültiges updatedAt bekommen diesen festen Wert
const ERSATZ_STEMPEL = '20260101T000000Z';

// '2027-01-15' → '20270115'
const alsDatum = (datum) => datum.replaceAll('-', '');

// Date → '20270115T123000Z'
function alsUtcStempel(zeitpunkt) {
	return zeitpunkt.toISOString().replace(/[-:]|\.\d{3}/g, '');
}

function aenderungsStempel(updatedAt) {
	const zeitpunkt = updatedAt ? new Date(updatedAt) : null;
	return zeitpunkt && !Number.isNaN(zeitpunkt.getTime())
		? alsUtcStempel(zeitpunkt)
		: ERSATZ_STEMPEL;
}

// Text für eine Eigenschaft maskieren (RFC 5545, 3.3.11). Ein Zeilenumbruch wird zu den zwei
// Zeichen «\n» und andere Steuerzeichen fallen weg: So kann kein Titel eine neue Zeile beginnen.
function maskiere(text) {
	return String(text)
		.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
		.replace(/\\/g, '\\\\')
		.replace(/;/g, '\\;')
		.replace(/,/g, '\\,')
		.replace(/\r\n|\r|\n|\u2028|\u2029/g, '\\n');
}

// Lange Zeilen umbrechen: Fortsetzungen beginnen mit einem Leerzeichen. Gezählt wird in Bytes,
// (ein «Ü» braucht 2, «🎓» 4), geschnitten nur zwischen ganzen Zeichen (`for of` liefert ganze Zeichen, auch Emojis).
function falte(zeile) {
	const kodierer = new TextEncoder();
	const teile = [''];
	let bytes = 0;
	for (const zeichen of zeile) {
		const laenge = kodierer.encode(zeichen).length;
		if (bytes + laenge > MAX_BYTES) {
			teile.push(' ');
			bytes = 1;
		}
		teile[teile.length - 1] += zeichen;
		bytes += laenge;
	}
	return teile.join('\r\n');
}

// Ganztägig von `von` bis und mit `bis`; DTEND ist in iCalendar der erste Tag danach
function ganztaegig(von, bis) {
	return [
		`DTSTART;VALUE=DATE:${alsDatum(von)}`,
		`DTEND;VALUE=DATE:${alsDatum(datumPlusTage(bis, 1))}`
	];
}

// Beginn (und bei ganztägigen Terminen das Ende) eines Termins mit genauem Datum
function zeitZeilen({ typ, datum, zeit, ganzeWoche }) {
	// Präsenzpflicht einer ganzen Woche: ein Eintrag von Montag bis Freitag (D67)
	if (ganzeWoche) {
		const tage = arbeitswoche(datum);
		return ganztaegig(tage[0], tage[4]);
	}
	// Die automatisch gesetzte 23:59 zählt nicht als Uhrzeit (D51), sie wird ganztägig
	const uhrzeit = zeitFuersFeld(typ, zeit);
	if (uhrzeit === '') return ganztaegig(datum, datum);
	// Ohne DTEND: Die Dauer kennt StudyDesk nicht
	return [`DTSTART:${alsUtcStempel(zuerichNachUtc(datum, uhrzeit))}`];
}

function ereignis(termin, kuerzel) {
	const typ = TYPEN.find((eintrag) => eintrag.wert === termin.typ)?.label;
	const titel = typ ? `${typ}: ${termin.titel}` : termin.titel;
	return [
		'BEGIN:VEVENT',
		`UID:termin-${termin._id}@studydesk`,
		`DTSTAMP:${aenderungsStempel(termin.updatedAt)}`,
		...zeitZeilen(termin),
		`SUMMARY:${maskiere(kuerzel ? `${kuerzel} · ${titel}` : titel)}`,
		...(termin.ort ? [`LOCATION:${maskiere(termin.ort)}`] : []),
		'END:VEVENT'
	];
}

// `abgaben` und `module` wie aus db.getDeadlines / db.getModules eines Kontos. In die Datei kommen
// nur unerledigte Termine mit genauem Datum (Mockup M18); «Nur Monat» und «offen» lassen sich im
// Kalender nicht darstellen.
export function baueIcs(abgaben, module) {
	const kuerzel = new Map(module.map((modul) => [modul._id, modul.kuerzel]));
	const zeilen = [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		'PRODID:-//StudyDesk//Kalender-Abo//DE',
		'CALSCALE:GREGORIAN',
		'METHOD:PUBLISH',
		'X-WR-CALNAME:StudyDesk',
		...abgaben
			// istEchtesDatum lässt «Nur Monat», offene und schon gespeicherte unmögliche Jahre weg
			.filter((abgabe) => abgabe.status !== 'erledigt' && istEchtesDatum(abgabe.datum))
			.flatMap((abgabe) => ereignis(abgabe, kuerzel.get(abgabe.moduleId))),
		'END:VCALENDAR'
	];
	return zeilen.map(falte).join('\r\n') + '\r\n';
}
