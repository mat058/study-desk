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
const ki = vi.hoisted(() => ({ istKiVerfuegbar: vi.fn(), leseModulPdfs: vi.fn() }));
vi.mock('#lib/server/ki-import.js', () => ki);

const { mitImportLimit, uebrigeImporte, speichereModulMitTerminen, leseModulAusPdfs } =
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

	it('zählt pro Monat, nicht pro Semester (D67)', async () => {
		db.countImporte.mockResolvedValue(3);
		expect(await uebrigeImporte('anna')).toBe(17);
		expect(db.countImporte).toHaveBeenCalledWith('anna', expect.stringMatching(/^\d{4}-\d{2}$/));
	});

	it('uebrigeImporte wird nie negativ', async () => {
		db.countImporte.mockResolvedValue(25);
		expect(await uebrigeImporte('anna')).toBe(0);
	});
});

describe('leseModulAusPdfs', () => {
	const formular = (inhalt = '%PDF-1.7') => {
		const daten = new FormData();
		daten.append('programm', new File([inhalt], 'p.pdf', { type: 'application/pdf' }));
		return daten;
	};
	const antwort = (erkannt) => ({
		ok: true,
		daten: {
			erkannt,
			modul: { name: 'Data Analytics', modulcode: 'w.BA.XX.3DA-WIN.XX' },
			leistungsnachweise: [],
			eintraege: []
		}
	});

	beforeEach(() => ki.istKiVerfuegbar.mockReturnValue(true));

	it('schickt nur die vorhandene Datei und bereinigt die Antwort', async () => {
		ki.leseModulPdfs.mockResolvedValue(antwort(true));
		const ergebnis = await leseModulAusPdfs('anna', formular(), 'HS26');
		expect(ergebnis.modul).toMatchObject({ name: 'Data Analytics', kuerzel: 'DA' });
		expect(ki.leseModulPdfs).toHaveBeenCalledWith(
			{ beschreibung: undefined, programm: Buffer.from('%PDF-1.7').toString('base64') },
			'HS26'
		);
	});

	it('eine falsche Datei kostet keinen Import', async () => {
		const ergebnis = await leseModulAusPdfs('anna', formular('GIF89a'), 'HS26');
		expect(ergebnis).toEqual({ status: 400, grund: 'kein-pdf' });
		expect(db.reserviereImport).not.toHaveBeenCalled();
	});

	it('meldet ein PDF, das kein Modul beschreibt', async () => {
		ki.leseModulPdfs.mockResolvedValue(antwort(false));
		expect(await leseModulAusPdfs('anna', formular(), 'HS26')).toEqual({
			status: 400,
			grund: 'keine-modulunterlagen'
		});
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

	it('scheitert auch das Löschen, bleibt der erste Fehler sichtbar', async () => {
		db.createDeadlines.mockRejectedValue(new Error('weg'));
		db.deleteModule.mockRejectedValue(new Error('immer noch weg'));
		vi.spyOn(console, 'error').mockImplementation(() => {});
		await expect(speichereModulMitTerminen('anna', {}, [1])).rejects.toThrow(/^weg$/);
		expect(console.error).toHaveBeenCalled();
	});
});
