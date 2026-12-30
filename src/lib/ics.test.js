import { describe, it, expect } from 'vitest';
import { baueIcs } from './ics.js';

const MODULE = [{ _id: 'm1', kuerzel: 'PT' }];

function termin(mehr = {}) {
	return {
		_id: 't1',
		moduleId: 'm1',
		titel: 'Zwischenprüfung',
		typ: 'pruefung',
		datum: '2027-01-15',
		zeit: '13:30',
		status: 'offen',
		ort: '',
		updatedAt: new Date('2026-12-29T10:11:12.345Z'),
		...mehr
	};
}

// Faltungen auflösen: So liest ein Kalender die Datei
const entfaltet = (ics) => ics.replaceAll('\r\n ', '');
const zeilen = (ics) => entfaltet(ics).split('\r\n');
const bytes = (text) => new TextEncoder().encode(text).length;

describe('baueIcs', () => {
	it('baut einen Kalender mit Titel, Zeit in UTC, UID und DTSTAMP', () => {
		const inhalt = zeilen(baueIcs([termin({ ort: 'SM O1.01' })], MODULE));
		expect(inhalt[0]).toBe('BEGIN:VCALENDAR');
		expect(inhalt).toEqual(
			expect.arrayContaining([
				'VERSION:2.0',
				'X-WR-CALNAME:StudyDesk',
				'BEGIN:VEVENT',
				'UID:termin-t1@studydesk',
				'DTSTAMP:20261229T101112Z',
				'DTSTART:20270115T123000Z',
				'SUMMARY:PT · Prüfung: Zwischenprüfung',
				'LOCATION:SM O1.01',
				'END:VEVENT'
			])
		);
		expect(inhalt.at(-2)).toBe('END:VCALENDAR');
		expect(inhalt.at(-1)).toBe('');
	});

	it('hat mit Uhrzeit kein Ende und ohne Ort keine LOCATION', () => {
		const inhalt = baueIcs([termin()], MODULE);
		expect(inhalt).not.toContain('DTEND');
		expect(inhalt).not.toContain('LOCATION');
	});

	it('ohne Uhrzeit ganztägig, auch über den Jahreswechsel', () => {
		const inhalt = zeilen(baueIcs([termin({ datum: '2026-12-31', zeit: '' })], MODULE));
		expect(inhalt).toContain('DTSTART;VALUE=DATE:20261231');
		expect(inhalt).toContain('DTEND;VALUE=DATE:20270101');
	});

	it('die automatisch gesetzte 23:59 ist ganztägig, bei Prüfungen aber nicht', () => {
		const abgabe = baueIcs([termin({ typ: 'abgabe', zeit: '23:59' })], MODULE);
		expect(abgabe).toContain('DTSTART;VALUE=DATE:20270115');
		const pruefung = baueIcs([termin({ zeit: '23:59' })], MODULE);
		expect(pruefung).toContain('DTSTART:20270115T225900Z');
	});

	it('lässt Erledigtes, «Nur Monat» und offene Termine weg', () => {
		const inhalt = baueIcs(
			[
				termin({ _id: 'a', status: 'erledigt' }),
				termin({ _id: 'b', datum: '2027-01' }),
				termin({ _id: 'c', datum: '' }),
				termin({ _id: 'd', status: 'in-arbeit', typ: 'abgabe' })
			],
			MODULE
		);
		expect(inhalt.match(/BEGIN:VEVENT/g)).toHaveLength(1);
		expect(inhalt).toContain('UID:termin-d@studydesk');
	});

	it('ein schon gespeicherter Termin mit unmöglichem Jahr legt den Kalender nicht lahm', () => {
		const inhalt = baueIcs(
			[
				termin({ _id: 'a', datum: '0999-01-01', zeit: '10:00' }),
				termin({ _id: 'b', datum: '9999-12-31', zeit: '' }),
				termin({ _id: 'c' })
			],
			MODULE
		);
		expect(inhalt.match(/BEGIN:VEVENT/g)).toHaveLength(1);
		expect(inhalt).toContain('UID:termin-c@studydesk');
	});

	it('gibt nie Notizen, Hinweise oder Noten aus', () => {
		const geheim = { notiz: 'GEHEIM1', hinweis: 'GEHEIM2', note: 5.25, gewichtung: 40 };
		const inhalt = baueIcs([termin(geheim)], MODULE);
		expect(inhalt).not.toMatch(/GEHEIM|5\.25/);
	});

	it('ohne Termine bleibt ein gültiger leerer Kalender', () => {
		const inhalt = zeilen(baueIcs([], []));
		expect(inhalt[0]).toBe('BEGIN:VCALENDAR');
		expect(inhalt).not.toContain('BEGIN:VEVENT');
		expect(inhalt).toContain('END:VCALENDAR');
	});

	it('kommt ohne passendes Modul aus', () => {
		const inhalt = baueIcs([termin({ moduleId: 'weg' })], MODULE);
		expect(inhalt).toContain('SUMMARY:Prüfung: Zwischenprüfung');
	});

	it('nimmt bei fehlendem oder kaputtem updatedAt einen festen DTSTAMP', () => {
		for (const updatedAt of [undefined, null, '', new Date('quatsch')]) {
			const inhalt = zeilen(baueIcs([termin({ updatedAt })], MODULE));
			expect(inhalt).toContain('DTSTAMP:20260101T000000Z');
		}
	});

	it('maskiert Sonderzeichen', () => {
		const inhalt = zeilen(baueIcs([termin({ titel: 'A;B,C\\D', ort: 'x\ny' })], MODULE));
		expect(inhalt).toContain('SUMMARY:PT · Prüfung: A\\;B\\,C\\\\D');
		expect(inhalt).toContain('LOCATION:x\\ny');
	});

	it('ein Titel schleust nie neue Kalenderzeilen ein', () => {
		const titel = 'x\r\nBEGIN:VEVENT\rSUMMARY:fremd\nEND:VCALENDAR\u0000\u2028';
		const inhalt = baueIcs([termin({ titel, ort: titel })], MODULE);
		expect(zeilen(inhalt).filter((zeile) => zeile === 'BEGIN:VEVENT')).toHaveLength(1);
		expect(zeilen(inhalt).filter((zeile) => zeile === 'END:VCALENDAR')).toHaveLength(1);
		// Ausser den Zeilenenden CRLF gibt es keine Steuerzeichen
		expect(inhalt.replaceAll('\r\n', '')).not.toMatch(/[\u0000-\u001f\u007f\u2028\u2029]/);
	});

	it('bricht nach höchstens 75 Bytes um, ohne Zeichen zu zerschneiden', () => {
		const titel = 'Ü'.repeat(60) + '🎓'.repeat(40) + 'a'.repeat(80);
		const inhalt = baueIcs([termin({ titel })], MODULE);
		for (const zeile of inhalt.split('\r\n')) {
			expect(bytes(zeile)).toBeLessThanOrEqual(75);
			expect(zeile.isWellFormed()).toBe(true);
		}
		expect(entfaltet(inhalt)).toContain(titel);
	});
});

describe('Präsenzpflicht einer ganzen Woche (D67)', () => {
	const woche = termin({ typ: 'praesenz', datum: '2026-11-06', zeit: '23:59', ganzeWoche: true });

	it('ist ein ganztägiger Eintrag von Montag bis Freitag', () => {
		const inhalt = zeilen(baueIcs([woche], MODULE));
		expect(inhalt.filter((z) => z === 'BEGIN:VEVENT')).toHaveLength(1);
		expect(inhalt).toContain('DTSTART;VALUE=DATE:20261102');
		expect(inhalt).toContain('DTEND;VALUE=DATE:20261107');
	});

	it('ohne das Feld nur der gespeicherte Tag', () => {
		const inhalt = zeilen(baueIcs([{ ...woche, ganzeWoche: undefined }], MODULE));
		expect(inhalt).toContain('DTSTART;VALUE=DATE:20261106');
		expect(inhalt).toContain('DTEND;VALUE=DATE:20261107');
	});
});
