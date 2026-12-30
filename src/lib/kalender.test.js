import { describe, it, expect } from 'vitest';
import {
	monatsraster,
	teileTag,
	gruppenText,
	baueKalender,
	formatiereKalendertag
} from './kalender.js';
import { waehleMonat, verschiebeMonat } from './datum.js';

const zeile = (_id, datum, extra = {}) => ({
	_id,
	datum,
	typ: 'abgabe',
	status: 'offen',
	zustand: 'offen',
	...extra
});
const uebung = (_id, datum, extra = {}) => zeile(_id, datum, { typ: 'uebung', ...extra });

describe('waehleMonat / verschiebeMonat', () => {
	it('nimmt nur echte Monate zwischen 2000 und 2099', () => {
		expect(waehleMonat('2027-01')).toBe('2027-01');
		for (const unsinn of [
			null,
			'',
			'xyz',
			'2027-13',
			'2027-1',
			'2027-01-05',
			'1999-12',
			'2100-01'
		]) {
			expect(waehleMonat(unsinn)).toBe('');
		}
	});

	it('blättert über den Jahreswechsel', () => {
		expect(verschiebeMonat('2026-12', 1)).toBe('2027-01');
		expect(verschiebeMonat('2027-01', -1)).toBe('2026-12');
	});
});

describe('monatsraster', () => {
	const tage = (monat) => monatsraster(monat).flat();

	it('beginnt am Montag und enthält Tage der Nachbarmonate', () => {
		// 1.12.2026 ist ein Dienstag
		const raster = tage('2026-12');
		expect(raster[0]).toEqual({ datum: '2026-11-30', tag: 30, imMonat: false });
		expect(raster[1]).toEqual({ datum: '2026-12-01', tag: 1, imMonat: true });
		expect(raster.at(-1).datum).toBe('2027-01-03');
	});

	it('hat keine Vorwoche, wenn der Monat am Montag beginnt', () => {
		expect(tage('2027-03')[0].datum).toBe('2027-03-01');
	});

	it('füllt die erste Woche, wenn der Monat am Sonntag beginnt', () => {
		// 1.11.2026 ist ein Sonntag
		expect(tage('2026-11')[0].datum).toBe('2026-10-26');
		expect(monatsraster('2026-11')).toHaveLength(6);
	});

	it('gibt auch einem Februar mit genau 4 Wochen 5 Zeilen', () => {
		const wochen = monatsraster('2027-02');
		expect(wochen).toHaveLength(5);
		expect(wochen[0][0].datum).toBe('2027-02-01');
		expect(wochen[4][0].datum).toBe('2027-03-01');
	});

	it('kennt das Schaltjahr', () => {
		expect(tage('2028-02').filter((t) => t.imMonat)).toHaveLength(29);
	});

	it('liefert immer ganze Wochen', () => {
		for (const woche of monatsraster('2027-05')) expect(woche).toHaveLength(7);
		expect(monatsraster('2027-05')).toHaveLength(6);
	});
});

describe('teileTag', () => {
	it('lässt bis zwei Übungen einzeln', () => {
		const { sichtbar, weitere } = teileTag([uebung('1'), uebung('2')], 3);
		expect(sichtbar.map((e) => e.art)).toEqual(['termin', 'termin']);
		expect(weitere).toEqual([]);
	});

	it('bündelt ab drei Übungen und stellt andere Termine davor', () => {
		const eintraege = [uebung('1'), uebung('2'), uebung('3'), zeile('p', '', { typ: 'pruefung' })];
		const { sichtbar } = teileTag(eintraege, 3);
		expect(sichtbar.map((e) => e.art)).toEqual(['termin', 'uebungen']);
		expect(sichtbar[0].abgabe._id).toBe('p');
		expect(sichtbar[1].abgaben).toHaveLength(3);
	});

	it('stellt auch einzelne Übungen hinter andere Termine', () => {
		const { sichtbar } = teileTag([uebung('u'), zeile('a', '')], 3);
		expect(sichtbar.map((e) => e.abgabe._id)).toEqual(['a', 'u']);
	});

	it('zeigt höchstens drei Zeilen und zählt die versteckten Termine', () => {
		const eintraege = [
			zeile('a', ''),
			zeile('b', ''),
			zeile('c', ''),
			uebung('1'),
			uebung('2'),
			uebung('3')
		];
		const tag = teileTag(eintraege, 3);
		expect(tag.sichtbar.map((e) => e.abgabe._id)).toEqual(['a', 'b', 'c']);
		expect(tag.weitere.map((e) => e.art)).toEqual(['uebungen']);
		expect(tag.anzahlWeitere).toBe(3);
	});
});

describe('gruppenText', () => {
	it('zählt erledigte und überfällige', () => {
		const liste = [
			uebung('1', '', { status: 'erledigt', zustand: 'erledigt' }),
			uebung('2', '', { zustand: 'ueberfaellig' }),
			uebung('3')
		];
		// «überfällig» kommt getrennt, weil es in der Ansicht hervorgehoben wird
		expect(gruppenText(liste)).toEqual({
			text: '3 Übungen · 1 erledigt',
			ueberfaellig: '1 überfällig'
		});
		expect(gruppenText([uebung('1'), uebung('2'), uebung('3')])).toEqual({
			text: '3 Übungen',
			ueberfaellig: ''
		});
	});
});

describe('formatiereKalendertag', () => {
	it('schreibt Wochentag und Monat aus', () => {
		expect(formatiereKalendertag('2027-01-05')).toBe('Di, 5. Januar');
	});
});

describe('baueKalender', () => {
	const zeilen = [
		zeile('alt', '2026-11-30'),
		zeile('erster', '2026-12-01'),
		zeile('letzter', '2026-12-31'),
		zeile('naechstes', '2027-01-03'),
		zeile('monat', '2026-12'),
		zeile('andererMonat', '2027-01'),
		zeile('ohne', '')
	];
	const kalender = baueKalender(zeilen, '2026-12', '2026-12-24');
	const amTag = (datum) =>
		kalender.wochen
			.flat()
			.find((t) => t.datum === datum)
			.sichtbar.map((e) => e.abgabe._id);

	it('setzt jeden Termin an seinen Tag, auch am Rand', () => {
		expect(amTag('2026-11-30')).toEqual(['alt']);
		expect(amTag('2026-12-01')).toEqual(['erster']);
		expect(amTag('2026-12-31')).toEqual(['letzter']);
		expect(amTag('2027-01-03')).toEqual(['naechstes']);
	});

	it('zeigt «Nur Monat» nur im eigenen Monat und «Termin offen» immer', () => {
		expect(kalender.nurMonat.sichtbar.map((e) => e.abgabe._id)).toEqual(['monat']);
		expect(kalender.offen.map((e) => e._id)).toEqual(['ohne']);
	});

	it('zählt nur die Termine dieses Monats', () => {
		expect(kalender.anzahl).toBe(3);
		expect(kalender.titel).toBe('Dezember 2026');
		expect(kalender.monatsName).toBe('Dezember');
	});

	it('markiert heute und zählt die Termine pro Tag', () => {
		const tage = kalender.wochen.flat();
		expect(tage.filter((t) => t.heute).map((t) => t.datum)).toEqual(['2026-12-24']);
		expect(tage.find((t) => t.datum === '2026-12-01').anzahl).toBe(1);
		expect(tage.find((t) => t.datum === '2026-12-02').anzahl).toBe(0);
	});
});

describe('ganze Woche (D67)', () => {
	// Montag 30.11. bis Freitag 4.12.2026: über die Monatsgrenze
	const woche = () => zeile('p', '2026-12-04', { typ: 'praesenz', ganzeWoche: true });
	const tageMit = (kalender) =>
		kalender.wochen
			.flat()
			.filter((tag) => tag.anzahl > 0)
			.map((tag) => tag.datum);
	const ids = (kalender) =>
		kalender.wochen
			.flat()
			.flatMap((tag) => tag.sichtbar)
			.map(({ abgabe }) => `${abgabe._id}${abgabe.idZusatz ?? ''}`);

	it.each(['2026-11', '2026-12'])('%s: Montag bis Freitag, zählt einmal', (monat) => {
		const kalender = baueKalender([woche()], monat, '2026-11-01');
		expect(tageMit(kalender)).toEqual([
			'2026-11-30',
			'2026-12-01',
			'2026-12-02',
			'2026-12-03',
			'2026-12-04'
		]);
		expect(kalender.anzahl).toBe(1);
	});

	it('gibt jedem Tag eigene IDs, die ohne Zusatz steht am ersten Tag im Monat', () => {
		const alle = ids(baueKalender([woche()], '2026-12', '2026-11-01'));
		expect(new Set(alle).size).toBe(5);
		expect(alle.indexOf('p')).toBe(1);
	});

	it('ohne das Feld steht der Termin wie bisher an einem Tag', () => {
		const alt = zeile('p', '2026-12-04', { typ: 'praesenz' });
		expect(tageMit(baueKalender([alt], '2026-12', '2026-11-01'))).toEqual(['2026-12-04']);
		expect(baueKalender([alt], '2026-11', '2026-11-01').anzahl).toBe(0);
	});
});
