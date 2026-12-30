import { describe, it, expect } from 'vitest';
import {
	SEMESTER,
	MODULE,
	ABGABEN,
	DEMO_EMAIL,
	DEMO_NAME,
	pruefeDemoPasswort,
	MODULNOTEN,
	NACHGETRAGEN,
	NACHGETRAGEN_ECTS,
	ASSESSMENT_BIS,
	LERNZEITEN,
	NACHWEISE,
	NACHWEIS_NOTEN,
	nachweisFelder
} from './seed-daten.js';
import { notenUebersicht, formatiereSchnitt } from '../src/lib/noten.js';
import {
	pruefeModul,
	pruefeAbgabe,
	pruefeRegistrierung,
	pruefeSession
} from '../src/lib/validierung.js';
import { istKuerzelFrei } from '../src/lib/module.js';
import { datumPlusTage } from '../src/lib/datum.js';

// Das Seed-Skript läuft nur mit Zugangsdaten (Matteo startet es). Dieser Test prüft die Daten
// vorher mit derselben Validierung wie die App, damit der Lauf nicht an einem Tippfehler scheitert.

describe('Seed-Daten', () => {
	it('alle Module sind gültig und haben verschiedene Kürzel', () => {
		const angelegt = [];
		for (const modul of MODULE) {
			const { ok, fehler } = pruefeModul({ ...modul, semester: SEMESTER });
			expect(fehler).toEqual({});
			expect(ok).toBe(true);
			expect(istKuerzelFrei(angelegt, modul.kuerzel, SEMESTER)).toBe(true);
			angelegt.push({ _id: modul.kuerzel, kuerzel: modul.kuerzel, semester: SEMESTER });
		}
	});

	it('alle Abgaben sind gültig und gehören zu einem Seed-Modul', () => {
		const kuerzel = MODULE.map((modul) => modul.kuerzel);
		for (const abgabe of ABGABEN) {
			expect(kuerzel).toContain(abgabe.kuerzel);
			const { ok, fehler } = pruefeAbgabe({
				...abgabe,
				moduleId: 'beliebig',
				datum: datumPlusTage('2026-12-01', abgabe.tage)
			});
			expect(fehler).toEqual({});
			expect(ok).toBe(true);
		}
	});

	it('Titel + Modul sind eindeutig (Duplikat-Schutz beim zweiten Lauf)', () => {
		const schluessel = ABGABEN.map((abgabe) => `${abgabe.kuerzel}|${abgabe.titel}`);
		expect(new Set(schluessel).size).toBe(schluessel.length);
	});

	it('enthält überfällige, heutige und erledigte Abgaben', () => {
		expect(ABGABEN.some((a) => a.tage < 0 && a.status !== 'erledigt')).toBe(true);
		expect(ABGABEN.some((a) => a.tage === 0)).toBe(true);
		expect(ABGABEN.some((a) => a.status === 'erledigt')).toBe(true);
	});
});

describe('Demo-Konto', () => {
	it('Name und E-Mail sind gültig, die Domain ist reserviert (.example)', () => {
		const { ok } = pruefeRegistrierung({
			name: DEMO_NAME,
			email: DEMO_EMAIL,
			passwort: 'Ein-gutes-Demo-Passwort',
			passwortWiederholung: 'Ein-gutes-Demo-Passwort'
		});
		expect(ok).toBe(true);
		expect(pruefeDemoPasswort('Ein-gutes-Demo-Passwort')).toBeNull();
		expect(DEMO_EMAIL.endsWith('.example')).toBe(true);
		expect(DEMO_NAME).not.toBe('');
	});

	it('lehnt ein fehlendes oder zu kurzes Passwort ab', () => {
		expect(pruefeDemoPasswort(undefined)).toBe('Bitte ein Passwort eingeben.');
		expect(pruefeDemoPasswort('kurz')).toMatch(/mindestens 8 Zeichen/);
	});
});

describe('Seed-Noten', () => {
	it('ergeben die Zahlen aus dem Mockup M20', () => {
		const module = MODULE.map((m) => ({ ...m, semester: SEMESTER, note: MODULNOTEN[m.kuerzel] }));
		for (const [semester, liste] of Object.entries(NACHGETRAGEN)) {
			for (const [name, note] of liste) {
				module.push({ name, note, semester, ects: NACHGETRAGEN_ECTS, nurNote: true });
			}
		}
		const u = notenUebersicht(module, ASSESSMENT_BIS, SEMESTER);
		expect(formatiereSchnitt(u.gesamt.schnitt)).toBe('4.65');
		expect(u.gesamt.ects).toBe(72);
		expect(u.semester.map((s) => formatiereSchnitt(s.schnitt))).toEqual(['4.38', '4.60', '4.80']);
		expect(u.minus.wert).toBe(3);
	});
});

describe('Lernzeiten im Seed (US-34)', () => {
	it('alle Sessions sind gültig und gehören zu einem Seed-Modul', () => {
		const kuerzel = MODULE.map((modul) => modul.kuerzel);
		for (const session of LERNZEITEN) {
			expect(session.tage).toBeLessThanOrEqual(0);
			const { fehler } = pruefeSession(
				{
					moduleId: session.kuerzel,
					datum: datumPlusTage('2026-12-30', session.tage),
					minuten: String(session.minuten % 60),
					stunden: String(Math.floor(session.minuten / 60)),
					notiz: session.notiz
				},
				{ modulIds: kuerzel, heute: '2026-12-30' }
			);
			expect(fehler).toEqual({});
		}
	});
});

describe('Leistungsnachweise im Seed (D68)', () => {
	const gelesen = (kuerzel) => {
		const modul = MODULE.find((m) => m.kuerzel === kuerzel);
		return pruefeModul({ ...modul, semester: SEMESTER, ...nachweisFelder(NACHWEISE[kuerzel]) });
	};

	it('sind gültig und ergeben je Modul 100 %', () => {
		for (const [kuerzel, liste] of Object.entries(NACHWEISE)) {
			const { fehler, werte } = gelesen(kuerzel);
			expect(fehler).toEqual({});
			expect(werte.leistungsnachweise).toHaveLength(liste.length);
			const summe = werte.leistungsnachweise.reduce((s, n) => s + (n.gewichtung || 0), 0);
			expect(summe).toBe(100);
		}
	});

	it('die Noten gehören zu einem benoteten Nachweis', () => {
		for (const { kuerzel, index } of NACHWEIS_NOTEN) {
			expect(gelesen(kuerzel).werte.leistungsnachweise[index].bewertung).toBe('note');
		}
	});
});
