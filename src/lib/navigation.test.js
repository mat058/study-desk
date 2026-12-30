import { describe, it, expect } from 'vitest';
import { NAV_EINTRAEGE, istAktiv } from './navigation.js';

// Titel der markierten Einträge auf der Seite mit dieser Adresse
function aktive(adresse) {
	const url = new URL(adresse, 'http://localhost');
	return NAV_EINTRAEGE.filter((eintrag) => istAktiv(eintrag, url)).map((eintrag) => eintrag.titel);
}

describe('NAV_EINTRAEGE', () => {
	it('hat die Reihenfolge der Sidebar, Einstellungen zuletzt (10p, D60)', () => {
		expect(NAV_EINTRAEGE.map((eintrag) => eintrag.titel)).toEqual([
			'Dashboard',
			'Termine',
			'Kalender',
			'Module',
			'Lernzeit',
			'Noten',
			'Einstellungen'
		]);
	});
});

describe('istAktiv', () => {
	it('markiert auf jeder Seite genau den passenden Eintrag', () => {
		for (const [adresse, titel] of [
			['/', 'Dashboard'],
			['/abgaben', 'Termine'],
			['/abgaben?ansicht=kanban', 'Termine'],
			['/abgaben?ansicht=unbekannt', 'Termine'],
			['/abgaben?ansicht=kalender', 'Kalender'],
			['/abgaben?modul=abc&ansicht=kalender&monat=2027-03', 'Kalender'],
			['/abgaben/neu', 'Termine'],
			['/abgaben/abc?ansicht=kalender', 'Termine'],
			['/module', 'Module'],
			['/module/', 'Module'],
			['/module/abc/bearbeiten', 'Module'],
			['/lernzeit', 'Lernzeit'],
			['/lernzeit/neu', 'Lernzeit'],
			['/noten', 'Noten'],
			['/noten/nachtragen', 'Noten'],
			['/einstellungen', 'Einstellungen']
		]) {
			expect(aktive(adresse), adresse).toEqual([titel]);
		}
	});

	it('ein ähnlicher Name zählt nicht als Unterseite', () => {
		expect(aktive('/modulex')).toEqual([]);
	});
});
