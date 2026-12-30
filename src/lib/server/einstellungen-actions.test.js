import { describe, it, expect, beforeEach, vi } from 'vitest';

// Prüft die Actions der Seite «Einstellungen» (D59): Schutz des Demo-Kontos, falsches Passwort,
// Reihenfolge und dass nur das angemeldete Konto betroffen ist. Datenbank und Cookies sind ersetzt.

const db = vi.hoisted(() => ({
	getUserByEmail: vi.fn(),
	updateUserName: vi.fn(),
	updatePasswordHash: vi.fn(),
	deleteUser: vi.fn(),
	getKontoEinstellungen: vi.fn(),
	setzeMinusGrenzen: vi.fn(),
	setzeWochenziel: vi.fn(),
	setzeAssessmentBis: vi.fn(),
	erstelleIcsToken: vi.fn(),
	erneuereIcsToken: vi.fn(),
	loescheIcsToken: vi.fn()
}));
const session = vi.hoisted(() => ({ erneuereSession: vi.fn(), beendeSession: vi.fn() }));
const flash = vi.hoisted(() => ({ setzeFlash: vi.fn() }));

vi.mock('#lib/server/db.js', () => ({ default: db }));
vi.mock('#lib/server/session.js', () => session);
vi.mock('#lib/server/flash.js', () => flash);

const { actions } = await import('../../routes/(app)/einstellungen/+page.server.js');
const { hashePasswort, pruefePasswort } = await import('./auth.js');
const { DEMO_EMAIL } = await import('#lib/demo.js');

const HASH = await hashePasswort('altes-passwort');

const FORMULARE = {
	name: { name: 'Neuer Name' },
	passwort: {
		aktuellesPasswort: 'altes-passwort',
		neuesPasswort: 'neues-passwort',
		neuesPasswortWiederholung: 'neues-passwort'
	},
	loeschen: { passwortLoeschen: 'altes-passwort' },
	grenzen: { minusAssessment: '8', minusHauptstudium: '' },
	wochenziel: { wochenziel: '10' },
	assessment: { assessmentBis: 'FS26' }
};

// Ein abgeschicktes Formular des angemeldeten Users
function ereignis(felder, email = 'anna@example.com') {
	const formular = new FormData();
	for (const [feld, wert] of Object.entries(felder)) formular.set(feld, wert);
	return {
		request: { formData: async () => formular },
		locals: { user: { id: 'anna', email, name: 'Anna' } },
		cookies: {}
	};
}

const schreibzugriffe = () => [
	db.updateUserName,
	db.updatePasswordHash,
	db.deleteUser,
	db.setzeMinusGrenzen,
	db.setzeWochenziel,
	db.setzeAssessmentBis
];

describe('Actions unter /einstellungen', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		db.getUserByEmail.mockResolvedValue({ _id: 'anna', passwordHash: HASH });
	});

	describe('Demo-Konto', () => {
		for (const [aktion, felder] of Object.entries(FORMULARE)) {
			it(`lehnt «${aktion}» ab und schreibt nichts`, async () => {
				const antwort = await actions[aktion](ereignis(felder, DEMO_EMAIL));
				expect(antwort.status).toBe(403);
				expect(antwort.data.meldung).toBe('Im Demo-Konto nicht möglich.');
				for (const funktion of schreibzugriffe()) expect(funktion).not.toHaveBeenCalled();
				expect(session.erneuereSession).not.toHaveBeenCalled();
				expect(session.beendeSession).not.toHaveBeenCalled();
			});
		}
	});

	it.each([
		['noten', '/noten'],
		['https://example.com', '/einstellungen#noten']
	])('assessment: speichert und führt bei «%s» nach %s', async (zurueck, ziel) => {
		await expect(
			actions.assessment(ereignis({ ...FORMULARE.assessment, zurueck }))
		).rejects.toMatchObject({ status: 303, location: ziel });
		expect(db.setzeAssessmentBis).toHaveBeenCalledWith('anna', 'FS26');
	});

	it('assessment: ein ungültiges Semester wird nicht gespeichert', async () => {
		const antwort = await actions.assessment(ereignis({ assessmentBis: 'XX' }));
		expect(antwort.status).toBe(400);
		expect(db.setzeAssessmentBis).not.toHaveBeenCalled();
	});

	it('name: speichert für das angemeldete Konto und leitet weiter', async () => {
		await expect(actions.name(ereignis(FORMULARE.name))).rejects.toMatchObject({
			status: 303,
			location: '/einstellungen'
		});
		expect(db.updateUserName).toHaveBeenCalledWith('anna', 'Neuer Name');
	});

	it('passwort: ersetzt genau den geprüften Hash und erneuert danach die Session', async () => {
		db.updatePasswordHash.mockResolvedValue(1);

		await expect(actions.passwort(ereignis(FORMULARE.passwort))).rejects.toMatchObject({
			status: 303
		});

		const [userId, alterHash, neuerHash] = db.updatePasswordHash.mock.calls[0];
		expect([userId, alterHash]).toEqual(['anna', HASH]);
		expect(await pruefePasswort('neues-passwort', neuerHash)).toBe(true);
		expect(session.erneuereSession).toHaveBeenCalledWith(expect.anything(), 'anna', 1);
	});

	it('passwort: inzwischen anderswo geändert: Meldung, Sessions bleiben', async () => {
		db.updatePasswordHash.mockResolvedValue(null);

		const antwort = await actions.passwort(ereignis(FORMULARE.passwort));

		expect(antwort.status).toBe(409);
		expect(antwort.data.meldung).toBeTruthy();
		expect(session.erneuereSession).not.toHaveBeenCalled();
	});

	it('passwort: falsches aktuelles Passwort ändert nichts und kommt nicht zurück', async () => {
		const antwort = await actions.passwort(
			ereignis({ ...FORMULARE.passwort, aktuellesPasswort: 'falsches-wort' })
		);
		expect(antwort.status).toBe(400);
		expect(antwort.data.fehler.aktuellesPasswort).toBeTruthy();
		expect(JSON.stringify(antwort.data)).not.toContain('falsches-wort');
		expect(JSON.stringify(antwort.data)).not.toContain('neues-passwort');
		expect(db.updatePasswordHash).not.toHaveBeenCalled();
		expect(session.erneuereSession).not.toHaveBeenCalled();
	});

	it('loeschen: löscht nur das angemeldete Konto, auch wenn eine fremde ID mitkommt', async () => {
		const felder = { ...FORMULARE.loeschen, userId: 'ben', id: 'ben', email: 'ben@example.com' };
		await expect(actions.loeschen(ereignis(felder))).rejects.toMatchObject({
			status: 303,
			location: '/login'
		});
		expect(db.deleteUser).toHaveBeenCalledWith('anna');
		expect(db.getUserByEmail).toHaveBeenCalledWith('anna@example.com');
		expect(session.beendeSession).toHaveBeenCalled();
		expect(flash.setzeFlash).toHaveBeenCalledWith(
			expect.anything(),
			'erfolg',
			'Dein Konto und deine Daten sind gelöscht.'
		);
	});

	it('grenzen: speichert für das angemeldete Konto, leer als Standard', async () => {
		await expect(actions.grenzen(ereignis(FORMULARE.grenzen))).rejects.toMatchObject({
			status: 303,
			location: '/einstellungen#noten'
		});
		expect(db.setzeMinusGrenzen).toHaveBeenCalledWith('anna', {
			assessment: 8,
			hauptstudium: null
		});
	});

	it('grenzen: ungültiger Wert speichert nichts', async () => {
		const antwort = await actions.grenzen(
			ereignis({ minusAssessment: '99', minusHauptstudium: '18' })
		);
		expect(antwort.status).toBe(400);
		expect(antwort.data.bereich).toBe('grenzen');
		expect(antwort.data.fehler.minusAssessment).toBeTruthy();
		expect(db.setzeMinusGrenzen).not.toHaveBeenCalled();
	});

	describe('Kalender-Abo', () => {
		const abgeschickt = (email) => ereignis({ userId: 'ben' }, email);

		for (const [aktion, funktion] of [
			['aboErstellen', db.erstelleIcsToken],
			['aboErneuern', db.erneuereIcsToken]
		]) {
			it(`${aktion}: neuer zufälliger Token nur für das angemeldete Konto, auch im Demo`, async () => {
				for (const email of ['anna@example.com', DEMO_EMAIL]) {
					await expect(actions[aktion](abgeschickt(email))).rejects.toMatchObject({
						status: 303,
						location: '/einstellungen#kalender-abo'
					});
				}
				const [[userId, token], [, zweiter]] = funktion.mock.calls;
				expect(userId).toBe('anna');
				expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
				expect(zweiter).not.toBe(token);
			});
		}

		it.each([
			['2027-01', '/abgaben?ansicht=kalender&monat=2027-01&abo=1'],
			['https://example.com', '/einstellungen#kalender-abo']
		])('führt mit zurueck=«%s» nach %s', async (zurueck, location) => {
			await expect(actions.aboBeenden(ereignis({ zurueck }))).rejects.toMatchObject({ location });
		});

		it('aboBeenden: löscht nur den eigenen Link', async () => {
			await expect(actions.aboBeenden(abgeschickt())).rejects.toMatchObject({ status: 303 });
			expect(db.loescheIcsToken).toHaveBeenCalledWith('anna');
		});
	});

	it('loeschen: falsches Passwort löscht nichts', async () => {
		const antwort = await actions.loeschen(ereignis({ passwortLoeschen: 'falsches-wort' }));
		expect(antwort.status).toBe(400);
		expect(antwort.data.fehler.passwortLoeschen).toBeTruthy();
		expect(db.deleteUser).not.toHaveBeenCalled();
		expect(session.beendeSession).not.toHaveBeenCalled();
	});
});
