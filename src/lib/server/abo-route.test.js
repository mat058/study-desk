import { describe, it, expect, beforeEach, vi } from 'vitest';

// Prüft die öffentliche Adresse /abo/<token>.ics (D60): Header, gleiche 404 für jeden ungültigen
// Token und nur die Daten des Kontos, zu dem der Token gehört. Die Datenbank ist ersetzt.

const db = vi.hoisted(() => ({
	getUserIdByIcsToken: vi.fn(),
	getDeadlines: vi.fn(),
	getModules: vi.fn()
}));
vi.mock('#lib/server/db.js', () => ({ default: db }));

const { GET } = await import('../../routes/abo/[token].ics/+server.js');

const TOKEN = 'a'.repeat(43);
const rufe = (token) => GET({ params: { token } });

describe('GET /abo/<token>.ics', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		db.getUserIdByIcsToken.mockImplementation(async (t) => (t === TOKEN ? 'anna' : null));
		db.getModules.mockResolvedValue([{ _id: 'm1', kuerzel: 'PT' }]);
		db.getDeadlines.mockResolvedValue([
			{ _id: 't1', moduleId: 'm1', titel: 'Bericht', typ: 'abgabe', datum: '2027-01-15', zeit: '' }
		]);
	});

	it('liefert den Kalender des Kontos, nicht zwischenspeicherbar', async () => {
		const antwort = await rufe(TOKEN);
		expect(antwort.status).toBe(200);
		expect(antwort.headers.get('content-type')).toBe('text/calendar; charset=utf-8');
		expect(antwort.headers.get('cache-control')).toBe('private, no-store');
		expect(antwort.headers.get('x-robots-tag')).toBe('noindex');
		expect(antwort.headers.get('content-disposition')).toBe('inline; filename="studydesk.ics"');
		expect(await antwort.text()).toContain('SUMMARY:PT · Abgabe: Bericht');
		expect(db.getDeadlines).toHaveBeenCalledWith('anna');
		expect(db.getModules).toHaveBeenCalledWith('anna');
	});

	it('antwortet bei jedem ungültigen Token gleich mit 404 und lädt nichts', async () => {
		const antworten = await Promise.all(['b'.repeat(43), 'x', ''].map(rufe));
		for (const antwort of antworten) {
			expect(antwort.status).toBe(404);
			expect(antwort.headers.get('cache-control')).toBe('private, no-store');
			expect(await antwort.text()).toBe('Nicht gefunden');
		}
		expect(db.getDeadlines).not.toHaveBeenCalled();
		expect(db.getModules).not.toHaveBeenCalled();
	});
});
