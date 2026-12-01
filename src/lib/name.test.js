import { describe, it, expect } from 'vitest';
import { initialen, vorname } from './name.js';

describe('initialen', () => {
	it('nimmt den ersten Buchstaben von Vor- und Nachname', () => {
		expect(initialen('Max Muster')).toBe('MM');
		expect(initialen('anna maria keller')).toBe('AK');
	});

	it('kommt mit einem einzelnen Namen und Leerzeichen zurecht', () => {
		expect(initialen('Max')).toBe('M');
		expect(initialen('  Max   Muster  ')).toBe('MM');
	});

	it('gibt «?» zurück, wenn kein Name da ist', () => {
		expect(initialen('')).toBe('?');
		expect(initialen(undefined)).toBe('?');
	});
});

describe('vorname', () => {
	it('nimmt das erste Wort des Namens', () => {
		expect(vorname('Matteo Rotzer')).toBe('Matteo');
		expect(vorname('  Anna Maria Keller ')).toBe('Anna');
		expect(vorname('Max')).toBe('Max');
	});

	it('gibt einen leeren Text zurück, wenn kein Name da ist', () => {
		expect(vorname('')).toBe('');
		expect(vorname(undefined)).toBe('');
	});
});
