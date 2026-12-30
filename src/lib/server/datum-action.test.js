import { describe, it, expect, vi, beforeEach } from 'vitest';

// «Ohne Datum» im Kalender (10r): Die Action setzt nur beim eigenen Termin ein gültiges Datum.
const db = {
	getDeadline: vi.fn(),
	getModules: vi.fn(),
	updateDeadline: vi.fn()
};
vi.mock('#lib/server/db.js', () => ({ default: db }));
vi.mock('#lib/server/flash.js', () => ({ setzeFlash: vi.fn() }));

const { actions } = await import('../../routes/(app)/abgaben/+page.server.js');

function sende(felder) {
	const formular = new FormData();
	for (const [name, wert] of Object.entries({ id: 't1', ansicht: 'kalender', ...felder })) {
		formular.set(name, wert);
	}
	return actions.datum({
		request: { formData: async () => formular },
		locals: { user: { id: 'anna' } },
		cookies: {}
	});
}

const zurueck = (monat) => ({
	status: 303,
	location: `/abgaben?ansicht=kalender&monat=${monat}&ohnedatum=1#ohne-datum`
});

beforeEach(() => {
	vi.clearAllMocks();
	db.getModules.mockResolvedValue([]);
	db.getDeadline.mockResolvedValue({ _id: 't1', titel: 'Bericht', typ: 'abgabe', datum: '' });
	db.updateDeadline.mockResolvedValue(true);
});

describe('datum-Action', () => {
	it('speichert Datum und 23:59 für das angemeldete Konto', async () => {
		await expect(sende({ datum: '2027-01-15', monat: '2027-01' })).rejects.toMatchObject(
			zurueck('2027-01')
		);
		expect(db.getDeadline).toHaveBeenCalledWith('anna', 't1');
		expect(db.updateDeadline).toHaveBeenCalledWith('anna', 't1', {
			datum: '2027-01-15',
			zeit: '23:59'
		});
	});

	it('speichert kein ungültiges Datum und überschreibt kein gesetztes', async () => {
		await expect(sende({ datum: '0002-01-15', monat: '2027-01' })).rejects.toMatchObject(
			zurueck('2027-01')
		);
		db.getDeadline.mockResolvedValue({ _id: 't1', titel: 'B', typ: 'abgabe', datum: '2027-02-01' });
		await expect(sende({ datum: '2027-01-15', monat: '2027-01' })).rejects.toMatchObject(
			zurueck('2027-01')
		);
		expect(db.updateDeadline).not.toHaveBeenCalled();
	});

	it('ändert bei einem fremden oder gelöschten Termin nichts', async () => {
		db.getDeadline.mockResolvedValue(null);
		await expect(sende({ datum: '2027-01-15' })).rejects.toMatchObject({ status: 303 });
		expect(db.updateDeadline).not.toHaveBeenCalled();
	});
});

describe('datum-Action bei ganzer Woche (D67)', () => {
	it('nimmt die ganze Woche zurück', async () => {
		db.getDeadline.mockResolvedValue({
			_id: 't1',
			titel: 'P',
			typ: 'praesenz',
			datum: '',
			ganzeWoche: true
		});
		await expect(sende({ datum: '2027-01-15' })).rejects.toMatchObject({ status: 303 });
		expect(db.updateDeadline).toHaveBeenCalledWith('anna', 't1', {
			datum: '2027-01-15',
			zeit: '23:59',
			ganzeWoche: false
		});
	});
});
