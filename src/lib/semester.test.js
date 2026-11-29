import { describe, it, expect } from 'vitest';
import { semesterWert, vergleicheSemesterNeuesteZuerst } from './semester.js';

describe('semesterWert', () => {
	it('FS liegt im Frühling, HS im Herbst desselben Jahres', () => {
		expect(semesterWert('FS26')).toBe(2026);
		expect(semesterWert('HS26')).toBe(2026.5);
		expect(semesterWert('FS27')).toBe(2027);
	});

	it('gibt bei ungültigem Format 0 zurück (solche Module kommen ans Ende)', () => {
		expect(semesterWert('2026')).toBe(0);
		expect(semesterWert('')).toBe(0);
		expect(semesterWert(undefined)).toBe(0);
	});
});

describe('vergleicheSemesterNeuesteZuerst', () => {
	it('sortiert chronologisch, neuestes zuerst: FS27 > HS26 > FS26', () => {
		const sortiert = ['HS26', 'FS26', 'FS27', 'HS25'].sort(vergleicheSemesterNeuesteZuerst);
		expect(sortiert).toEqual(['FS27', 'HS26', 'FS26', 'HS25']);
	});

	it('als reiner Text sortiert wäre die Reihenfolge falsch (darum diese Funktion)', () => {
		// 'HS26' > 'FS27' als Text, weil 'H' nach 'F' kommt
		expect(['FS27', 'HS26'].sort().reverse()).toEqual(['HS26', 'FS27']);
	});
});
