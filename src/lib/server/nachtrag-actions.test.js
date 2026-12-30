import { describe, it, expect, beforeEach, vi } from 'vitest';

// Prüft, dass beide Formulare eines normalen Moduls ein schon nachgetragenes Modul ablehnen (#110)
// und dabei nichts speichern. Die Datenbank und alles rund um PDFs sind ersetzt.

const db = vi.hoisted(() => ({
	getAlleModule: vi.fn(),
	createModule: vi.fn(),
	updateModule: vi.fn(),
	createNotenModule: vi.fn(),
	getAssessmentBis: vi.fn(),
	setzeAssessmentBis: vi.fn()
}));

vi.mock('#lib/server/db.js', () => ({ default: db }));
vi.mock('#lib/server/flash.js', () => ({ setzeFlash: vi.fn() }));
vi.mock('#lib/server/ki-import.js', () => ({ istKiVerfuegbar: () => false }));
vi.mock('#lib/server/import-ablauf.js', () => ({
	uebrigeImporte: vi.fn(),
	leseModulAusPdfs: vi.fn(),
	speichereModulMitTerminen: vi.fn()
}));

const { actions: neu } = await import('../../routes/(app)/module/neu/+page.server.js');
const { actions: bearbeiten } =
	await import('../../routes/(app)/module/[id]/bearbeiten/+page.server.js');
const { actions: nachtragen } = await import('../../routes/(app)/noten/nachtragen/+page.server.js');
const { DEMO_EMAIL } = await import('#lib/demo.js');
const { speichereModulMitTerminen } = await import('#lib/server/import-ablauf.js');

const MELDUNG = '«Recht» ist im FS26 schon nachgetragen. Lösche den Nachtrag zuerst unter «Noten».';

// Ein abgeschicktes Modul-Formular mit den Pflichtfeldern
function ereignis(id) {
	const formular = new FormData();
	const felder = { name: 'Recht', kuerzel: 'RE', semester: 'FS26', ects: '6', farbe: '#3b82f6' };
	for (const [feld, wert] of Object.entries(felder)) formular.set(feld, wert);
	return {
		request: { formData: async () => formular },
		locals: { user: { id: 'anna' } },
		params: { id },
		cookies: {}
	};
}

describe('Nachtrag beim Anlegen und Bearbeiten (#110)', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		db.getAlleModule.mockResolvedValue([
			{ _id: '1', name: 'Recht', semester: 'FS26', nurNote: true },
			{ _id: '2', name: 'Prototyping', kuerzel: 'PT', semester: 'HS26' }
		]);
	});

	it('module/neu meldet den Fehler beim Namen und speichert nichts', async () => {
		const antwort = await neu.speichern(ereignis());
		expect(antwort.status).toBe(400);
		expect(antwort.data.fehler.name).toBe(MELDUNG);
		expect(speichereModulMitTerminen).not.toHaveBeenCalled();
	});

	it('Bearbeiten meldet den Fehler beim Namen und ändert nichts', async () => {
		const antwort = await bearbeiten.speichern(ereignis('2'));
		expect(antwort.status).toBe(400);
		expect(antwort.data.fehler.name).toBe(MELDUNG);
		expect(db.updateModule).not.toHaveBeenCalled();
	});
});

describe('«Assessment bis und mit» beim Nachtragen (D63)', () => {
	async function speichere(assessmentBis, email = 'anna@example.com') {
		const formular = new FormData();
		const felder = { semester: 'FS25', 'name-0': 'Mathe', 'ects-0': '6', 'note-0': '5' };
		for (const [feld, wert] of Object.entries({ ...felder, assessmentBis })) {
			formular.set(feld, wert);
		}
		const ereignis = {
			request: { formData: async () => formular },
			locals: { user: { id: 'anna', email } },
			cookies: {}
		};
		await expect(nachtragen.speichern(ereignis)).rejects.toMatchObject({ status: 303 });
	}

	beforeEach(() => {
		vi.clearAllMocks();
		db.getAlleModule.mockResolvedValue([]);
		db.createNotenModule.mockResolvedValue(1);
		db.getAssessmentBis.mockResolvedValue('');
	});

	it('setzt die Angabe, solange noch keine da ist', async () => {
		await speichere('FS26');
		expect(db.setzeAssessmentBis).toHaveBeenCalledWith('anna', 'FS26');
	});

	it.each([
		['ein leeres Feld', '', '', undefined],
		['eine schon gespeicherte Angabe', 'FS27', 'FS26', undefined],
		['das Demo-Konto', 'FS26', '', DEMO_EMAIL]
	])('überschreibt nichts: %s', async (_fall, neu, gespeichert, email) => {
		db.getAssessmentBis.mockResolvedValue(gespeichert);
		await speichere(neu, email);
		expect(db.setzeAssessmentBis).not.toHaveBeenCalled();
	});
});
