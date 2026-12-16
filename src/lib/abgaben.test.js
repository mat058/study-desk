import { describe, it, expect } from 'vitest';
import {
	naechsterStatus,
	vorherigerStatus,
	zielStatus,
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
	ruecksprungZiel,
	waehleAnsicht,
	gruppiereNachStatus,
	teileSpalte,
	filterParameter,
	leseFilter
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

describe('vorherigerStatus', () => {
	it('geht einen Schritt zurück: erledigt → in Arbeit → offen', () => {
		expect(vorherigerStatus('erledigt')).toBe('in-arbeit');
		expect(vorherigerStatus('in-arbeit')).toBe('offen');
	});

	it('bleibt bei «offen» (kein Kreis rückwärts nach «erledigt»)', () => {
		expect(vorherigerStatus('offen')).toBe('offen');
	});

	it('gibt bei einem unbekannten Status «offen» zurück', () => {
		expect(vorherigerStatus('quatsch')).toBe('offen');
		expect(vorherigerStatus(undefined)).toBe('offen');
	});
});

describe('zielStatus', () => {
	it('geht nur bei genau «zurueck» zurück', () => {
		expect(zielStatus('in-arbeit', 'zurueck')).toBe('offen');
		expect(zielStatus('erledigt', 'zurueck')).toBe('in-arbeit');
	});

	it('geht bei allem anderen vorwärts wie bisher (Fehlen, andere Schreibweise, Unsinn)', () => {
		expect(zielStatus('offen', null)).toBe('in-arbeit');
		expect(zielStatus('offen', undefined)).toBe('in-arbeit');
		expect(zielStatus('offen', 'vorwaerts')).toBe('in-arbeit');
		expect(zielStatus('offen', 'ZURUECK')).toBe('in-arbeit');
		expect(zielStatus('in-arbeit', 'hack')).toBe('erledigt');
		expect(zielStatus('erledigt', '')).toBe('offen');
	});

	it('ändert bei «zurueck» auf «offen» nichts (Ziel gleich aktuellem Status)', () => {
		expect(zielStatus('offen', 'zurueck')).toBe('offen');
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

	it('liefert den Zurück-Text nur, wenn es einen vorherigen Status gibt', () => {
		expect(bereiteZeileAuf(abgabe, modulNachId, JETZT).vorherigerLabel).toBeNull();
		const inArbeit = bereiteZeileAuf({ ...abgabe, status: 'in-arbeit' }, modulNachId, JETZT);
		expect(inArbeit.vorherigerLabel).toBe('Offen');
		const erledigt = bereiteZeileAuf({ ...abgabe, status: 'erledigt' }, modulNachId, JETZT);
		expect(erledigt.vorherigerLabel).toBe('In Arbeit');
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

// --- 10a Kanban ---

describe('waehleAnsicht', () => {
	it('nimmt nur «kanban», sonst die Liste', () => {
		expect(waehleAnsicht('kanban')).toBe('kanban');
		expect(waehleAnsicht('liste')).toBe('liste');
		expect(waehleAnsicht(null)).toBe('liste');
		expect(waehleAnsicht('xyz')).toBe('liste');
		expect(waehleAnsicht('KANBAN')).toBe('liste');
	});
});

describe('gruppiereNachStatus', () => {
	it('verteilt auf drei Spalten und behält die Reihenfolge', () => {
		const zeilen = [
			{ _id: '1', status: 'offen' },
			{ _id: '2', status: 'erledigt' },
			{ _id: '3', status: 'offen' },
			{ _id: '4', status: 'in-arbeit' }
		];
		const spalten = gruppiereNachStatus(zeilen);
		expect(spalten.offen.map((z) => z._id)).toEqual(['1', '3']);
		expect(spalten['in-arbeit'].map((z) => z._id)).toEqual(['4']);
		expect(spalten.erledigt.map((z) => z._id)).toEqual(['2']);
	});

	it('liefert drei leere Spalten für eine leere Liste', () => {
		expect(gruppiereNachStatus([])).toEqual({ offen: [], 'in-arbeit': [], erledigt: [] });
	});

	it('ignoriert einen unbekannten Status ohne Absturz', () => {
		expect(gruppiereNachStatus([{ _id: '1', status: 'kaputt' }])).toEqual({
			offen: [],
			'in-arbeit': [],
			erledigt: []
		});
	});
});

describe('teileSpalte', () => {
	const liste = (n) => Array.from({ length: n }, (_, i) => i);

	it('zeigt bis zur Grenze alles', () => {
		expect(teileSpalte([], 5)).toEqual({ sichtbar: [], weitere: [] });
		expect(teileSpalte(liste(5), 5)).toEqual({ sichtbar: liste(5), weitere: [] });
	});

	it('legt den Rest in «weitere»', () => {
		expect(teileSpalte(liste(6), 5)).toEqual({ sichtbar: liste(5), weitere: [5] });
	});
});

describe('filterParameter / filterAdresse mit Ansicht', () => {
	it('schreibt im Kanban nie den Status', () => {
		expect(filterAdresse({ status: 'alle', modulId: 'alle', ansicht: 'kanban' })).toBe(
			'/abgaben?ansicht=kanban'
		);
		expect(filterAdresse({ status: 'erledigt', modulId: 'abc', ansicht: 'kanban' })).toBe(
			'/abgaben?modul=abc&ansicht=kanban'
		);
	});

	it('lässt die Standard-Ansicht (Liste) weg', () => {
		expect(filterAdresse({ status: 'alle', modulId: 'abc', ansicht: 'liste' })).toBe(
			'/abgaben?status=alle&modul=abc'
		);
	});

	it('liefert die Paare für versteckte Formularfelder', () => {
		expect([...filterParameter({ status: 'alle', modulId: 'abc' })]).toEqual([
			['status', 'alle'],
			['modul', 'abc']
		]);
		expect([...filterParameter({})]).toEqual([]);
	});
});

describe('leseFilter', () => {
	const id = '0123456789abcdef01234567';
	const module = [{ _id: id }];

	it('liest aus der Adresse (URLSearchParams)', () => {
		expect(leseFilter(new URLSearchParams(`status=alle&modul=${id}`), module)).toEqual({
			status: 'alle',
			modulId: id,
			ansicht: 'liste'
		});
	});

	it('liest aus einem Formular (FormData) mit denselben Namen', () => {
		const daten = new FormData();
		daten.set('status', 'erledigt');
		daten.set('modul', id);
		expect(leseFilter(daten, module)).toEqual({
			status: 'erledigt',
			modulId: id,
			ansicht: 'liste'
		});
	});

	it('nimmt im Kanban immer alle Status', () => {
		expect(leseFilter(new URLSearchParams('status=erledigt&ansicht=kanban'), module)).toEqual({
			status: 'alle',
			modulId: 'alle',
			ansicht: 'kanban'
		});
	});

	it('setzt Unsinn auf die Standardwerte zurück', () => {
		expect(leseFilter(new URLSearchParams('status=hack&modul=fremd&ansicht=xyz'), module)).toEqual({
			status: 'aktiv',
			modulId: 'alle',
			ansicht: 'liste'
		});
	});
});

describe('Kanban: Rücksprung und Toast', () => {
	const kanban = { status: 'alle', modulId: 'alle', ansicht: 'kanban' };

	it('führt nach dem Statuswechsel zurück ins Kanban', () => {
		expect(ruecksprungZiel('', kanban, [])).toBe('/abgaben?ansicht=kanban');
	});

	it('zeigt im Kanban nie einen Toast (die Karte wandert sichtbar)', () => {
		for (const status of ['offen', 'in-arbeit', 'erledigt']) {
			expect(statusMeldung('Übung 4', status, kanban)).toBeNull();
		}
	});
});
