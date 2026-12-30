import { describe, it, expect, beforeEach, vi } from 'vitest';

// Prüft die Karte «Lernzeit diese Woche» auf dem Dashboard (10s, US-35). Die Datenbank ist ersetzt.

const db = vi.hoisted(() => ({
	getAlleModule: vi.fn(),
	getDeadlines: vi.fn(),
	getLernzeiten: vi.fn(),
	getKontoEinstellungen: vi.fn()
}));

vi.mock('#lib/server/db.js', () => ({ default: db }));

const { load } = await import('../../routes/(app)/+page.server.js');

const modul = { _id: 'm1', name: 'Mathe', kuerzel: 'MA', semester: 'HS26' };
const session = (datum, minuten) => ({ moduleId: 'm1', datum, minuten });
const lade = async () => (await load({ locals: { user: { id: 'anna' } } })).lernzeit;

describe('Dashboard: Lernzeit diese Woche', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		// Mittwoch, 30.12.2026; die Woche beginnt am Montag, 28.12.
		vi.setSystemTime(new Date('2026-12-30T12:00:00Z'));
		db.getAlleModule.mockResolvedValue([modul]);
		db.getDeadlines.mockResolvedValue([]);
		db.getLernzeiten.mockResolvedValue([session('2026-12-28', 150), session('2026-12-27', 999)]);
		db.getKontoEinstellungen.mockResolvedValue({ wochenzielStunden: 10 });
		return () => vi.useRealTimers();
	});

	it('zählt nur die laufende Woche und misst sie am Ziel', async () => {
		expect(await lade()).toEqual({ total: '2 h 30 min', ziel: { stunden: 10, prozent: 25 } });
		expect(db.getLernzeiten).toHaveBeenCalledWith('anna');
	});

	it('ohne Ziel nur das Total', async () => {
		db.getKontoEinstellungen.mockResolvedValue({ wochenzielStunden: null });
		expect(await lade()).toEqual({ total: '2 h 30 min', ziel: null });
	});

	it('steht auch ohne Module und ohne Sessions da, damit es immer fünf Blöcke sind (D66)', async () => {
		db.getAlleModule.mockResolvedValue([]);
		db.getLernzeiten.mockResolvedValue([]);
		db.getKontoEinstellungen.mockResolvedValue({ wochenzielStunden: null });
		expect(await lade()).toEqual({ total: '0 h', ziel: null });
	});
});
