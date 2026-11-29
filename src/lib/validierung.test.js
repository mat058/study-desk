import { describe, it, expect } from 'vitest';
import { pruefeModul, pruefeAbgabe } from './validierung.js';

// Gültige Beispieldaten; die Tests ändern jeweils nur ein Feld
const gueltigesModul = {
	name: 'Prototyping',
	kuerzel: 'PT',
	semester: 'HS26',
	ects: '6',
	dozierende: 'B. Kühnis',
	farbe: '#3b82f6'
};

const gueltigeAbgabe = {
	moduleId: '674a1b2c3d4e5f6a7b8c9d0e',
	titel: 'Zwischenabgabe',
	typ: 'abgabe',
	datum: '2026-12-13',
	zeit: '18:00',
	prioritaet: 'hoch',
	status: 'offen',
	notiz: ''
};

describe('pruefeModul', () => {
	it('akzeptiert gültige Daten und wandelt ECTS in eine Zahl um', () => {
		const ergebnis = pruefeModul(gueltigesModul);
		expect(ergebnis.ok).toBe(true);
		expect(ergebnis.fehler).toEqual({});
		expect(ergebnis.werte.ects).toBe(6);
	});

	it('trimmt Texte und schreibt das Semester gross', () => {
		const ergebnis = pruefeModul({ ...gueltigesModul, name: '  Prototyping  ', semester: 'hs26' });
		expect(ergebnis.werte.name).toBe('Prototyping');
		expect(ergebnis.werte.semester).toBe('HS26');
	});

	it('Dozierende sind optional', () => {
		expect(pruefeModul({ ...gueltigesModul, dozierende: '' }).ok).toBe(true);
	});

	it('meldet Pflichtfelder, die fehlen', () => {
		const ergebnis = pruefeModul({});
		expect(ergebnis.ok).toBe(false);
		expect(Object.keys(ergebnis.fehler).sort()).toEqual([
			'ects',
			'farbe',
			'kuerzel',
			'name',
			'semester'
		]);
	});

	it('nur Leerzeichen zählen als leer', () => {
		expect(pruefeModul({ ...gueltigesModul, name: '   ' }).fehler.name).toBeDefined();
	});

	it('prüft die Textlängen', () => {
		expect(pruefeModul({ ...gueltigesModul, name: 'x'.repeat(100) }).ok).toBe(true);
		expect(pruefeModul({ ...gueltigesModul, name: 'x'.repeat(101) }).fehler.name).toBeDefined();
		expect(
			pruefeModul({ ...gueltigesModul, kuerzel: 'x'.repeat(11) }).fehler.kuerzel
		).toBeDefined();
		expect(
			pruefeModul({ ...gueltigesModul, dozierende: 'x'.repeat(201) }).fehler.dozierende
		).toBeDefined();
	});

	it('akzeptiert HS und FS, lehnt andere Semester ab', () => {
		expect(pruefeModul({ ...gueltigesModul, semester: 'FS27' }).ok).toBe(true);
		for (const falsch of ['2026', 'HS2026', 'WS26', 'HS6', '']) {
			expect(pruefeModul({ ...gueltigesModul, semester: falsch }).fehler.semester).toBeDefined();
		}
	});

	it('ECTS: nur ganze Zahlen von 1 bis 30', () => {
		expect(pruefeModul({ ...gueltigesModul, ects: '1' }).ok).toBe(true);
		expect(pruefeModul({ ...gueltigesModul, ects: '30' }).ok).toBe(true);
		for (const falsch of ['0', '31', '-3', '2.5', 'abc', '']) {
			expect(pruefeModul({ ...gueltigesModul, ects: falsch }).fehler.ects).toBeDefined();
		}
	});

	it('ECTS darf auch als Zahl ankommen', () => {
		expect(pruefeModul({ ...gueltigesModul, ects: 6 }).werte.ects).toBe(6);
	});

	it('lehnt Farben ausserhalb der Liste ab', () => {
		expect(pruefeModul({ ...gueltigesModul, farbe: '#000000' }).fehler.farbe).toBeDefined();
	});

	it('behandelt Werte, die kein Text sind, als leer', () => {
		const ergebnis = pruefeModul({ ...gueltigesModul, name: { $ne: '' } });
		expect(ergebnis.fehler.name).toBeDefined();
	});
});

describe('pruefeAbgabe', () => {
	it('akzeptiert gültige Daten', () => {
		const ergebnis = pruefeAbgabe(gueltigeAbgabe);
		expect(ergebnis.ok).toBe(true);
		expect(ergebnis.fehler).toEqual({});
	});

	it('setzt Standardwerte für leere optionale Felder', () => {
		const ergebnis = pruefeAbgabe({
			moduleId: gueltigeAbgabe.moduleId,
			titel: 'Test',
			datum: '2026-12-13'
		});
		expect(ergebnis.ok).toBe(true);
		expect(ergebnis.werte).toMatchObject({
			typ: 'abgabe',
			zeit: '23:59',
			prioritaet: 'mittel',
			status: 'offen',
			notiz: ''
		});
	});

	it('meldet Modul, Titel und Datum als Pflichtfelder', () => {
		const ergebnis = pruefeAbgabe({});
		expect(ergebnis.ok).toBe(false);
		expect(Object.keys(ergebnis.fehler).sort()).toEqual(['datum', 'moduleId', 'titel']);
	});

	it('prüft die Titel-Länge', () => {
		expect(pruefeAbgabe({ ...gueltigeAbgabe, titel: 'x'.repeat(120) }).ok).toBe(true);
		expect(pruefeAbgabe({ ...gueltigeAbgabe, titel: 'x'.repeat(121) }).fehler.titel).toBeDefined();
	});

	it('lehnt Daten ab, die es nicht gibt', () => {
		for (const falsch of ['2026-02-30', '13.12.2026', 'morgen']) {
			expect(pruefeAbgabe({ ...gueltigeAbgabe, datum: falsch }).fehler.datum).toBeDefined();
		}
	});

	it('Uhrzeit: 00:00 und 23:59 gehen, 24:00 und 9:00 nicht', () => {
		expect(pruefeAbgabe({ ...gueltigeAbgabe, zeit: '00:00' }).ok).toBe(true);
		expect(pruefeAbgabe({ ...gueltigeAbgabe, zeit: '23:59' }).ok).toBe(true);
		for (const falsch of ['24:00', '9:00', '12:60', '12-30']) {
			expect(pruefeAbgabe({ ...gueltigeAbgabe, zeit: falsch }).fehler.zeit).toBeDefined();
		}
	});

	it('lehnt Typ, Priorität und Status ausserhalb der Listen ab', () => {
		expect(pruefeAbgabe({ ...gueltigeAbgabe, typ: 'quiz' }).fehler.typ).toBeDefined();
		expect(
			pruefeAbgabe({ ...gueltigeAbgabe, prioritaet: 'extrem' }).fehler.prioritaet
		).toBeDefined();
		expect(pruefeAbgabe({ ...gueltigeAbgabe, status: 'fertig' }).fehler.status).toBeDefined();
	});

	it('akzeptiert alle Status-Werte', () => {
		for (const status of ['offen', 'in-arbeit', 'erledigt']) {
			expect(pruefeAbgabe({ ...gueltigeAbgabe, status }).ok).toBe(true);
		}
	});

	it('begrenzt die Notiz auf 2000 Zeichen', () => {
		expect(pruefeAbgabe({ ...gueltigeAbgabe, notiz: 'x'.repeat(2000) }).ok).toBe(true);
		expect(pruefeAbgabe({ ...gueltigeAbgabe, notiz: 'x'.repeat(2001) }).fehler.notiz).toBeDefined();
	});

	it('gibt bei Fehlern trotzdem die bereinigten Werte zurück (zum Befüllen des Formulars)', () => {
		const ergebnis = pruefeAbgabe({ ...gueltigeAbgabe, titel: '', notiz: '  Hinweis ' });
		expect(ergebnis.ok).toBe(false);
		expect(ergebnis.werte.notiz).toBe('Hinweis');
		expect(ergebnis.werte.datum).toBe('2026-12-13');
	});
});
