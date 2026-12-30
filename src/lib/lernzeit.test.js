import { describe, it, expect } from 'vitest';
import {
	dauerText,
	datumMitTag,
	neusteZuerst,
	waehlbareModule,
	wochenSummen,
	zielProzent,
	timerDauerMs,
	uhrText,
	korrekturWerte
} from './lernzeit.js';

describe('dauerText', () => {
	it('schreibt Stunden und zweistellige Minuten wie im Mockup M11', () => {
		expect(dauerText(0)).toBe('0 h');
		expect(dauerText(50)).toBe('0 h 50 min');
		expect(dauerText(60)).toBe('1 h 00 min');
		expect(dauerText(380)).toBe('6 h 20 min');
	});
});

describe('datumMitTag', () => {
	const jetzt = new Date('2026-12-30T12:00:00Z');

	it('zeigt Wochentag, Tag und Monat', () => {
		expect(datumMitTag('2026-12-27', jetzt)).toBe('So 27.12.');
		expect(datumMitTag('2026-12-28', jetzt)).toBe('Mo 28.12.');
	});

	it('nennt das Jahr, wenn es nicht das laufende ist', () => {
		expect(datumMitTag('2025-12-31', jetzt)).toBe('Mi 31.12.25');
	});
});

describe('neusteZuerst', () => {
	it('sortiert nach Datum, am selben Tag nach Erfassung, und lässt die Eingabe stehen', () => {
		const liste = [
			{ datum: '2026-12-28', createdAt: new Date(1), notiz: 'a' },
			{ datum: '2026-12-29', createdAt: new Date(2), notiz: 'b' },
			{ datum: '2026-12-28', createdAt: new Date(3), notiz: 'c' }
		];
		expect(neusteZuerst(liste).map((s) => s.notiz)).toEqual(['b', 'c', 'a']);
		expect(liste[0].notiz).toBe('a');
	});
});

describe('waehlbareModule', () => {
	const module = [
		{ _id: 'a', semester: 'HS26' },
		{ _id: 'b', semester: 'FS26' },
		{ _id: 'c', semester: 'FS26' }
	];

	it('nur das laufende Semester, dazu das gespeicherte Modul', () => {
		expect(waehlbareModule(module, 'HS26').map((m) => m._id)).toEqual(['a']);
		expect(waehlbareModule(module, 'HS26', 'c').map((m) => m._id)).toEqual(['a', 'c']);
	});
});

describe('wochenSummen (US-35)', () => {
	const module = [
		{ _id: 'a', kuerzel: 'PT' },
		{ _id: 'b', kuerzel: 'MA' },
		{ _id: 'c', kuerzel: 'EN' }
	];
	const session = (moduleId, datum, minuten) => ({ moduleId, datum, minuten });
	const sessions = [
		session('a', '2026-12-28', 100), // Montag
		session('a', '2027-01-03', 60), // Sonntag
		session('b', '2026-12-30', 80),
		session('a', '2026-12-27', 500), // Sonntag der Vorwoche
		session('a', '2027-01-04', 500) // Montag danach
	];
	// Sonntag, 3.1.2027, 23:30 in Zürich
	const sonntagabend = new Date('2027-01-03T22:30:00Z');

	it('zählt Montag bis Sonntag, auch über den Jahreswechsel', () => {
		const { total, zeilen } = wochenSummen(sessions, module, sonntagabend);
		expect(total).toBe(240);
		expect(zeilen.map((z) => [z.modul.kuerzel, z.minuten, z.anteil])).toEqual([
			['PT', 160, 1],
			['MA', 80, 0.5],
			['EN', 0, 0]
		]);
	});

	it('beginnt nach Mitternacht (Zürich) die neue Woche', () => {
		const montag = new Date('2027-01-03T23:30:00Z'); // 4.1., 00:30 in Zürich
		expect(wochenSummen(sessions, module, montag).total).toBe(500);
	});

	it('ohne Sessions bleiben alle Balken leer', () => {
		expect(wochenSummen([], module, sonntagabend).zeilen.every((z) => z.anteil === 0)).toBe(true);
	});
});

describe('zielProzent', () => {
	it('ohne Ziel keine Zahl, sonst gerundet und auch über 100', () => {
		expect(zielProzent(300, null)).toBeNull();
		expect(zielProzent(380, 10)).toBe(63);
		expect(zielProzent(900, 10)).toBe(150);
	});
});

describe('Timer (US-33)', () => {
	const start = new Date('2026-12-30T13:05:00Z');
	const nach = (sekunden) => new Date(start.getTime() + sekunden * 1000);

	it('zählt die laufende Zeit zur bisherigen dazu', () => {
		expect(timerDauerMs({ bisherMs: 5000, laeuftSeit: start }, nach(10))).toBe(15000);
	});

	it('steht pausiert still', () => {
		expect(timerDauerMs({ bisherMs: 5000, laeuftSeit: null }, nach(999))).toBe(5000);
	});

	it('zeigt die Uhr wie im Mockup, auch über 24 Stunden', () => {
		expect(uhrText(0)).toBe('00:00:00');
		expect(uhrText((42 * 60 + 18) * 1000 + 999)).toBe('00:42:18');
		expect(uhrText(25 * 60 * 60 * 1000)).toBe('25:00:00');
	});

	it('verlangt ab 12 Stunden eine Korrektur, vorausgefüllt und höchstens 24 h', () => {
		const stunde = 60 * 60 * 1000;
		expect(korrekturWerte(12 * stunde - 1)).toBeNull();
		expect(korrekturWerte(12.5 * stunde)).toEqual({ stunden: '12', minuten: '30' });
		expect(korrekturWerte(40 * stunde)).toEqual({ stunden: '24', minuten: '0' });
	});
});
