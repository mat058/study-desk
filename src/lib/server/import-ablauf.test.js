import { describe, it, expect, beforeEach, vi } from 'vitest';

const db = vi.hoisted(() => ({
	countImporte: vi.fn(),
	reserviereImport: vi.fn(),
	gibImportZurueck: vi.fn(),
	createModule: vi.fn(),
	createDeadlines: vi.fn(),
	deleteModule: vi.fn()
}));
vi.mock('#lib/server/db.js', () => ({ default: db }));

const { mitImportLimit, uebrigeImporte, speichereModulMitTerminen } =
	await import('./import-ablauf.js');

beforeEach(() => vi.resetAllMocks());

describe('mitImportLimit', () => {
	it('reserviert vor dem Lesen und gibt die Daten zurück', async () => {
		const lesen = vi.fn(async () => ({ ok: true, daten: 'x' }));
		expect(await mitImportLimit('anna', lesen)).toMatchObject({ daten: 'x' });
		expect(db.reserviereImport.mock.invocationCallOrder[0]).toBeLessThan(
			lesen.mock.invocationCallOrder[0]
		);
		expect(db.gibImportZurueck).not.toHaveBeenCalled();
	});

	it('am Limit wird nicht gelesen', async () => {
		db.reserviereImport.mockResolvedValue('limit-konto');
		const lesen = vi.fn();
		expect(await mitImportLimit('anna', lesen)).toEqual({ status: 429, grund: 'limit-konto' });
		expect(lesen).not.toHaveBeenCalled();
	});

	it.each([
		['nicht-verfuegbar', true, 503, 1],
		['zu-lang', true, 400, 1],
		['nicht-verfuegbar', false, 503, 0]
	])('%s (zurückzählen: %s)', async (grund, zurueckzaehlen, status, aufrufe) => {
		const lesen = async () => ({ ok: false, grund, zurueckzaehlen });
		expect(await mitImportLimit('anna', lesen)).toEqual({ status, grund });
		expect(db.gibImportZurueck).toHaveBeenCalledTimes(aufrufe);
	});

	it('uebrigeImporte wird nie negativ', async () => {
		db.countImporte.mockResolvedValue(25);
		expect(await uebrigeImporte('anna')).toBe(0);
	});
});

describe('speichereModulMitTerminen', () => {
	const modul = { _id: 'm1', kuerzel: 'DA' };

	beforeEach(() => db.createModule.mockResolvedValue(modul));

	it('legt zuerst das Modul an, dann die Termine', async () => {
		db.createDeadlines.mockResolvedValue(2);
		expect(await speichereModulMitTerminen('anna', { name: 'x' }, [1, 2])).toEqual({
			modul,
			anzahl: 2
		});
		expect(db.createDeadlines).toHaveBeenCalledWith('anna', 'm1', [1, 2]);
		expect(db.deleteModule).not.toHaveBeenCalled();
	});

	it('scheitern die Termine, wird das Modul wieder gelöscht', async () => {
		db.createDeadlines.mockRejectedValue(new Error('weg'));
		await expect(speichereModulMitTerminen('anna', {}, [1])).rejects.toThrow('weg');
		expect(db.deleteModule).toHaveBeenCalledWith('anna', 'm1');
	});

	it('gilt auch, wenn createDeadlines das Modul nicht findet', async () => {
		db.createDeadlines.mockResolvedValue(null);
		await expect(speichereModulMitTerminen('anna', {}, [1])).rejects.toThrow();
		expect(db.deleteModule).toHaveBeenCalledWith('anna', 'm1');
	});
});
