import { describe, it, expect } from 'vitest';
import {
	wochenbereich,
	kennzahlen,
	kommendeAbgaben,
	naechsteAbgaben,
	ueberfaelligeAbgaben,
	wochenText,
	wochenHinweis,
	relativerTag,
	abgabenProModul,
	modulZeile,
	modulKennzahlen,
	rueckstandText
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
		naechsteAbgaben(liste, JETZT);
		expect(liste.map((a) => a._id)).toEqual(['b', 'a']);
	});
});

describe('naechsteAbgaben', () => {
	it('nur kommende (offen/in Arbeit, Frist nicht vorbei), nach Datum und Zeit', () => {
		const liste = [
			abgabe('spaet', '2026-12-10'),
			abgabe('erledigt', '2026-12-02', 'erledigt'),
			abgabe('frueh', '2026-12-02', 'offen', 'm1', '08:00'),
			abgabe('mittag', '2026-12-02', 'in-arbeit', 'm1', '12:00'),
			abgabe('alt', '2026-11-28')
		];
		expect(naechsteAbgaben(liste, JETZT).map((a) => a._id)).toEqual(['frueh', 'mittag', 'spaet']);
	});

	it('heute später zählt, heute schon vorbei nicht (JETZT = 14:00)', () => {
		const liste = [
			abgabe('vorbei', '2026-12-01', 'offen', 'm1', '08:00'),
			abgabe('spaeter', '2026-12-01', 'offen', 'm1', '18:00')
		];
		expect(naechsteAbgaben(liste, JETZT).map((a) => a._id)).toEqual(['spaeter']);
	});
});

describe('ueberfaelligeAbgaben', () => {
	const liste = [
		abgabe('b', '2026-11-30', 'in-arbeit'),
		abgabe('a', '2026-11-28'),
		abgabe('erledigt', '2026-11-20', 'erledigt'),
		abgabe('kommt', '2026-12-05'),
		abgabe('heute-vorbei', '2026-12-01', 'offen', 'm1', '08:00'),
		abgabe('heute-spaeter', '2026-12-01', 'offen', 'm1', '18:00')
	];

	it('nur überfällige, älteste zuerst, ohne erledigte und kommende', () => {
		expect(ueberfaelligeAbgaben(liste, JETZT).map((a) => a._id)).toEqual([
			'a',
			'b',
			'heute-vorbei'
		]);
	});

	it('verändert die Eingabeliste nicht', () => {
		const vorher = liste.map((a) => a._id);
		ueberfaelligeAbgaben(liste, JETZT);
		expect(liste.map((a) => a._id)).toEqual(vorher);
	});

	it('ohne überfällige eine leere Liste', () => {
		expect(ueberfaelligeAbgaben([abgabe('x', '2026-12-05')], JETZT)).toEqual([]);
	});
});

describe('wochenText', () => {
	it('Woche im selben Monat: Monat nur am Ende', () => {
		expect(wochenText(new Date('2026-12-09T12:00:00Z'))).toBe('Mo 07.–So 13.12.');
	});

	it('über den Monatswechsel', () => {
		expect(wochenText(JETZT)).toBe('Mo 30.11.–So 06.12.');
	});

	it('über den Jahreswechsel', () => {
		expect(wochenText(new Date('2026-12-30T12:00:00Z'))).toBe('Mo 28.12.–So 03.01.');
	});
});

describe('wochenHinweis', () => {
	it('ab 3 Terminen rot, ohne Text (D60)', () => {
		expect(wochenHinweis(3, '2026-12-05', JETZT)).toEqual({ text: '', warnung: true });
	});

	it('bei 0 mit kommender Abgabe die nächste Frist, ohne Warnung', () => {
		expect(wochenHinweis(0, '2026-12-15', JETZT)).toEqual({
			text: 'nächste: in 14 Tagen',
			warnung: false
		});
		expect(wochenHinweis(0, '2026-12-02', JETZT).text).toBe('nächste: morgen');
	});

	it('bei 0 ohne kommende Abgabe und bei 1–2 kein Hinweis', () => {
		expect(wochenHinweis(0, null, JETZT)).toEqual({ text: '', warnung: false });
		expect(wochenHinweis(2, '2026-12-05', JETZT)).toEqual({ text: '', warnung: false });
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
			verpasst: 0,
			ueberfaellig: 1,
			erledigt: 0,
			gesamt: 2,
			naechste: '2026-12-05'
		});
		expect(zaehler.pt).toEqual({
			offen: 2,
			verpasst: 0,
			ueberfaellig: 0,
			erledigt: 1,
			gesamt: 3,
			naechste: '2026-12-03'
		});
		expect(zaehler.re).toEqual({
			offen: 0,
			verpasst: 0,
			ueberfaellig: 0,
			erledigt: 1,
			gesamt: 1,
			naechste: null
		});
	});

	it('baut die Zeilen wie im Mockup', () => {
		expect(modulZeile(zaehler.ma)).toEqual({
			text: '1 überfällig · 1 offen',
			art: 'warnung',
			anteil: 0
		});
		expect(modulZeile(zaehler.pt)).toEqual({
			text: '2 offen · nächste 03.12.',
			art: 'offen',
			anteil: 1 / 3
		});
		expect(modulZeile(zaehler.re)).toEqual({ text: 'alles erledigt', art: 'erledigt', anteil: 1 });
		expect(modulZeile(undefined)).toEqual({ text: 'noch keine Termine', art: 'leer', anteil: 0 });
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

describe('Termin offen', () => {
	const offen = abgabe('o', '', 'offen', 'm1', '');

	it('ist weder überfällig noch kommend oder «diese Woche», zählt aber zu gesamt', () => {
		const zahlen = kennzahlen([offen], JETZT);
		expect(zahlen).toMatchObject({ ueberfaellig: 0, dieseWoche: 0, gesamt: 1 });
		expect(naechsteAbgaben([offen], JETZT)).toEqual([]);
		expect(ueberfaelligeAbgaben([offen], JETZT)).toEqual([]);
	});

	it('zählt im Modul zu «offen»', () => {
		expect(modulKennzahlen([offen], JETZT)).toMatchObject({ offen: 1, ueberfaellig: 0 });
	});

	it('setzt «nächste» nie auf einen leeren Text', () => {
		const zaehler = abgabenProModul([offen], JETZT).m1;
		expect(zaehler).toMatchObject({ offen: 1, naechste: null });
		expect(modulZeile(zaehler).text).toBe('1 offen');
	});

	it('nimmt als «nächste» das Datum, auch wenn daneben ein offener Termin steht', () => {
		const zaehler = abgabenProModul([offen, abgabe('d', '2026-12-05')], JETZT).m1;
		expect(zaehler.naechste).toBe('2026-12-05');
	});
});

describe('Nur Monat (D49)', () => {
	const JETZT = new Date('2026-12-23T11:00:00Z');
	const monat = { datum: '2026-12', zeit: '', status: 'offen', moduleId: 'm1' };

	it('zählt nicht zu «Diese Woche», steht aber unter den nächsten', () => {
		expect(kennzahlen([monat], JETZT).dieseWoche).toBe(0);
		expect(naechsteAbgaben([monat], JETZT)).toHaveLength(1);
		expect(modulZeile(abgabenProModul([monat], JETZT).m1).text).toBe(
			'1 offen · nächste Dezember 2026'
		);
	});

	it.each([
		['2026-12', 'diesen Monat'],
		['2027-01', 'im Januar'],
		['2027-12', 'im Dezember 2027'],
		['2026-11', 'seit 23 Tagen']
	])('beschreibt %s als «%s»', (datum, text) => {
		expect(relativerTag(datum, JETZT)).toBe(text);
	});
});

// --- 10t: verpasste Prüfungen und Präsentationen zählen zu «Überfällig» (D66, ändert D52) ---

describe('Prüfung von gestern', () => {
	const pruefung = { ...abgabe('p', '2026-11-30'), typ: 'pruefung' };

	it('steht unter den Überfälligen, nicht unter den kommenden', () => {
		const k = kennzahlen([pruefung], JETZT);
		expect(k).toMatchObject({ ueberfaellig: 1, dieseWoche: 0 });
		expect(k.ersteUeberfaellige._id).toBe('p');
		expect(ueberfaelligeAbgaben([pruefung], JETZT)).toHaveLength(1);
		expect(naechsteAbgaben([pruefung], JETZT)).toEqual([]);
	});

	it('steht auf der Modulkarte als «verpasst» und ist nie die «nächste»', () => {
		const stand = abgabenProModul([pruefung], JETZT).m1;
		expect(stand).toMatchObject({ offen: 1, ueberfaellig: 0, verpasst: 1, naechste: null });
		expect(modulZeile(stand)).toMatchObject({ text: '1 verpasst', art: 'warnung' });
	});

	it('zählt im Modul-Space zu «Überfällig»', () => {
		expect(modulKennzahlen([pruefung], JETZT)).toMatchObject({ offen: 0, ueberfaellig: 1 });
	});

	it('ist nach «Erledigt» weg', () => {
		expect(ueberfaelligeAbgaben([{ ...pruefung, status: 'erledigt' }], JETZT)).toEqual([]);
	});

	it('heisst «verpasst», eine Aufgabe nennt die Tage', () => {
		expect(rueckstandText(pruefung, JETZT)).toBe('verpasst');
		expect(rueckstandText(abgabe('a', '2026-11-29'), JETZT)).toBe('seit 2 Tagen');
	});

	it('eine vergangene Präsenzpflicht zählt nicht', () => {
		const praesenz = { ...pruefung, typ: 'praesenz' };
		expect(ueberfaelligeAbgaben([praesenz], JETZT)).toEqual([]);
		expect(modulKennzahlen([praesenz], JETZT)).toMatchObject({ offen: 1, ueberfaellig: 0 });
	});
});

describe('modulZeile mit Überfälligen (H10)', () => {
	it('nennt daneben die übrigen offenen, ohne die überfälligen doppelt zu zählen', () => {
		const zaehler = { offen: 4, ueberfaellig: 1, verpasst: 0, erledigt: 0, gesamt: 4 };
		expect(modulZeile(zaehler).text).toBe('1 überfällig · 3 offen');
	});

	it('nennt Überfälliges und Verpasstes nebeneinander', () => {
		const zaehler = { offen: 4, ueberfaellig: 1, verpasst: 1, erledigt: 0, gesamt: 4 };
		expect(modulZeile(zaehler).text).toBe('1 überfällig · 1 verpasst · 2 offen');
	});
});

describe('naechsteAbgaben: 14 Tage (10r)', () => {
	// JETZT = 1.12.2026: heute zählt mit, der letzte Tag ist der 14.12.
	const liste = [
		abgabe('heute', '2026-12-01'),
		abgabe('letzter', '2026-12-14'),
		abgabe('zu-spaet', '2026-12-15'),
		abgabe('monat', '2026-12', 'offen', 'm1', '')
	];

	it('zeigt alle Termine bis und mit dem 14. Tag', () => {
		expect(naechsteAbgaben(liste, JETZT).map((a) => a._id)).toEqual(['heute', 'letzter']);
	});

	it('«Nur Monat» zählt, sobald das Monatsende in den 14 Tagen liegt', () => {
		const spaet = new Date('2026-12-20T13:00:00Z');
		expect(naechsteAbgaben(liste, spaet).map((a) => a._id)).toEqual(['monat']);
	});

	it('kommendeAbgaben kennt auch spätere (für «nächste: in … Tagen»)', () => {
		expect(kommendeAbgaben(liste, JETZT)).toHaveLength(4);
	});
});

describe('naechsteAbgaben: nichts in den 14 Tagen (D68)', () => {
	const ids = (liste) => naechsteAbgaben(liste, JETZT).map((a) => a._id);
	// Alle ausserhalb der 14 Tage, absichtlich unsortiert
	const spaeter = [6, 2, 7, 1, 5, 3, 4].map((n) => abgabe(`s${n}`, `2027-0${n}-10`));

	it('bleibt leer ohne kommende Termine; Überfälliges und «ohne Datum» zählen nicht', () => {
		expect(ids([])).toEqual([]);
		const keine = [abgabe('alt', '2026-11-01'), abgabe('offen', '', 'offen', 'm1', '')];
		expect(ids(keine)).toEqual([]);
	});

	it('zeigt einen einzelnen späteren Termin', () => {
		expect(ids([abgabe('s1', '2027-01-10')])).toEqual(['s1']);
	});

	it('zeigt höchstens die nächsten fünf, der früheste zuerst', () => {
		expect(ids(spaeter)).toEqual(['s1', 's2', 's3', 's4', 's5']);
	});

	it('bleibt bei den 14 Tagen, sobald dort einer liegt', () => {
		expect(ids([...spaeter, abgabe('bald', '2026-12-14')])).toEqual(['bald']);
	});
});
