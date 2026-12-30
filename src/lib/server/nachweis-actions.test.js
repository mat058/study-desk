import { describe, it, expect, beforeEach, vi } from 'vitest';

// Note an einem Leistungsnachweis eintragen und beim Bearbeiten des Moduls behalten (D68).
// Die Datenbank ist ersetzt, die Actions sind echt.

const db = vi.hoisted(() => ({
	getModule: vi.fn(),
	getAlleModule: vi.fn(),
	updateModule: vi.fn(),
	setzeNachweisNote: vi.fn(),
	setzeModulNote: vi.fn()
}));
const setzeFlash = vi.hoisted(() => vi.fn());

vi.mock('#lib/server/db.js', () => ({ default: db }));
vi.mock('#lib/server/flash.js', () => ({ setzeFlash }));
vi.mock('#lib/server/ki-import.js', () => ({ istKiVerfuegbar: () => false }));
vi.mock('#lib/server/import-ablauf.js', () => ({
	uebrigeImporte: vi.fn(),
	leseModulAusPdfs: vi.fn()
}));

const { actions: space } = await import('../../routes/(app)/module/[id]/+page.server.js');
const { actions: bearbeiten } =
	await import('../../routes/(app)/module/[id]/bearbeiten/+page.server.js');

const modul = {
	_id: 'm1',
	name: 'Prototyping',
	kuerzel: 'PT',
	semester: 'HS26',
	leistungsnachweise: [{ name: 'Prüfung', bewertung: 'note', gewichtung: 60, note: 5 }]
};

function ereignis(felder) {
	const formular = new FormData();
	for (const [feld, wert] of Object.entries(felder)) formular.set(feld, wert);
	return {
		request: { formData: async () => formular },
		locals: { user: { id: 'anna' } },
		params: { id: 'm1' },
		cookies: {}
	};
}

describe('Note am Leistungsnachweis', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		db.getModule.mockResolvedValue(modul);
		db.getAlleModule.mockResolvedValue([modul]);
		db.setzeNachweisNote.mockResolvedValue(modul);
		db.updateModule.mockResolvedValue(modul);
	});

	const note = (felder) => space.nachweisNote(ereignis({ index: '0', name: 'Prüfung', ...felder }));

	it('speichert die Note und leitet zur Zeile zurück', async () => {
		await expect(note({ note: '4,5' })).rejects.toMatchObject({
			location: '/module/m1#nachweis-0'
		});
		expect(db.setzeNachweisNote).toHaveBeenCalledWith('anna', 'm1', 0, 'Prüfung', { note: 4.5 });
	});

	it('meldet eine ungültige Note bei der Zeile', async () => {
		const antwort = await note({ note: '9' });
		expect(antwort.status).toBe(400);
		expect(antwort.data).toMatchObject({ nachweis: 0, werte: { note: '9' } });
		expect(db.setzeNachweisNote).not.toHaveBeenCalled();
	});

	it('speichert nichts, wenn die Zeile inzwischen anders heisst', async () => {
		await expect(note({ name: 'Projekt', note: '5' })).rejects.toMatchObject({
			location: '/module/m1'
		});
		expect(db.setzeNachweisNote).not.toHaveBeenCalled();
		expect(setzeFlash).toHaveBeenCalledWith(expect.anything(), 'fehler', expect.any(String));
	});

	it('bleibt beim Bearbeiten des Moduls erhalten, eine Note aus der Anfrage zählt nicht', async () => {
		const formular = {
			name: 'Prototyping',
			kuerzel: 'PT',
			semester: 'HS26',
			ects: '6',
			farbe: '#3b82f6',
			'ln-name-0': 'Schriftliche Prüfung',
			'ln-bewertung-0': 'note',
			'ln-gewichtung-0': '60',
			'ln-alt-0': '0',
			'ln-altname-0': 'Prüfung',
			'ln-note-0': '1'
		};
		await expect(bearbeiten.speichern(ereignis(formular))).rejects.toMatchObject({ status: 303 });
		const [, , gespeichert] = db.updateModule.mock.calls[0];
		expect(gespeichert.leistungsnachweise).toEqual([
			{
				name: 'Schriftliche Prüfung',
				form: '',
				bewertung: 'note',
				gewichtung: 60,
				dauer: '',
				note: 5
			}
		]);
	});

	it('speichert das Modul nicht, wenn ein Nachweis inzwischen anders heisst', async () => {
		const antwort = await bearbeiten.speichern(
			ereignis({
				name: 'Prototyping',
				kuerzel: 'PT',
				semester: 'HS26',
				ects: '6',
				farbe: '#3b82f6',
				'ln-name-0': 'Klausur',
				'ln-bewertung-0': 'note',
				'ln-alt-0': '0',
				'ln-altname-0': 'Klausur'
			})
		);
		expect(antwort.status).toBe(400);
		expect(db.updateModule).not.toHaveBeenCalled();
	});
});

describe('Als Modulnote übernehmen', () => {
	const nachweise = [
		{ name: 'Prüfung', bewertung: 'note', gewichtung: 60, note: 5 },
		{ name: 'Projekt', bewertung: 'note', gewichtung: 40, note: 5.5 }
	];
	const mit = (leistungsnachweise) =>
		db.getModule.mockResolvedValue({ ...modul, leistungsnachweise });

	beforeEach(() => {
		vi.clearAllMocks();
		db.setzeModulNote.mockResolvedValue(modul);
		mit(nachweise);
	});

	const uebernimm = (note) => space.modulnote(ereignis({ note }));

	it('speichert die berechnete Note als Modulnote', async () => {
		await expect(uebernimm('5.2')).rejects.toMatchObject({ location: '/module/m1#modulnote' });
		expect(db.setzeModulNote).toHaveBeenCalledWith('anna', 'm1', 5.2);
	});

	it('ersetzt nur die Modulnote, die der Knopf genannt hat', async () => {
		db.getModule.mockResolvedValue({ ...modul, leistungsnachweise: nachweise, note: 5.5 });
		const veraltet = space.modulnote(ereignis({ note: '5.2', bisher: '5' }));
		await expect(veraltet).rejects.toMatchObject({ location: '/module/m1' });
		expect(db.setzeModulNote).not.toHaveBeenCalled();

		const aktuell = space.modulnote(ereignis({ note: '5.2', bisher: '5.5' }));
		await expect(aktuell).rejects.toMatchObject({ location: '/module/m1#modulnote' });
		expect(db.setzeModulNote).toHaveBeenCalledWith('anna', 'm1', 5.2);
	});

	it('speichert nichts, wenn der gezeigte Wert nicht mehr stimmt', async () => {
		await expect(uebernimm('6')).rejects.toMatchObject({ location: '/module/m1' });
		expect(db.setzeModulNote).not.toHaveBeenCalled();
	});

	it('speichert nichts, solange eine Note fehlt', async () => {
		mit([nachweise[0], { ...nachweise[1], note: '' }]);
		await expect(uebernimm('5')).rejects.toMatchObject({ location: '/module/m1' });
		expect(db.setzeModulNote).not.toHaveBeenCalled();
	});
});
