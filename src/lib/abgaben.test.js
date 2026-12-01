import { describe, it, expect } from 'vitest';
import {
	naechsterStatus,
	deadlineZustand,
	waehleStatusFilter,
	waehleModulFilter,
	filtereAbgaben,
	zaehleEintraege,
	filterAdresse,
	labelFuer,
	abgabeGespeichert,
	abgabeGeloescht
} from './abgaben.js';
import { TYPEN } from './konstanten.js';

// Fester Zeitpunkt: 1.12.2026, 14:00 in Zürich (13:00 UTC)
const JETZT = new Date('2026-12-01T13:00:00Z');

describe('naechsterStatus', () => {
	it('geht im Kreis: offen → in Arbeit → erledigt → offen', () => {
		expect(naechsterStatus('offen')).toBe('in-arbeit');
		expect(naechsterStatus('in-arbeit')).toBe('erledigt');
		expect(naechsterStatus('erledigt')).toBe('offen');
	});

	it('beginnt bei einem unbekannten Status wieder bei «offen»', () => {
		expect(naechsterStatus('quatsch')).toBe('offen');
		expect(naechsterStatus(undefined)).toBe('offen');
	});
});

describe('deadlineZustand', () => {
	it('erledigt zählt vor dem Datum', () => {
		expect(deadlineZustand({ status: 'erledigt', datum: '2026-11-01', zeit: '23:59' }, JETZT)).toBe(
			'erledigt'
		);
	});

	it('gestern ist überfällig', () => {
		expect(deadlineZustand({ status: 'offen', datum: '2026-11-30', zeit: '23:59' }, JETZT)).toBe(
			'ueberfaellig'
		);
	});

	it('heute vor der Frist ist «heute», nach der Frist überfällig', () => {
		expect(deadlineZustand({ status: 'offen', datum: '2026-12-01', zeit: '23:59' }, JETZT)).toBe(
			'heute'
		);
		expect(
			deadlineZustand({ status: 'in-arbeit', datum: '2026-12-01', zeit: '12:00' }, JETZT)
		).toBe('ueberfaellig');
	});

	it('später ist «offen»', () => {
		expect(deadlineZustand({ status: 'offen', datum: '2026-12-02', zeit: '08:00' }, JETZT)).toBe(
			'offen'
		);
	});

	it('rechnet in Zürcher Zeit: 23:30 UTC am 1.12. ist in Zürich schon der 2.12.', () => {
		const spaet = new Date('2026-12-01T23:30:00Z');
		expect(deadlineZustand({ status: 'offen', datum: '2026-12-01', zeit: '23:59' }, spaet)).toBe(
			'ueberfaellig'
		);
	});
});

describe('waehleStatusFilter / waehleModulFilter', () => {
	it('lässt nur bekannte Status-Filter zu, Standard ist «aktiv»', () => {
		expect(waehleStatusFilter('alle')).toBe('alle');
		expect(waehleStatusFilter('erledigt')).toBe('erledigt');
		expect(waehleStatusFilter(null)).toBe('aktiv');
		expect(waehleStatusFilter('<script>')).toBe('aktiv');
	});

	it('nimmt nur die ID eines eigenen Moduls', () => {
		const module = [{ _id: 'a' }, { _id: 'b' }];
		expect(waehleModulFilter('b', module)).toBe('b');
		expect(waehleModulFilter('fremd', module)).toBe('alle');
		expect(waehleModulFilter(null, module)).toBe('alle');
	});
});

describe('filtereAbgaben', () => {
	const abgaben = [
		{ _id: '1', moduleId: 'a', status: 'offen' },
		{ _id: '2', moduleId: 'a', status: 'in-arbeit' },
		{ _id: '3', moduleId: 'b', status: 'erledigt' },
		{ _id: '4', moduleId: 'b', status: 'offen' }
	];
	const ids = (liste) => liste.map((abgabe) => abgabe._id);

	it('zeigt standardmässig nur Offen + In Arbeit', () => {
		expect(ids(filtereAbgaben(abgaben))).toEqual(['1', '2', '4']);
	});

	it('filtert nach «erledigt» und «alle»', () => {
		expect(ids(filtereAbgaben(abgaben, { status: 'erledigt' }))).toEqual(['3']);
		expect(ids(filtereAbgaben(abgaben, { status: 'alle' }))).toEqual(['1', '2', '3', '4']);
	});

	it('kombiniert Modul- und Status-Filter', () => {
		expect(ids(filtereAbgaben(abgaben, { status: 'alle', modulId: 'b' }))).toEqual(['3', '4']);
		expect(ids(filtereAbgaben(abgaben, { status: 'aktiv', modulId: 'b' }))).toEqual(['4']);
	});
});

describe('zaehleEintraege', () => {
	it('zeigt «x von y», wenn ein Filter etwas ausblendet', () => {
		expect(zaehleEintraege(7, 12)).toBe('7 von 12 Einträgen');
		expect(zaehleEintraege(0, 1)).toBe('0 von 1 Eintrag');
	});

	it('zeigt nur die Gesamtzahl, wenn alles sichtbar ist', () => {
		expect(zaehleEintraege(12, 12)).toBe('12 Einträge');
		expect(zaehleEintraege(1, 1)).toBe('1 Eintrag');
		expect(zaehleEintraege(0, 0)).toBe('0 Einträge');
	});
});

describe('filterAdresse', () => {
	it('lässt Standardwerte weg', () => {
		expect(filterAdresse({})).toBe('/abgaben');
		expect(filterAdresse({ status: 'aktiv', modulId: 'alle' })).toBe('/abgaben');
	});

	it('hängt geänderte Filter an', () => {
		expect(filterAdresse({ status: 'alle', modulId: 'abc' })).toBe(
			'/abgaben?status=alle&modul=abc'
		);
		expect(filterAdresse({ status: 'erledigt' })).toBe('/abgaben?status=erledigt');
	});
});

describe('Texte', () => {
	it('labelFuer findet das Label oder gibt den Wert zurück', () => {
		expect(labelFuer(TYPEN, 'pruefung')).toBe('Prüfung');
		expect(labelFuer(TYPEN, 'unbekannt')).toBe('unbekannt');
	});

	it('Toast-Texte nennen den Titel', () => {
		expect(abgabeGespeichert('Serie 7')).toBe('Abgabe «Serie 7» gespeichert.');
		expect(abgabeGeloescht('Serie 7')).toBe('Abgabe «Serie 7» gelöscht.');
	});
});
