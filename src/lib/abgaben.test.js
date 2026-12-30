import { describe, it, expect } from 'vitest';
import {
	pruefeStatuswechsel,
	deadlineZustand,
	waehleStatusFilter,
	waehleModulFilter,
	filtereAbgaben,
	zaehleEintraege,
	filterAdresse,
	labelFuer,
	abgabeGespeichert,
	abgabeGeloescht,
	erledigteTreffer,
	bearbeitenAdresse,
	neuerTerminAdresse,
	ausgeblendetHinweis,
	bereiteZeileAuf,
	modulOptionen,
	statusMeldung,
	ruecksprungZiel,
	waehleAnsicht,
	gruppiereNachStatus,
	teileSpalte,
	filterParameter,
	leseFilter,
	sortierKoepfe,
	ohneNurKalender,
	typOptionen,
	normalisiereSuche,
	waehleTypFilter,
	waehleSortierung,
	sortiereAbgaben,
	filterAktiv,
	statiFuer,
	gueltigerStatus,
	bewertungText,
	teileUebungen,
	uebungenText,
	kopfzeileEintraege,
	anzahlFilter,
	istRueckstand
} from './abgaben.js';
import { TYPEN, istEreignis, istBewertbar, hatErgebnis } from './konstanten.js';

// Fester Zeitpunkt: 1.12.2026, 14:00 in Zürich (13:00 UTC)
const JETZT = new Date('2026-12-01T13:00:00Z');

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

	it('der Filter «Offen» zeigt standardmässig auch «In Arbeit»', () => {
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
		expect(abgabeGeloescht('Serie 7')).toBe('Termin «Serie 7» gelöscht.');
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
			stati: [{ wert: 'offen' }, { wert: 'in-arbeit' }, { wert: 'erledigt' }],
			zustand: 'ueberfaellig',
			modul: { _id: 'm1', kuerzel: 'MA', farbe: '#10b981', name: 'Mathematik' }
		});
		expect(zeile.userId).toBeUndefined();
		expect(zeile.modul.userId).toBeUndefined();
	});

	it('bereinigt «In Arbeit» bei einem Ereignis und bietet nur Offen und Erledigt an', () => {
		const zeile = bereiteZeileAuf(
			{ ...abgabe, typ: 'pruefung', status: 'in-arbeit' },
			modulNachId,
			JETZT
		);
		expect(zeile.status).toBe('offen');
		expect(zeile.statusLabel).toBe('Offen');
		expect(zeile.stati.map((eintrag) => eintrag.wert)).toEqual(['offen', 'erledigt']);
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
	it('bestätigt auch, wenn die Zeile sichtbar bleibt', () => {
		expect(statusMeldung('Übung 4', 'in-arbeit', { status: 'aktiv', modulId: 'alle' })).toBe(
			'«Übung 4» ist jetzt «In Arbeit».'
		);
		expect(statusMeldung('Übung 4', 'erledigt', { status: 'alle', modulId: 'm1' })).toBe(
			'«Übung 4» ist jetzt «Erledigt».'
		);
	});

	it('sagt dazu, wo die Zeile ist, wenn sie wegen des Filters verschwindet', () => {
		expect(statusMeldung('Übung 4', 'erledigt', { status: 'aktiv', modulId: 'alle' })).toBe(
			'«Übung 4» ist jetzt «Erledigt» – zu sehen unter Status «Alle».'
		);
		expect(statusMeldung('Übung 4', 'offen', { status: 'erledigt', modulId: 'alle' })).toBe(
			'«Übung 4» ist jetzt «Offen» – zu sehen unter Status «Alle».'
		);
	});
});

describe('statusMeldung mit Suche und Typ (10b)', () => {
	it('gibt nur Status und Modul an den Filter weiter: Suche und Typ lösen keinen falschen Zusatz aus', () => {
		const filter = { status: 'aktiv', modulId: 'alle', suche: 'übung', typ: 'uebung' };
		expect(statusMeldung('Übung 4', 'in-arbeit', filter)).toBe('«Übung 4» ist jetzt «In Arbeit».');
	});
});

describe('kopfzeileEintraege (D60)', () => {
	// 9 offene oder in Arbeit (3 davon in Modul m1) und 3 erledigte (1 davon in m1)
	const eintrag = (status, moduleId) => ({ titel: status, moduleId, typ: 'abgabe', status });
	const abgaben = [
		...Array.from({ length: 3 }, () => eintrag('offen', 'm1')),
		...Array.from({ length: 5 }, () => eintrag('offen', 'm2')),
		eintrag('in-arbeit', 'm2'),
		eintrag('erledigt', 'm1'),
		eintrag('erledigt', 'm2'),
		eintrag('erledigt', 'm2')
	];
	const standard = leseFilter(new URLSearchParams(), []);

	it('zählt mit dem Standardfilter nur, was nicht erledigt ist', () => {
		expect(kopfzeileEintraege(abgaben, standard)).toBe('9 Einträge');
	});

	it('zeigt «x von y», wenn Modul, Typ oder Suche etwas ausblenden', () => {
		expect(kopfzeileEintraege(abgaben, { ...standard, modulId: 'm1' })).toBe('3 von 9 Einträgen');
		expect(kopfzeileEintraege(abgaben, { ...standard, typ: 'pruefung' })).toBe('0 von 9 Einträgen');
		expect(kopfzeileEintraege(abgaben, { ...standard, suche: 'arbeit' })).toBe('1 von 9 Einträgen');
	});

	it('zählt bei «Alle» und «Erledigt» das, was zum Status passt', () => {
		expect(kopfzeileEintraege(abgaben, { ...standard, status: 'alle' })).toBe('12 Einträge');
		expect(kopfzeileEintraege(abgaben, { ...standard, status: 'erledigt' })).toBe('3 Einträge');
	});

	it('zählt im Kanban alle', () => {
		const kanban = leseFilter(new URLSearchParams('ansicht=kanban'), []);
		expect(kopfzeileEintraege(abgaben, kanban)).toBe('12 Einträge');
	});
});

describe('anzahlFilter (10m)', () => {
	it('ist beim Standard 0, die Suche zählt nicht', () => {
		expect(anzahlFilter({})).toBe(0);
		expect(anzahlFilter({ suche: 'x' })).toBe(0);
		expect(anzahlFilter({ ansicht: 'kalender', monat: '2027-01' })).toBe(0);
	});

	it('zählt Modul, Status, Typ und Sortierung', () => {
		expect(
			anzahlFilter({ modulId: 'm1', status: 'alle', typ: 'uebung', sort: 'modul', suche: 'x' })
		).toBe(4);
		expect(anzahlFilter({ ansicht: 'kanban', status: 'alle', typ: 'uebung' })).toBe(1);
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

// Standardwerte der Filter aus 10b (Suche, Typ, Sortierung)
const STANDARD_NEU = { suche: '', typ: 'alle', sort: 'datum', umgekehrt: false, monat: '' };

describe('leseFilter', () => {
	const id = '0123456789abcdef01234567';
	const module = [{ _id: id }];

	it('liest aus der Adresse (URLSearchParams)', () => {
		expect(leseFilter(new URLSearchParams(`status=alle&modul=${id}`), module)).toEqual({
			status: 'alle',
			modulId: id,
			ansicht: 'liste',
			...STANDARD_NEU
		});
	});

	it('liest aus einem Formular (FormData) mit denselben Namen', () => {
		const daten = new FormData();
		daten.set('status', 'erledigt');
		daten.set('modul', id);
		expect(leseFilter(daten, module)).toEqual({
			status: 'erledigt',
			modulId: id,
			ansicht: 'liste',
			...STANDARD_NEU
		});
	});

	it('nimmt im Kanban immer alle Status', () => {
		expect(leseFilter(new URLSearchParams('status=erledigt&ansicht=kanban'), module)).toEqual({
			status: 'alle',
			modulId: 'alle',
			ansicht: 'kanban',
			...STANDARD_NEU
		});
	});

	it('setzt Unsinn auf die Standardwerte zurück', () => {
		expect(leseFilter(new URLSearchParams('status=hack&modul=fremd&ansicht=xyz'), module)).toEqual({
			status: 'aktiv',
			modulId: 'alle',
			ansicht: 'liste',
			...STANDARD_NEU
		});
	});
});

describe('Kanban: Rücksprung und Toast', () => {
	const kanban = { status: 'alle', modulId: 'alle', ansicht: 'kanban' };

	it('führt nach dem Statuswechsel zurück ins Kanban', () => {
		expect(ruecksprungZiel('', kanban, [])).toBe('/abgaben?ansicht=kanban');
	});

	it('bestätigt auch im Kanban, ohne Zusatz (die Karte bleibt sichtbar)', () => {
		for (const [status, label] of [
			['offen', 'Offen'],
			['in-arbeit', 'In Arbeit'],
			['erledigt', 'Erledigt']
		]) {
			expect(statusMeldung('Übung 4', status, kanban)).toBe(`«Übung 4» ist jetzt «${label}».`);
		}
	});
});

// --- 10b Suche, Typ-Filter, Sortierung (#29) ---

describe('normalisiereSuche', () => {
	it('gibt bei fehlender oder nicht-textlicher Eingabe einen leeren Text zurück', () => {
		expect(normalisiereSuche(null)).toBe('');
		expect(normalisiereSuche(undefined)).toBe('');
		expect(normalisiereSuche(42)).toBe('');
		expect(normalisiereSuche({})).toBe('');
	});

	it('schneidet Leerzeichen am Rand ab, lässt die Mitte stehen', () => {
		expect(normalisiereSuche('  Übung   4 ')).toBe('Übung   4');
		expect(normalisiereSuche('   ')).toBe('');
	});

	it('kürzt auf 100 Zeichen', () => {
		expect(normalisiereSuche('a'.repeat(100))).toHaveLength(100);
		expect(normalisiereSuche('a'.repeat(101))).toHaveLength(100);
	});

	it('schneidet auch ein Leerzeichen ab, das nach dem Kürzen am Ende steht', () => {
		const text = normalisiereSuche(`${'a'.repeat(99)} b`);
		expect(text).toBe('a'.repeat(99));
	});

	it('zerschneidet kein Zeichen aus mehreren Teilen (Emoji zählt als ein Zeichen)', () => {
		const text = normalisiereSuche('😀'.repeat(101));
		expect(Array.from(text)).toHaveLength(100);
		expect(text.endsWith('😀')).toBe(true);
	});

	it('vereinheitlicht «Ü» aus zwei Teilen (macOS) zu einem Zeichen', () => {
		const zweiTeilig = 'U\u0308bung'; // U + kombinierender Umlaut
		expect(normalisiereSuche(zweiTeilig)).toBe('Übung');
		expect(normalisiereSuche(zweiTeilig)).toHaveLength(5);
	});
});

describe('waehleTypFilter / waehleSortierung', () => {
	it('nimmt nur bekannte Typen, sonst «alle»', () => {
		expect(waehleTypFilter('pruefung')).toBe('pruefung');
		expect(waehleTypFilter('alle')).toBe('alle');
		expect(waehleTypFilter('xyz')).toBe('alle');
		expect(waehleTypFilter('Pruefung')).toBe('alle');
		expect(waehleTypFilter(null)).toBe('alle');
	});

	it('nimmt nur bekannte Sortierungen, sonst «datum»', () => {
		expect(waehleSortierung('datum')).toBe('datum');
		expect(waehleSortierung('prioritaet')).toBe('prioritaet');
		expect(waehleSortierung('modul')).toBe('modul');
		expect(waehleSortierung('hack')).toBe('datum');
		expect(waehleSortierung('PRIORITAET')).toBe('datum');
		expect(waehleSortierung(null)).toBe('datum');
	});
});

describe('filtereAbgaben mit Typ und Suche', () => {
	const abgaben = [
		{
			_id: '1',
			moduleId: 'a',
			status: 'offen',
			typ: 'uebung',
			titel: 'Übung 4',
			notiz: 'Aufgaben 1–3'
		},
		{
			_id: '2',
			moduleId: 'a',
			status: 'in-arbeit',
			typ: 'pruefung',
			titel: 'Zwischenprüfung',
			notiz: ''
		},
		{
			_id: '3',
			moduleId: 'b',
			status: 'offen',
			typ: 'abgabe',
			titel: 'Mockups Figma',
			notiz: 'Übung abgeben'
		},
		{ _id: '4', moduleId: 'b', status: 'erledigt', typ: 'uebung', titel: 'Serie 5' }
	];
	const ids = (liste) => liste.map((abgabe) => abgabe._id);
	const alle = { status: 'alle' };

	it('filtert nach Typ', () => {
		expect(ids(filtereAbgaben(abgaben, { ...alle, typ: 'uebung' }))).toEqual(['1', '4']);
		expect(ids(filtereAbgaben(abgaben, { ...alle, typ: 'alle' }))).toEqual(['1', '2', '3', '4']);
	});

	it('sucht Teilwörter im Titel ohne Gross-/Kleinschreibung', () => {
		expect(ids(filtereAbgaben(abgaben, { ...alle, suche: 'MOCK' }))).toEqual(['3']);
		expect(ids(filtereAbgaben(abgaben, { ...alle, suche: 'prüf' }))).toEqual(['2']);
	});

	it('findet «übung» auch als «Übung» (Umlaute)', () => {
		expect(ids(filtereAbgaben(abgaben, { ...alle, suche: 'übung' }))).toEqual(['1', '3']);
	});

	it('sucht auch in der Notiz', () => {
		expect(ids(filtereAbgaben(abgaben, { ...alle, suche: 'aufgaben' }))).toEqual(['1']);
		expect(ids(filtereAbgaben(abgaben, { ...alle, suche: 'abgeben' }))).toEqual(['3']);
	});

	it('findet nichts über die Grenze von Titel und Notiz hinweg', () => {
		expect(ids(filtereAbgaben(abgaben, { ...alle, suche: '4\nAufgaben' }))).toEqual([]);
	});

	it('findet alles bei leerer oder nur aus Leerzeichen bestehender Suche', () => {
		expect(ids(filtereAbgaben(abgaben, { ...alle, suche: '' }))).toHaveLength(4);
		expect(ids(filtereAbgaben(abgaben, { ...alle, suche: '   ' }))).toHaveLength(4);
	});

	it('behandelt Sonderzeichen als normalen Text (keine Regex) und wirft keinen Fehler', () => {
		for (const suche of ['.*', '(', '[', '\\', '^$', '+?']) {
			expect(() => filtereAbgaben(abgaben, { ...alle, suche })).not.toThrow();
			expect(ids(filtereAbgaben(abgaben, { ...alle, suche }))).toEqual([]);
		}
	});

	it('kommt mit fehlender Notiz zurecht (Serie 5 hat keine)', () => {
		expect(ids(filtereAbgaben(abgaben, { ...alle, suche: 'serie' }))).toEqual(['4']);
	});

	it('erkennt auch gespeicherten Text mit «Ü» aus zwei Teilen', () => {
		const alt = [
			{ _id: 'x', moduleId: 'a', status: 'offen', typ: 'uebung', titel: 'U\u0308bung 1' }
		];
		expect(ids(filtereAbgaben(alt, { ...alle, suche: 'übung' }))).toEqual(['x']);
	});

	it('kombiniert Modul, Typ, Suche und Status', () => {
		expect(
			ids(filtereAbgaben(abgaben, { status: 'aktiv', modulId: 'a', typ: 'uebung', suche: 'übung' }))
		).toEqual(['1']);
		expect(
			ids(
				filtereAbgaben(abgaben, { status: 'erledigt', modulId: 'b', typ: 'uebung', suche: 'serie' })
			)
		).toEqual(['4']);
		expect(ids(filtereAbgaben(abgaben, { status: 'aktiv', modulId: 'b', typ: 'uebung' }))).toEqual(
			[]
		);
	});
});

describe('sortiereAbgaben', () => {
	const zeile = (id, datum, zeit, prioritaet, kuerzel) => ({
		_id: id,
		datum,
		zeit,
		prioritaet,
		modul: { kuerzel }
	});
	const zeilen = [
		zeile('1', '2026-12-20', '12:00', 'tief', 'PT'),
		zeile('2', '2026-12-10', '23:59', 'hoch', 'MA'),
		zeile('3', '2026-12-10', '08:00', 'mittel', 'RE'),
		zeile('4', '2026-12-15', '12:00', 'hoch', 'MA'),
		zeile('5', '2026-12-05', '12:00', 'tief', 'PT')
	];
	const ids = (liste) => liste.map((eintrag) => eintrag._id);

	it('sortiert nach Datum und Zeit, früheste zuerst', () => {
		expect(ids(sortiereAbgaben(zeilen, 'datum'))).toEqual(['5', '3', '2', '4', '1']);
	});

	it('sortiert nach Priorität (hoch zuerst), bei Gleichstand nach Datum', () => {
		expect(ids(sortiereAbgaben(zeilen, 'prioritaet'))).toEqual(['2', '4', '3', '5', '1']);
	});

	it('sortiert nach Modul-Kürzel A–Z, bei Gleichstand nach Datum', () => {
		expect(ids(sortiereAbgaben(zeilen, 'modul'))).toEqual(['2', '4', '5', '1', '3']);
	});

	it('ist stabil: gleiche Einträge behalten ihre Reihenfolge', () => {
		const gleich = [
			zeile('a', '2026-12-10', '12:00', 'hoch', 'MA'),
			zeile('b', '2026-12-10', '12:00', 'hoch', 'MA'),
			zeile('c', '2026-12-10', '12:00', 'hoch', 'MA')
		];
		for (const sort of ['datum', 'prioritaet', 'modul']) {
			expect(ids(sortiereAbgaben(gleich, sort))).toEqual(['a', 'b', 'c']);
		}
	});

	it('verändert die Eingabe nicht', () => {
		const kopie = ids(zeilen);
		sortiereAbgaben(zeilen, 'prioritaet');
		expect(ids(zeilen)).toEqual(kopie);
	});

	it('nimmt bei unbekannter Sortierung die Datum-Reihenfolge', () => {
		expect(ids(sortiereAbgaben(zeilen, 'hack'))).toEqual(['5', '3', '2', '4', '1']);
	});

	it('kommt mit fehlender Zeit und unbekannter Priorität zurecht (ans Ende)', () => {
		const wirr = [
			zeile('x', '2026-12-10', undefined, 'quatsch', 'MA'),
			zeile('y', '2026-12-10', '09:00', 'tief', 'MA')
		];
		expect(ids(sortiereAbgaben(wirr, 'prioritaet'))).toEqual(['y', 'x']);
		expect(() => sortiereAbgaben(wirr, 'datum')).not.toThrow();
	});
});

describe('filterParameter / filterAdresse mit Suche, Typ und Sortierung', () => {
	it('schreibt nur Werte, die vom Standard abweichen', () => {
		expect(filterAdresse({ suche: '', typ: 'alle', sort: 'datum' })).toBe('/abgaben');
		expect(filterAdresse({ typ: 'pruefung' })).toBe('/abgaben?typ=pruefung');
		expect(filterAdresse({ sort: 'prioritaet' })).toBe('/abgaben?sort=prioritaet');
	});

	it('kodiert Leerzeichen und Umlaute in der Suche korrekt', () => {
		expect(filterAdresse({ suche: 'übung 4' })).toBe('/abgaben?q=%C3%BCbung+4');
		expect(filterAdresse({ suche: 'a&b=c#d' })).toBe('/abgaben?q=a%26b%3Dc%23d');
	});

	it('hängt alle Filter in fester Reihenfolge an, die Ansicht zuletzt', () => {
		expect(
			filterAdresse({
				status: 'alle',
				modulId: 'abc',
				typ: 'uebung',
				suche: 'x',
				sort: 'modul',
				ansicht: 'kanban'
			})
		).toBe('/abgaben?modul=abc&typ=uebung&q=x&sort=modul&ansicht=kanban');
	});

	it('liefert die Paare für versteckte Formularfelder (auch q, typ, sort)', () => {
		expect([...filterParameter({ typ: 'uebung', suche: 'x y', sort: 'prioritaet' })]).toEqual([
			['typ', 'uebung'],
			['q', 'x y'],
			['sort', 'prioritaet']
		]);
	});
});

describe('leseFilter mit Suche, Typ und Sortierung', () => {
	const id = '0123456789abcdef01234567';
	const module = [{ _id: id }];

	it('liest q, typ und sort aus der Adresse', () => {
		const filter = leseFilter(
			new URLSearchParams('q=%C3%BCbung+4&typ=uebung&sort=prioritaet'),
			module
		);
		expect(filter).toMatchObject({ suche: 'übung 4', typ: 'uebung', sort: 'prioritaet' });
	});

	it('liest dieselben Namen aus einem Formular (FormData)', () => {
		const daten = new FormData();
		daten.set('q', '  Serie ');
		daten.set('typ', 'abgabe');
		daten.set('sort', 'modul');
		expect(leseFilter(daten, module)).toMatchObject({
			suche: 'Serie',
			typ: 'abgabe',
			sort: 'modul'
		});
	});

	it('setzt manipulierte Werte auf die Standardwerte zurück', () => {
		const filter = leseFilter(new URLSearchParams('typ=xyz&sort=hack'), module);
		expect(filter).toMatchObject({ typ: 'alle', sort: 'datum', suche: '' });
	});

	it('gibt einen Suchtext unverändert als Text zurück (kein HTML, keine Regex), gekürzt auf 100 Zeichen', () => {
		const html = '<script>alert(1)</script>';
		expect(leseFilter(new URLSearchParams({ q: html }), module).suche).toBe(html);
		expect(leseFilter(new URLSearchParams({ q: 'x'.repeat(500) }), module).suche).toHaveLength(100);
	});

	it('behält Suche, Typ und Sortierung im Kanban', () => {
		const filter = leseFilter(
			new URLSearchParams('ansicht=kanban&q=x&typ=uebung&sort=modul'),
			module
		);
		expect(filter).toEqual({
			status: 'alle',
			modulId: 'alle',
			ansicht: 'kanban',
			suche: 'x',
			typ: 'uebung',
			sort: 'modul',
			umgekehrt: false,
			monat: ''
		});
	});

	it('Adresse und Formular liefern denselben Filter (Rundreise)', () => {
		const filter = {
			status: 'alle',
			modulId: id,
			ansicht: 'liste',
			suche: 'übung 4',
			typ: 'uebung',
			sort: 'prioritaet',
			umgekehrt: false,
			monat: ''
		};
		const ausAdresse = leseFilter(new URL(`http://x${filterAdresse(filter)}`).searchParams, module);
		expect(ausAdresse).toEqual(filter);
		const daten = new FormData();
		for (const [name, wert] of filterParameter(filter)) daten.set(name, wert);
		expect(leseFilter(daten, module)).toEqual(filter);
	});
});

describe('filterAktiv', () => {
	it('ist falsch bei den Standardwerten (Ansicht zählt nicht)', () => {
		expect(filterAktiv({})).toBe(false);
		expect(filterAktiv({ ansicht: 'kanban' })).toBe(false);
	});

	it('ist wahr, sobald ein Filter vom Standard abweicht', () => {
		expect(filterAktiv({ status: 'alle' })).toBe(true);
		expect(filterAktiv({ modulId: 'abc' })).toBe(true);
		expect(filterAktiv({ typ: 'uebung' })).toBe(true);
		expect(filterAktiv({ suche: 'x' })).toBe(true);
		expect(filterAktiv({ sort: 'modul' })).toBe(true);
	});

	it('ignoriert den Status im Kanban (dort gibt es keinen Status-Filter)', () => {
		expect(filterAktiv({ status: 'alle', ansicht: 'kanban' })).toBe(false);
	});
});

describe('Termin offen', () => {
	const offen = { datum: '', zeit: '', status: 'offen' };

	it('hat den eigenen Zustand «ohne-termin», auch wenn die Zeit längst vorbei wäre', () => {
		expect(deadlineZustand(offen)).toBe('ohne-termin');
	});

	it('bleibt nach «erledigt» erledigt', () => {
		expect(deadlineZustand({ ...offen, status: 'erledigt' })).toBe('erledigt');
	});

	it('steht in jeder Sortierung nach den Abgaben mit Datum', () => {
		const zeile = (id, datum, zeit) => ({
			_id: id,
			datum,
			zeit,
			prioritaet: 'mittel',
			modul: { kuerzel: 'A' }
		});
		const liste = [zeile('ohne', '', ''), zeile('mit', '2027-01-10', '23:59')];
		for (const sort of ['datum', 'prioritaet', 'modul']) {
			expect(sortiereAbgaben(liste, sort).map((z) => z._id)).toEqual(['mit', 'ohne']);
		}
	});
});

describe('Ort in der Suche, Typ und Ort in der Zeile', () => {
	const abgabe = { titel: 'Prüfung', typ: 'pruefung', ort: 'Halle 7', status: 'offen', datum: '' };

	it('findet auch den Ort', () => {
		expect(filtereAbgaben([abgabe], { suche: 'halle' })).toHaveLength(1);
	});

	it('gibt Typ, Ort und Gewichtung an die Seite, auch bei alten Einträgen ohne die Felder', () => {
		expect(bereiteZeileAuf(abgabe, new Map())).toMatchObject({
			typ: 'pruefung',
			ort: 'Halle 7',
			gewichtung: ''
		});
		expect(bereiteZeileAuf({ ...abgabe, ort: undefined }, new Map()).ort).toBe('');
	});
});

// --- 10j: Ereignisse und Aufgaben (D52) ---

describe('istEreignis', () => {
	it('Prüfung, Präsentation und Präsenzpflicht sind Ereignisse', () => {
		expect(istEreignis('pruefung')).toBe(true);
		expect(istEreignis('praesentation')).toBe(true);
		expect(istEreignis('praesenz')).toBe(true);
	});

	it('Abgabe, Übung und Unbekanntes sind Aufgaben', () => {
		expect(istEreignis('abgabe')).toBe(false);
		expect(istEreignis('uebung')).toBe(false);
		expect(istEreignis('quatsch')).toBe(false);
		expect(istEreignis(undefined)).toBe(false);
	});

	it('«Präsenzpflicht» ist ein wählbarer Typ', () => {
		expect(labelFuer(TYPEN, 'praesenz')).toBe('Präsenzpflicht');
	});
});

describe('statiFuer / gueltigerStatus', () => {
	const werte = (typ) => statiFuer(typ).map((eintrag) => eintrag.wert);

	it('Ereignisse kennen nur Offen und Erledigt, Aufgaben alle drei', () => {
		expect(werte('pruefung')).toEqual(['offen', 'erledigt']);
		expect(werte('praesenz')).toEqual(['offen', 'erledigt']);
		expect(werte('abgabe')).toEqual(['offen', 'in-arbeit', 'erledigt']);
	});

	it('«In Arbeit» gilt bei einem Ereignis als «Offen»', () => {
		expect(gueltigerStatus('pruefung', 'in-arbeit')).toBe('offen');
		expect(gueltigerStatus('uebung', 'in-arbeit')).toBe('in-arbeit');
	});

	it('lässt alle anderen Werte stehen (auch Unsinn, den die Validierung meldet)', () => {
		expect(gueltigerStatus('pruefung', 'erledigt')).toBe('erledigt');
		expect(gueltigerStatus('pruefung', 'quatsch')).toBe('quatsch');
	});
});

describe('deadlineZustand bei Ereignissen', () => {
	const pruefung = { typ: 'pruefung', status: 'offen', datum: '2026-12-01', zeit: '' };

	it('ist ab der Uhrzeit «vorbei», nie «ueberfaellig»', () => {
		expect(deadlineZustand({ ...pruefung, zeit: '10:15' }, JETZT)).toBe('vorbei');
		expect(deadlineZustand({ ...pruefung, datum: '2026-11-30' }, JETZT)).toBe('vorbei');
		expect(deadlineZustand({ ...pruefung, typ: 'praesenz', datum: '2026-11' }, JETZT)).toBe(
			'vorbei'
		);
	});

	it('ohne Uhrzeit erst ab Mitternacht', () => {
		expect(deadlineZustand(pruefung, JETZT)).toBe('heute');
	});
});

describe('pruefeStatuswechsel', () => {
	const aufgabe = { titel: 'Serie 7', typ: 'uebung', status: 'offen' };
	const pruefung = { titel: 'SEP', typ: 'pruefung', status: 'offen' };

	it('setzt jeden erlaubten Status direkt', () => {
		expect(pruefeStatuswechsel(aufgabe, 'offen', 'erledigt')).toEqual({ status: 'erledigt' });
		expect(pruefeStatuswechsel(aufgabe, 'offen', 'in-arbeit')).toEqual({ status: 'in-arbeit' });
		expect(pruefeStatuswechsel(pruefung, 'offen', 'erledigt')).toEqual({ status: 'erledigt' });
	});

	it('lehnt «In Arbeit» bei einem Ereignis ab (manipulierte Anfrage)', () => {
		expect(pruefeStatuswechsel(pruefung, 'offen', 'in-arbeit').fehler).toBeTruthy();
	});

	it('lehnt Unsinn und ein fehlendes Ziel ab', () => {
		expect(pruefeStatuswechsel(aufgabe, 'offen', 'quatsch').fehler).toBeTruthy();
		expect(pruefeStatuswechsel(aufgabe, 'offen', null).fehler).toBeTruthy();
	});

	it('lehnt einen veralteten Stand ab', () => {
		const geaendert = { ...aufgabe, status: 'in-arbeit' };
		expect(pruefeStatuswechsel(geaendert, 'offen', 'erledigt').fehler).toContain('Serie 7');
	});

	it('tut beim Doppelklick nichts und meldet nichts', () => {
		const erledigt = { ...aufgabe, status: 'erledigt' };
		expect(pruefeStatuswechsel(erledigt, 'offen', 'erledigt')).toEqual({ unveraendert: true });
	});

	it('vergleicht «von» mit dem bereinigten Status: alte Prüfung mit «in-arbeit» lässt sich erledigen', () => {
		const alt = { ...pruefung, status: 'in-arbeit' };
		expect(pruefeStatuswechsel(alt, 'offen', 'erledigt')).toEqual({ status: 'erledigt' });
		expect(pruefeStatuswechsel(alt, 'offen', 'offen')).toEqual({ unveraendert: true });
	});
});

describe('istBewertbar', () => {
	it('nur die Präsenzpflicht hat keine Bewertung', () => {
		expect(istBewertbar('praesenz')).toBe(false);
		expect(istBewertbar('pruefung')).toBe(true);
		expect(istBewertbar(undefined)).toBe(true);
	});
});

describe('bewertungText (Zeile im Modul-Space, D53)', () => {
	const benotet = { typ: 'pruefung', bewertung: 'note', gewichtung: 60, note: 5.5 };

	it('zeigt Gewichtung und Note', () => {
		expect(bewertungText(benotet)).toBe('60 % · 5.5');
		expect(bewertungText({ ...benotet, note: 5 })).toBe('60 % · 5.0');
		expect(bewertungText({ ...benotet, note: 5.25 })).toBe('60 % · 5.25');
		expect(bewertungText({ ...benotet, note: 1.1 })).toBe('60 % · 1.1');
	});

	it('zeigt nur, was da ist', () => {
		expect(bewertungText({ ...benotet, note: '' })).toBe('60 %');
		expect(bewertungText({ ...benotet, gewichtung: 0, note: '' })).toBe('0 %');
		expect(bewertungText({ ...benotet, gewichtung: '', note: '' })).toBe('');
	});

	it('behandelt alte Einträge mit Gewichtung als Note', () => {
		expect(bewertungText({ typ: 'abgabe', gewichtung: 20 })).toBe('20 %');
		expect(bewertungText({ typ: 'abgabe' })).toBe('');
	});

	it('zeigt bei Pass/Fail das Ergebnis', () => {
		const passfail = { typ: 'abgabe', bewertung: 'passfail', gewichtung: '', note: '' };
		expect(bewertungText(passfail)).toBe('Pass/Fail');
		expect(bewertungText({ ...passfail, bestanden: 'ja' })).toBe('Bestanden');
		expect(bewertungText({ ...passfail, bestanden: 'nein' })).toBe('Nicht bestanden');
	});

	it('zeigt bei Übungen nie ein Ergebnis, «Erledigt» sagt alles (10l)', () => {
		const uebung = { typ: 'uebung', bewertung: 'passfail', bestanden: 'nein' };
		expect(bewertungText(uebung)).toBe('Pass/Fail');
		expect(hatErgebnis('uebung')).toBe(false);
		expect(['abgabe', 'pruefung', 'praesentation'].every(hatErgebnis)).toBe(true);
	});

	it('zeigt bei der Präsenzpflicht nichts', () => {
		expect(bewertungText({ ...benotet, typ: 'praesenz' })).toBe('');
	});

	it('steht auch in der aufbereiteten Zeile', () => {
		const zeile = bereiteZeileAuf({ ...benotet, datum: '', status: 'offen' }, new Map());
		expect(zeile.bewertungText).toBe('60 % · 5.5');
	});
});

describe('Gruppe «Übungen» (10l)', () => {
	const uebung = (datum, zustand = 'offen') => ({
		typ: 'uebung',
		datum,
		zeit: '23:59',
		zustand,
		status: zustand === 'erledigt' ? 'erledigt' : 'offen'
	});
	const pruefung = { typ: 'pruefung', datum: '2026-12-01' };

	it('gruppiert ab drei Übungen, der Rest bleibt einzeln', () => {
		const liste = [uebung('2026-12-08'), pruefung, uebung('2026-12-15'), uebung('2026-12-22')];
		const { uebungen, rest } = teileUebungen(liste);
		expect(uebungen).toHaveLength(3);
		expect(rest).toEqual([pruefung]);
	});

	it('gruppiert bei zwei Übungen nicht', () => {
		const liste = [uebung('2026-12-08'), pruefung, uebung('2026-12-15')];
		expect(teileUebungen(liste)).toEqual({ uebungen: [], rest: liste });
	});

	it('nennt erledigte, die nächste offene und die überfälligen', () => {
		const zeilen = [
			uebung('2026-12-22'),
			uebung('2026-11-10', 'erledigt'),
			uebung('2026-11-24', 'ueberfaellig'),
			uebung('2026-12-15')
		];
		expect(uebungenText(zeilen)).toBe('Übungen · 1 von 4 erledigt · nächste 15.12. · 1 überfällig');
	});

	it('lässt weg, was es nicht gibt', () => {
		const erledigt = uebung('2026-11-10', 'erledigt');
		expect(uebungenText([erledigt, erledigt, uebung('', 'ohne-termin')])).toBe(
			'Übungen · 2 von 3 erledigt'
		);
	});
});

// --- 10i Kalender ---

describe('Kalender: Ansicht, Filter und Adresse', () => {
	const id = '0123456789abcdef01234567';
	const module = [{ _id: id }];

	it('kennt die Ansicht «kalender»', () => {
		expect(waehleAnsicht('kalender')).toBe('kalender');
	});

	it('nimmt alle Status und sortiert nach Datum', () => {
		const adresse = `ansicht=kalender&monat=2027-01&status=erledigt&sort=modul&typ=uebung&q=sql&modul=${id}`;
		expect(leseFilter(new URLSearchParams(adresse), module)).toEqual({
			status: 'alle',
			modulId: id,
			ansicht: 'kalender',
			suche: 'sql',
			typ: 'uebung',
			sort: 'datum',
			umgekehrt: false,
			monat: '2027-01'
		});
	});

	it('verwirft einen ungültigen Monat und liest ihn nur im Kalender', () => {
		expect(leseFilter(new URLSearchParams('ansicht=kalender&monat=abc'), []).monat).toBe('');
		expect(leseFilter(new URLSearchParams('monat=2027-01'), []).monat).toBe('');
	});

	it('schreibt Monat nur im Kalender, Status und Sortierung dort nie', () => {
		const filter = { status: 'alle', sort: 'modul', typ: 'uebung', monat: '2027-01' };
		expect(filterAdresse({ ...filter, ansicht: 'kalender' })).toBe(
			'/abgaben?typ=uebung&ansicht=kalender&monat=2027-01'
		);
		expect(filterAdresse({ ...filter, ansicht: 'kanban' })).toBe(
			'/abgaben?typ=uebung&sort=modul&ansicht=kanban'
		);
		expect(filterAdresse({ ...filter, ansicht: 'liste' })).toBe(
			'/abgaben?status=alle&typ=uebung&sort=modul'
		);
		expect(filterAdresse({ ansicht: 'kalender' })).toBe('/abgaben?ansicht=kalender');
	});

	it('zählt den Monat nicht als Filter', () => {
		expect(filterAktiv({ ansicht: 'kalender', status: 'alle', monat: '2027-01' })).toBe(false);
		expect(filterAktiv({ ansicht: 'kalender', typ: 'uebung', monat: '2027-01' })).toBe(true);
	});

	it('führt nach dem Statuswechsel zurück in denselben Monat und bestätigt ohne Zusatz', () => {
		const filter = leseFilter(new URLSearchParams('ansicht=kalender&monat=2027-01'), []);
		expect(ruecksprungZiel('', filter, [])).toBe('/abgaben?ansicht=kalender&monat=2027-01');
		expect(statusMeldung('Übung 4', 'erledigt', filter)).toBe('«Übung 4» ist jetzt «Erledigt».');
	});
});

describe('abgabeGespeichert (H5, H6)', () => {
	const JETZT = new Date('2026-12-29T12:00:00Z');
	const termin = { titel: 'Serie 7', datum: '2027-01-10', status: 'offen' };
	const gespeichert = 'Termin «Serie 7» gespeichert.';
	const vergangen = `${gespeichert} Das Datum liegt in der Vergangenheit.`;

	it('bestätigt normal bei künftigem Datum und heute', () => {
		expect(abgabeGespeichert(termin, undefined, JETZT)).toBe(gespeichert);
		expect(abgabeGespeichert({ ...termin, datum: '2026-12-29' }, undefined, JETZT)).toBe(
			gespeichert
		);
	});

	it('sagt, dass das Datum fehlt', () => {
		expect(abgabeGespeichert({ ...termin, datum: '' }, '', JETZT)).toBe(
			'Termin «Serie 7» gespeichert, noch ohne Datum.'
		);
	});

	it.each(['2026-12-28', '2026-01-10', '2026-11'])('meldet ein vergangenes Datum %s', (datum) => {
		expect(abgabeGespeichert({ ...termin, datum }, undefined, JETZT)).toBe(vergangen);
	});

	it('meldet den laufenden Monat nicht als vergangen', () => {
		expect(abgabeGespeichert({ ...termin, datum: '2026-12' }, undefined, JETZT)).toBe(gespeichert);
	});

	it('meldet Erledigtes und ein unverändertes Datum nicht', () => {
		const alt = { ...termin, datum: '2026-01-10' };
		expect(abgabeGespeichert({ ...alt, status: 'erledigt' }, undefined, JETZT)).toBe(gespeichert);
		expect(abgabeGespeichert(alt, '2026-01-10', JETZT)).toBe(gespeichert);
		expect(abgabeGespeichert(alt, '2027-01-10', JETZT)).toBe(vergangen);
	});
});

describe('erledigteTreffer (H2)', () => {
	const liste = [
		{ titel: 'Serie 7', status: 'erledigt', moduleId: 'm1', typ: 'uebung' },
		{ titel: 'Serie 8', status: 'erledigt', moduleId: 'm1', typ: 'uebung' },
		{ titel: 'Bericht', status: 'offen', moduleId: 'm1', typ: 'abgabe' }
	];
	const filter = { status: 'aktiv', modulId: 'alle', typ: 'alle', suche: '', ansicht: 'liste' };

	it('bietet erledigte Treffer an und behält die übrigen Filter', () => {
		expect(erledigteTreffer(liste, { ...filter, suche: 'Serie 7', typ: 'uebung' })).toEqual({
			text: '1 erledigter Treffer – anzeigen',
			adresse: '/abgaben?status=alle&typ=uebung&q=Serie+7'
		});
		expect(erledigteTreffer(liste, { ...filter, suche: 'Serie' }).text).toBe(
			'2 erledigte Treffer – anzeigen'
		);
	});

	it('bleibt still bei Treffern, ohne Erledigte und ausserhalb von «Offen»', () => {
		expect(erledigteTreffer(liste, filter)).toBeNull();
		expect(erledigteTreffer(liste, { ...filter, suche: 'gibt es nicht' })).toBeNull();
		expect(erledigteTreffer(liste, { ...filter, status: 'alle', suche: 'x' })).toBeNull();
		expect(erledigteTreffer(liste, { ...filter, ansicht: 'kanban', suche: 'Serie' })).toBeNull();
	});
});

describe('Rückweg aus den Terminen (H3, H4)', () => {
	it('gibt die Filter an «Bearbeiten» mit', () => {
		expect(bearbeitenAdresse('a1', {})).toBe('/abgaben/a1');
		expect(bearbeitenAdresse('a1', { ansicht: 'kanban', suche: 'x' })).toBe(
			'/abgaben/a1?q=x&ansicht=kanban'
		);
	});

	it('merkt sich bei «+ Termin» Ansicht und Filter, ohne sie mit dem Modul-Space zu verwechseln', () => {
		expect(neuerTerminAdresse({})).toBe('/abgaben/neu');
		expect(neuerTerminAdresse({ modulId: 'm1' })).toBe('/abgaben/neu?modul=m1&von=termine');
		expect(neuerTerminAdresse({ ansicht: 'kalender', monat: '2027-03' })).toBe(
			'/abgaben/neu?ansicht=kalender&monat=2027-03&von=termine'
		);
	});
});

describe('ausgeblendetHinweis (Folge von H4)', () => {
	const neu = { titel: 'Bericht', status: 'offen', moduleId: 'm1', typ: 'abgabe' };

	it('sagt, wenn der Filter der Zielansicht den neuen Termin versteckt', () => {
		expect(ausgeblendetHinweis(neu, { status: 'aktiv', suche: 'Serie' })).toBe(
			' Der Filter blendet ihn aus.'
		);
		expect(ausgeblendetHinweis(neu, { status: 'erledigt' })).toBe(' Der Filter blendet ihn aus.');
		expect(ausgeblendetHinweis(neu, { status: 'aktiv', modulId: 'm1' })).toBe('');
	});
});

describe('Sortieren in beide Richtungen (10r)', () => {
	const zeile = (_id, datum, prioritaet = 'mittel', kuerzel = 'PT') => ({
		_id,
		datum,
		zeit: '',
		prioritaet,
		modul: { kuerzel }
	});
	const zeilen = [
		zeile('offen', '', 'hoch', 'AA'),
		zeile('spaet', '2027-02-01', 'tief', 'BB'),
		zeile('frueh', '2027-01-01', 'mittel', 'CC')
	];
	const ids = (sort, umgekehrt) => sortiereAbgaben(zeilen, sort, umgekehrt).map((z) => z._id);

	it('dreht das Datum um, «Ohne Datum» bleibt am Schluss', () => {
		expect(ids('datum', false)).toEqual(['frueh', 'spaet', 'offen']);
		expect(ids('datum', true)).toEqual(['spaet', 'frueh', 'offen']);
	});

	it('dreht Priorität und Modul um', () => {
		expect(ids('prioritaet', false)).toEqual(['offen', 'frueh', 'spaet']);
		expect(ids('prioritaet', true)).toEqual(['spaet', 'frueh', 'offen']);
		expect(ids('modul', true)).toEqual(['frueh', 'spaet', 'offen']);
	});

	it('richtung=um gilt nur in der Liste und steht dann in der Adresse', () => {
		const lese = (text) => leseFilter(new URLSearchParams(text), []);
		expect(lese('richtung=um').umgekehrt).toBe(true);
		expect(lese('richtung=um&ansicht=kanban').umgekehrt).toBe(false);
		expect(lese('richtung=xyz').umgekehrt).toBe(false);
		expect(filterAdresse({ umgekehrt: true })).toBe('/abgaben?richtung=um');
		expect(anzahlFilter({ sort: 'modul', umgekehrt: true })).toBe(1);
	});

	it('Spaltenköpfe: aktive Spalte dreht um, andere beginnt mit ihrem Standard', () => {
		const koepfe = sortierKoepfe({ ansicht: 'liste', sort: 'datum', umgekehrt: false });
		expect(koepfe.datum).toEqual({ adresse: '/abgaben?richtung=um', aria: 'ascending' });
		expect(koepfe.modul).toEqual({ adresse: '/abgaben?sort=modul', aria: undefined });
		const prio = sortierKoepfe({ ansicht: 'liste', sort: 'prioritaet' }).prioritaet;
		expect(prio.aria).toBe('descending');
	});
});

describe('nur im Kalender (Präsenzpflicht, 10r)', () => {
	const liste = [
		{ _id: 'a', typ: 'abgabe' },
		{ _id: 'p', typ: 'praesenz' }
	];

	it('ohneNurKalender lässt die Präsenzpflicht weg', () => {
		expect(ohneNurKalender(liste).map((a) => a._id)).toEqual(['a']);
	});

	it('der Typ-Filter «Präsenzpflicht» gilt nur im Kalender', () => {
		const lese = (text) => leseFilter(new URLSearchParams(text), []).typ;
		expect(lese('typ=praesenz')).toBe('alle');
		expect(lese('typ=praesenz&ansicht=kalender')).toBe('praesenz');
		expect(typOptionen('liste').map((o) => o.wert)).not.toContain('praesenz');
		expect(typOptionen('kalender').map((o) => o.wert)).toContain('praesenz');
	});

	it('der Toast sagt, wo der Eintrag steht', () => {
		expect(abgabeGespeichert({ titel: 'P', datum: '', typ: 'praesenz' })).toContain(
			'Er steht im Kalender.'
		);
	});
});

// --- 10t: «Überfällig» und «Verpasst» (D66) ---

describe('Rückstand: überfällig und verpasst', () => {
	const termin = (_id, typ, datum, status = 'offen') => ({
		_id,
		typ,
		datum,
		zeit: '',
		status,
		titel: _id,
		moduleId: 'm1'
	});
	const liste = [
		termin('abgabe', 'abgabe', '2026-11-30'),
		termin('uebung', 'uebung', '2026-11-30', 'in-arbeit'),
		termin('pruefung', 'pruefung', '2026-11-30'),
		termin('praesentation', 'praesentation', '2026-11-30'),
		termin('praesenz', 'praesenz', '2026-11-30'),
		termin('erledigt', 'pruefung', '2026-11-30', 'erledigt'),
		termin('kommend', 'abgabe', '2026-12-05'),
		termin('ohne-datum', 'pruefung', '')
	];
	const ids = (zeilen) => zeilen.map((zeile) => zeile._id);
	const rueckstand = ['abgabe', 'uebung', 'pruefung', 'praesentation'];

	it('gilt für Aufgaben und verpasste Ereignisse, nie für die Präsenzpflicht', () => {
		expect(ids(liste.filter((eintrag) => istRueckstand(eintrag, JETZT)))).toEqual(rueckstand);
	});

	it('der Status-Filter «Überfällig» zeigt genau diese', () => {
		expect(waehleStatusFilter('ueberfaellig')).toBe('ueberfaellig');
		expect(ids(filtereAbgaben(liste, { status: 'ueberfaellig' }, JETZT))).toEqual(rueckstand);
	});

	it('die Zeile trägt das Merkmal für Farbe und Etikett', () => {
		const zeilen = liste.map((eintrag) => bereiteZeileAuf(eintrag, new Map(), JETZT));
		expect(ids(zeilen.filter((zeile) => zeile.rueckstand))).toEqual(rueckstand);
	});

	it('unter «Überfällig» verschwindet die Zeile erst mit «Erledigt»', () => {
		const filter = { status: 'ueberfaellig', modulId: 'alle' };
		expect(statusMeldung('Übung 4', 'in-arbeit', filter)).toBe('«Übung 4» ist jetzt «In Arbeit».');
		expect(statusMeldung('Übung 4', 'erledigt', filter)).toBe(
			'«Übung 4» ist jetzt «Erledigt» – zu sehen unter Status «Alle».'
		);
	});
});
