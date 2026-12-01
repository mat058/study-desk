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
	abgabeGeloescht,
	bereiteZeileAuf,
	modulOptionen,
	statusMeldung,
	ruecksprungZiel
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

describe('bereiteZeileAuf', () => {
	const modulNachId = new Map([
		['m1', { _id: 'm1', kuerzel: 'MA', farbe: '#10b981', name: 'Mathematik', userId: 'u1' }]
	]);
	const abgabe = {
		_id: 'a1',
		userId: 'u1',
		moduleId: 'm1',
		titel: 'Übung 4',
		typ: 'uebung',
		datum: '2026-11-30',
		zeit: '23:59',
		prioritaet: 'hoch',
		status: 'offen',
		notiz: 'Aufgaben 1–3'
	};

	it('liefert Labels, kurzes Datum, Zustand und Modul, aber keine userId', () => {
		const zeile = bereiteZeileAuf(abgabe, modulNachId, JETZT);
		expect(zeile).toMatchObject({
			_id: 'a1',
			titel: 'Übung 4',
			notiz: 'Aufgaben 1–3',
			datumKurz: '30.11.26',
			typLabel: 'Übung',
			prioLabel: 'Hoch',
			statusLabel: 'Offen',
			naechsterLabel: 'In Arbeit',
			zustand: 'ueberfaellig',
			modul: { _id: 'm1', kuerzel: 'MA', farbe: '#10b981', name: 'Mathematik' }
		});
		expect(zeile.userId).toBeUndefined();
		expect(zeile.modul.userId).toBeUndefined();
	});

	it('zeigt «?», wenn das Modul fehlt', () => {
		const zeile = bereiteZeileAuf({ ...abgabe, moduleId: 'weg' }, modulNachId, JETZT);
		expect(zeile.modul.kuerzel).toBe('?');
	});
});

describe('modulOptionen', () => {
	it('baut «Kürzel – Name (Semester)» in der gegebenen Reihenfolge', () => {
		expect(
			modulOptionen([
				{ _id: 'b', kuerzel: 'EN', name: 'Englisch', semester: 'FS27' },
				{ _id: 'a', kuerzel: 'PT', name: 'Prototyping', semester: 'HS26' }
			])
		).toEqual([
			{ wert: 'b', label: 'EN – Englisch (FS27)' },
			{ wert: 'a', label: 'PT – Prototyping (HS26)' }
		]);
	});
});

describe('statusMeldung', () => {
	it('kein Toast, wenn die Zeile im Filter sichtbar bleibt', () => {
		expect(statusMeldung('Übung 4', 'in-arbeit', { status: 'aktiv', modulId: 'alle' })).toBeNull();
		expect(statusMeldung('Übung 4', 'erledigt', { status: 'alle', modulId: 'm1' })).toBeNull();
	});

	it('Toast, wenn die Zeile wegen des Filters verschwindet', () => {
		expect(statusMeldung('Übung 4', 'erledigt', { status: 'aktiv', modulId: 'alle' })).toBe(
			'«Übung 4» ist jetzt «Erledigt» – zu sehen unter Status «Alle».'
		);
		expect(statusMeldung('Übung 4', 'offen', { status: 'erledigt', modulId: 'alle' })).toBe(
			'«Übung 4» ist jetzt «Offen» – zu sehen unter Status «Alle».'
		);
	});
});

describe('ruecksprungZiel', () => {
	const id = '0123456789abcdef01234567';
	const module = [{ _id: id }];
	const filter = { status: 'aktiv', modulId: 'alle' };

	it('führt in den Space eines eigenen Moduls zurück', () => {
		expect(ruecksprungZiel(`/module/${id}`, filter, module)).toBe(`/module/${id}`);
	});

	it('lehnt fremde Module, fremde Adressen und Unsinn ab und nimmt die Liste', () => {
		expect(ruecksprungZiel('/module/ffffffffffffffffffffffff', filter, module)).toBe('/abgaben');
		expect(ruecksprungZiel('https://boese.example', filter, module)).toBe('/abgaben');
		expect(ruecksprungZiel('//boese.example', filter, module)).toBe('/abgaben');
		expect(ruecksprungZiel(`/module/${id}/../../x`, filter, module)).toBe('/abgaben');
		expect(ruecksprungZiel(`/module/${id.toUpperCase()}`, filter, module)).toBe('/abgaben');
		expect(ruecksprungZiel(`/module/${id}\n`, filter, module)).toBe('/abgaben');
		expect(ruecksprungZiel(null, { status: 'alle', modulId: 'alle' }, module)).toBe(
			'/abgaben?status=alle'
		);
	});
});
