import { describe, it, expect, vi, beforeEach } from 'vitest';

// «Termin bearbeiten»: Die ganze Woche bleibt nur, solange Datum, Uhrzeit und Typ gleich sind (D67).
const db = {
	getDeadline: vi.fn(),
	getModules: vi.fn(),
	updateDeadline: vi.fn()
};
vi.mock('#lib/server/db.js', () => ({ default: db }));
vi.mock('#lib/server/flash.js', () => ({ setzeFlash: vi.fn() }));

const { actions } = await import('../../routes/(app)/abgaben/[id]/+page.server.js');

const gespeichert = {
	_id: 't1',
	titel: 'P',
	typ: 'praesenz',
	datum: '2026-11-06',
	zeit: '23:59',
	ganzeWoche: true
};

async function speichere(felder) {
	const formular = new FormData();
	const eingaben = {
		moduleId: 'm1',
		titel: 'P',
		typ: 'praesenz',
		terminArt: 'datum',
		datum: '2026-11-06',
		...felder
	};
	for (const [name, wert] of Object.entries(eingaben)) formular.set(name, wert);
	await expect(
		actions.speichern({
			request: { formData: async () => formular },
			locals: { user: { id: 'anna' } },
			cookies: {},
			params: { id: 't1' },
			url: new URL('http://localhost/abgaben/t1')
		})
	).rejects.toMatchObject({ status: 303 });
	return db.updateDeadline.mock.calls[0][2];
}

beforeEach(() => {
	vi.clearAllMocks();
	db.getModules.mockResolvedValue([]);
	db.getDeadline.mockResolvedValue(gespeichert);
	db.updateDeadline.mockImplementation(async (_user, _id, werte) => ({ ...gespeichert, ...werte }));
});

describe('speichern bei ganzer Woche', () => {
	it('bleibt, wenn nur Titel oder Ort ändern', async () => {
		expect((await speichere({ titel: 'Neu', ort: 'TH 331' })).ganzeWoche).toBe(true);
	});

	it.each([
		['Datum geändert', { datum: '2026-11-03' }],
		['Datum geleert', { datum: '' }],
		['Uhrzeit eingetragen (nur der Freitag)', { zeit: '09:15' }],
		['Typ gewechselt', { typ: 'abgabe' }],
		['nur noch Monat', { terminArt: 'monat', datum: '', monat: '11', jahr: '2026' }]
	])('%s: fällt weg', async (_name, felder) => {
		expect((await speichere(felder)).ganzeWoche).toBe(false);
	});

	it('kommt bei einem alten Termin nicht dazu', async () => {
		db.getDeadline.mockResolvedValue({ ...gespeichert, ganzeWoche: undefined });
		expect(await speichere({})).not.toHaveProperty('ganzeWoche');
	});
});
