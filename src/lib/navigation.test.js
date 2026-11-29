import { describe, it, expect } from 'vitest';
import { NAV_EINTRAEGE, istAktiv, initialen } from './navigation.js';

describe('istAktiv', () => {
	it('Dashboard ist nur auf der Startseite aktiv', () => {
		expect(istAktiv('/', '/')).toBe(true);
		expect(istAktiv('/', '/abgaben')).toBe(false);
		expect(istAktiv('/', '/module/123')).toBe(false);
	});

	it('ein Bereich ist auf seiner eigenen Seite aktiv', () => {
		expect(istAktiv('/abgaben', '/abgaben')).toBe(true);
		expect(istAktiv('/module', '/module')).toBe(true);
	});

	it('ein Bereich bleibt auf Unterseiten aktiv (Befund 2a)', () => {
		expect(istAktiv('/module', '/module/123')).toBe(true);
		expect(istAktiv('/module', '/module/123/bearbeiten')).toBe(true);
		expect(istAktiv('/abgaben', '/abgaben/neu')).toBe(true);
		expect(istAktiv('/module', '/module/')).toBe(true);
	});

	it('ein ähnlicher Name zählt nicht als Unterseite', () => {
		expect(istAktiv('/module', '/modulex')).toBe(false);
		expect(istAktiv('/abgaben', '/module')).toBe(false);
	});

	it('auf jeder Seite ist genau ein Eintrag der Sidebar aktiv', () => {
		for (const pfad of ['/', '/abgaben', '/abgaben/neu', '/module', '/module/abc']) {
			const aktive = NAV_EINTRAEGE.filter((eintrag) => istAktiv(eintrag.pfad, pfad));
			expect(aktive).toHaveLength(1);
		}
	});
});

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
