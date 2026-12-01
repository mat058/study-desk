import { describe, it, expect } from 'vitest';
import {
	wochenbereich,
	kennzahlen,
	naechsteAbgaben,
	relativerTag,
	abgabenProModul,
	modulZeile,
	modulKennzahlen
} from './dashboard.js';

// Dienstag, 1.12.2026, 14:00 in Zürich (13:00 UTC)
const JETZT = new Date('2026-12-01T13:00:00Z');

function abgabe(id, datum, status = 'offen', moduleId = 'm1', zeit = '23:59') {
	return { _id: id, moduleId, titel: `Abgabe ${id}`, datum, zeit, status };
}

describe('wochenbereich', () => {
	it('Montag bis Sonntag der Woche (Dienstag 1.12.2026)', () => {
		expect(wochenbereich(JETZT)).toEqual({ montag: '2026-11-30', sonntag: '2026-12-06' });
	});

	it('am Sonntag gehört der Tag noch zur selben Woche', () => {
		expect(wochenbereich(new Date('2026-12-06T12:00:00Z'))).toEqual({
			montag: '2026-11-30',
			sonntag: '2026-12-06'
		});
	});

	it('Sonntag 23:30 UTC ist in Zürich schon Montag: neue Woche', () => {
		expect(wochenbereich(new Date('2026-12-06T23:30:00Z'))).toEqual({
			montag: '2026-12-07',
			sonntag: '2026-12-13'
		});
	});

	it('über den Jahreswechsel', () => {
		expect(wochenbereich(new Date('2027-01-01T12:00:00Z'))).toEqual({
			montag: '2026-12-28',
			sonntag: '2027-01-03'
		});
	});
});

describe('kennzahlen', () => {
	const abgaben = [
		abgabe('a', '2026-11-29'), // überfällig, älteste
		abgabe('b', '2026-11-30', 'in-arbeit'), // überfällig
		abgabe('c', '2026-12-01'), // heute
		abgabe('d', '2026-12-03'), // diese Woche
		abgabe('e', '2026-12-06'), // Sonntag, diese Woche
		abgabe('f', '2026-12-07'), // nächste Woche
		abgabe('g', '2026-12-02', 'erledigt') // erledigt zählt nicht als offen
	];

	it('zählt überfällig, diese Woche und Fortschritt', () => {
		const k = kennzahlen(abgaben, JETZT);
		expect(k.ueberfaellig).toBe(2);
		expect(k.ersteUeberfaellige._id).toBe('a');
		expect(k.dieseWoche).toBe(3);
		expect(k.erledigt).toBe(1);
		expect(k.gesamt).toBe(7);
	});

	it('Fortschritt nur über die mitgegebenen Semester-Abgaben', () => {
		const k = kennzahlen(abgaben, JETZT, [abgaben[0], abgaben[6]]);
		expect(k.erledigt).toBe(1);
		expect(k.gesamt).toBe(2);
	});

	it('ohne Abgaben überall 0', () => {
		expect(kennzahlen([], JETZT)).toEqual({
			ueberfaellig: 0,
			ersteUeberfaellige: null,
			dieseWoche: 0,
			erledigt: 0,
			gesamt: 0
		});
	});
});

describe('Sommerzeit und Eingabe', () => {
	it('Woche im Sommer (UTC+2): Sonntag 22:30 UTC ist in Zürich schon Montag', () => {
		expect(wochenbereich(new Date('2026-06-14T22:30:00Z'))).toEqual({
			montag: '2026-06-15',
			sonntag: '2026-06-21'
		});
	});

	it('kennzahlen zählt eine heute schon abgelaufene Abgabe als überfällig, nicht als diese Woche', () => {
		const k = kennzahlen([abgabe('x', '2026-12-01', 'offen', 'm1', '08:00')], JETZT);
		expect(k.ueberfaellig).toBe(1);
		expect(k.dieseWoche).toBe(0);
	});

	it('naechsteAbgaben verändert die Eingabeliste nicht', () => {
		const liste = [abgabe('b', '2026-12-05'), abgabe('a', '2026-12-02')];
		naechsteAbgaben(liste);
		expect(liste.map((a) => a._id)).toEqual(['b', 'a']);
	});
});

describe('naechsteAbgaben', () => {
	it('nur offene/in Arbeit, nach Datum und Zeit, höchstens n', () => {
		const liste = [
			abgabe('spaet', '2026-12-10'),
			abgabe('erledigt', '2026-12-02', 'erledigt'),
			abgabe('frueh', '2026-12-02', 'offen', 'm1', '08:00'),
			abgabe('mittag', '2026-12-02', 'in-arbeit', 'm1', '12:00'),
			abgabe('alt', '2026-11-28')
		];
		expect(naechsteAbgaben(liste, 3).map((a) => a._id)).toEqual(['alt', 'frueh', 'mittag']);
	});
});

describe('relativerTag', () => {
	it('heute, morgen, in n Tagen, seit n Tagen', () => {
		expect(relativerTag('2026-12-01', JETZT)).toBe('heute');
		expect(relativerTag('2026-12-02', JETZT)).toBe('morgen');
		expect(relativerTag('2026-12-03', JETZT)).toBe('in 2 Tagen');
		expect(relativerTag('2026-11-30', JETZT)).toBe('seit 1 Tag');
		expect(relativerTag('2026-11-27', JETZT)).toBe('seit 4 Tagen');
	});

	it('heute fällig und schon vorbei heisst «heute überfällig», nicht nur rot (Review AP 7)', () => {
		expect(relativerTag('2026-12-01', JETZT, true)).toBe('heute überfällig');
	});
});

describe('abgabenProModul / modulZeile', () => {
	const liste = [
		abgabe('1', '2026-11-30', 'offen', 'ma'), // überfällig
		abgabe('2', '2026-12-05', 'offen', 'ma'),
		abgabe('3', '2026-12-03', 'in-arbeit', 'pt'),
		abgabe('4', '2026-12-10', 'offen', 'pt'),
		abgabe('5', '2026-11-20', 'erledigt', 'pt'),
		abgabe('6', '2026-11-20', 'erledigt', 're')
	];
	const zaehler = abgabenProModul(liste, JETZT);

	it('zählt pro Modul und merkt sich die nächste Frist', () => {
		expect(zaehler.ma).toEqual({
			offen: 2,
			ueberfaellig: 1,
			erledigt: 0,
			gesamt: 2,
			naechste: '2026-12-05'
		});
		expect(zaehler.pt).toEqual({
			offen: 2,
			ueberfaellig: 0,
			erledigt: 1,
			gesamt: 3,
			naechste: '2026-12-03'
		});
		expect(zaehler.re).toEqual({
			offen: 0,
			ueberfaellig: 0,
			erledigt: 1,
			gesamt: 1,
			naechste: null
		});
	});

	it('baut die Zeilen wie im Mockup', () => {
		expect(modulZeile(zaehler.ma)).toEqual({ text: '1 überfällig', art: 'warnung', anteil: 0 });
		expect(modulZeile(zaehler.pt)).toEqual({
			text: '2 offen · nächste 03.12.',
			art: 'offen',
			anteil: 1 / 3
		});
		expect(modulZeile(zaehler.re)).toEqual({ text: 'alles erledigt', art: 'erledigt', anteil: 1 });
		expect(modulZeile(undefined)).toEqual({ text: 'noch keine Abgaben', art: 'leer', anteil: 0 });
	});
});

describe('modulKennzahlen', () => {
	it('teilt in offen (inkl. heute und in Arbeit), überfällig und erledigt', () => {
		const liste = [
			abgabe('1', '2026-11-30'), // überfällig
			abgabe('2', '2026-12-01', 'offen', 'm1', '08:00'), // heute schon vorbei: überfällig
			abgabe('3', '2026-12-01'), // heute, noch offen
			abgabe('4', '2026-12-05', 'in-arbeit'),
			abgabe('5', '2026-11-20', 'erledigt')
		];
		expect(modulKennzahlen(liste, JETZT)).toEqual({
			offen: 2,
			ueberfaellig: 2,
			erledigt: 1,
			gesamt: 5
		});
	});

	it('ohne Abgaben überall 0', () => {
		expect(modulKennzahlen([], JETZT)).toEqual({
			offen: 0,
			ueberfaellig: 0,
			erledigt: 0,
			gesamt: 0
		});
	});
});
