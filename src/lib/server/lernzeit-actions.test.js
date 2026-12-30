import { describe, it, expect, beforeEach, vi } from 'vitest';

// Prüft die Timer-Actions der Seite «Lernzeit» (US-33): Grenzen 1 Minute und 12 Stunden, doppelter
// Stopp und Wiederherstellen nach einem Fehler. Datenbank und Flash sind ersetzt.

const db = vi.hoisted(() => ({
	getModules: vi.fn(),
	getTimer: vi.fn(),
	starteTimer: vi.fn(),
	pausiereTimer: vi.fn(),
	setzeTimerFort: vi.fn(),
	nimmTimer: vi.fn(),
	setzeTimerZurueck: vi.fn(),
	createLernzeit: vi.fn()
}));
const flash = vi.hoisted(() => ({ setzeFlash: vi.fn() }));

vi.mock('#lib/server/db.js', () => ({ default: db }));
vi.mock('#lib/server/flash.js', () => flash);

const { actions } = await import('../../routes/(app)/lernzeit/+page.server.js');

const MINUTE = 60 * 1000;
const STUNDE = 60 * MINUTE;
// 30.12.2026, 23:50 in Zürich
const START = new Date('2026-12-30T22:50:00Z');
const timer = { id: 't1', moduleId: 'm1', gestartetAm: START, laeuftSeit: START, bisherMs: 0 };

function ereignis(felder = { timerId: 't1' }) {
	const formular = new FormData();
	for (const [feld, wert] of Object.entries(felder)) formular.set(feld, wert);
	return {
		request: { formData: async () => formular },
		locals: { user: { id: 'anna' } },
		cookies: {}
	};
}

// Führt die Action aus; ein redirect() zählt als normales Ergebnis
async function ausfuehren(name, felder) {
	try {
		return await actions[name](ereignis(felder));
	} catch (fehler) {
		if (fehler?.status === 303) return fehler;
		throw fehler;
	}
}

// So lange nach dem Start wird gestoppt
const nach = (ms) => vi.setSystemTime(new Date(START.getTime() + ms));
const meldung = () => flash.setzeFlash.mock.calls.at(-1)?.slice(1);

describe('Timer-Actions', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.resetAllMocks();
		db.getTimer.mockResolvedValue(timer);
		db.nimmTimer.mockResolvedValue(timer);
		db.createLernzeit.mockResolvedValue({ minuten: 1 });
		db.getModules.mockResolvedValue([{ _id: 'm1', semester: 'HS26' }]);
		nach(0);
	});

	it('speichert abgerundete Minuten mit dem Datum des Starts, auch über Mitternacht', async () => {
		nach(30 * MINUTE + 59000);
		await ausfuehren('stopp');
		expect(db.createLernzeit).toHaveBeenCalledWith('anna', {
			moduleId: 'm1',
			datum: '2026-12-30',
			minuten: 30,
			art: 'timer'
		});
	});

	it('unter 1 Minute wird nichts gespeichert, mit Meldung', async () => {
		nach(59000);
		await ausfuehren('stopp');
		expect(db.nimmTimer).toHaveBeenCalledWith('anna', 't1');
		expect(db.createLernzeit).not.toHaveBeenCalled();
		expect(meldung()).toEqual(['fehler', 'Unter 1 Minute: nichts gespeichert.']);
	});

	it('der zweite Klick speichert nicht noch einmal', async () => {
		nach(5 * MINUTE);
		db.nimmTimer.mockResolvedValue(null);
		await ausfuehren('stopp');
		expect(db.createLernzeit).not.toHaveBeenCalled();
	});

	it('ein alter Tab stoppt keinen neuen Timer', async () => {
		await ausfuehren('stopp', { timerId: 'alt' });
		expect(db.nimmTimer).not.toHaveBeenCalled();
	});

	it('ab 12 Stunden wird ohne Korrektur nichts gespeichert', async () => {
		nach(12 * STUNDE);
		const antwort = await ausfuehren('stopp');
		expect(antwort.status).toBe(400);
		expect(db.nimmTimer).not.toHaveBeenCalled();
	});

	it('ab 12 Stunden gilt die korrigierte Dauer', async () => {
		nach(20 * STUNDE);
		await ausfuehren('stopp', { timerId: 't1', stunden: '2', minuten: '15' });
		expect(db.createLernzeit.mock.calls[0][1].minuten).toBe(135);
	});

	it('eine ungültige Korrektur lässt den Timer stehen', async () => {
		nach(20 * STUNDE);
		const antwort = await ausfuehren('stopp', { timerId: 't1', stunden: '30', minuten: '' });
		expect(antwort.data.fehler.stunden).toBeTruthy();
		expect(db.nimmTimer).not.toHaveBeenCalled();
	});

	it('scheitert das Speichern, kommt der Timer zurück', async () => {
		nach(5 * MINUTE);
		db.createLernzeit.mockRejectedValue(new Error('weg'));
		await expect(ausfuehren('stopp')).rejects.toThrow('weg');
		expect(db.setzeTimerZurueck).toHaveBeenCalledWith('anna', timer);
	});

	it('startet nur an einem Modul des laufenden Semesters', async () => {
		const antwort = await ausfuehren('start', { moduleId: 'fremd' });
		expect(antwort.status).toBe(400);
		expect(db.starteTimer).not.toHaveBeenCalled();
	});

	it('meldet, wenn schon ein Timer läuft', async () => {
		db.starteTimer.mockResolvedValue(false);
		await ausfuehren('start', { moduleId: 'm1' });
		expect(meldung()[0]).toBe('fehler');
	});

	it('Verwerfen speichert nichts', async () => {
		await ausfuehren('verwerfen');
		expect(db.nimmTimer).toHaveBeenCalledWith('anna', 't1');
		expect(db.createLernzeit).not.toHaveBeenCalled();
	});
});
