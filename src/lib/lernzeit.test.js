import { describe, it, expect } from 'vitest';
import { dauerText, datumMitTag, neusteZuerst, waehlbareModule } from './lernzeit.js';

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
