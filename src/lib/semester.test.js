import { describe, it, expect } from 'vitest';
import {
	semesterWert,
	vergleicheSemesterNeuesteZuerst,
	aktuellesSemester,
	naechstesSemester,
	vorigesSemester,
	semesterOptionen,
	vergangeneSemester
} from './semester.js';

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

describe('aktuellesSemester', () => {
	it('Februar bis Juli ist FS, August bis Dezember HS', () => {
		expect(aktuellesSemester('2026-02-01')).toBe('FS26');
		expect(aktuellesSemester('2026-07-31')).toBe('FS26');
		expect(aktuellesSemester('2026-08-01')).toBe('HS26');
		expect(aktuellesSemester('2026-12-01')).toBe('HS26');
	});

	it('der Januar gehört noch zum HS des Vorjahres', () => {
		expect(aktuellesSemester('2027-01-01')).toBe('HS26');
		expect(aktuellesSemester('2027-01-31')).toBe('HS26');
		expect(aktuellesSemester('2027-02-01')).toBe('FS27');
	});

	it('rechnet über den Jahrhundertwechsel der zwei Ziffern', () => {
		expect(aktuellesSemester('2100-03-01')).toBe('FS00');
	});
});

describe('naechstesSemester / vorigesSemester', () => {
	it('gehen in Halbjahres-Schritten vor und zurück', () => {
		expect(naechstesSemester('FS26')).toBe('HS26');
		expect(naechstesSemester('HS26')).toBe('FS27');
		expect(vorigesSemester('FS27')).toBe('HS26');
		expect(vorigesSemester('HS26')).toBe('FS26');
		expect(vorigesSemester('FS26')).toBe('HS25');
	});
});

describe('semesterOptionen', () => {
	it('liefert voriges, aktuelles und zwei nächste Semester, neuestes zuerst', () => {
		expect(semesterOptionen('HS26')).toEqual(['HS27', 'FS27', 'HS26', 'FS26']);
	});

	it('nimmt ein gespeichertes Semester ausserhalb der Spanne dazu', () => {
		expect(semesterOptionen('HS26', 'HS24')).toEqual(['HS27', 'FS27', 'HS26', 'FS26', 'HS24']);
	});

	it('doppelt ein Semester nicht, das schon in der Liste steht', () => {
		expect(semesterOptionen('HS26', 'FS27')).toEqual(['HS27', 'FS27', 'HS26', 'FS26']);
	});

	it('ignoriert ein ungültiges zusätzliches Semester', () => {
		expect(semesterOptionen('HS26', 'quatsch')).toEqual(['HS27', 'FS27', 'HS26', 'FS26']);
	});
});

describe('vergangeneSemester', () => {
	it('liefert das laufende und die früheren, neuestes zuerst', () => {
		expect(vergangeneSemester('HS26', 4)).toEqual(['HS26', 'FS26', 'HS25', 'FS25']);
	});

	it('behält ein gespeichertes Semester ausserhalb der Spanne', () => {
		expect(vergangeneSemester('HS26', 2, 'HS20')).toEqual(['HS26', 'FS26', 'HS20']);
		expect(vergangeneSemester('HS26', 2, 'FS27')).toEqual(['FS27', 'HS26', 'FS26']);
		expect(vergangeneSemester('HS26', 2, 'quatsch')).toEqual(['HS26', 'FS26']);
	});
});
