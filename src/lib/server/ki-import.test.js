import { describe, it, expect, beforeEach, vi } from 'vitest';

// Diese Tests rufen die echte API NIE auf: countTokens und create sind Attrappen.
// Die Fehlerklassen des SDK bleiben echt, damit die Unterscheidung in ki-import.js geprüft wird.
const api = vi.hoisted(() => ({ schluessel: 'test', countTokens: null, create: null }));

vi.mock('$app/env/private', () => ({
	get ANTHROPIC_API_KEY() {
		return api.schluessel;
	}
}));

vi.mock('@anthropic-ai/sdk', async (importOriginal) => {
	const { default: Echt } = await importOriginal();
	class Attrappe {
		messages = { countTokens: api.countTokens, create: api.create };
	}
	const { APIError, APIUserAbortError, APIConnectionTimeoutError } = Echt;
	return {
		default: Object.assign(Attrappe, { APIError, APIUserAbortError, APIConnectionTimeoutError })
	};
});

const { default: Anthropic } = await import('@anthropic-ai/sdk');
const { leseSemesterprogramm, leseModulPdfs, istKiVerfuegbar } = await import('./ki-import.js');

const daten = { istSemesterprogramm: true, eintraege: [] };

function antwort(felder = {}) {
	return {
		stop_reason: 'end_turn',
		usage: { input_tokens: 5000, output_tokens: 900 },
		content: [
			{ type: 'thinking', thinking: '' },
			{ type: 'text', text: JSON.stringify(daten) }
		],
		...felder
	};
}

describe('leseSemesterprogramm', () => {
	let log;

	beforeEach(() => {
		api.schluessel = 'test';
		api.countTokens = vi.fn(async () => ({ input_tokens: 5000 }));
		api.create = vi.fn(async () => antwort());
		log = vi.spyOn(console, 'info').mockImplementation(() => {});
	});

	it('gibt die gelesenen Daten zurück und schickt PDF, Schema und Zeitlimit mit', async () => {
		expect(await leseSemesterprogramm('UERG', 'HS26')).toEqual({ ok: true, daten });
		const [anfrage, optionen] = api.create.mock.calls[0];
		expect(anfrage.messages[0].content[0].source.data).toBe('UERG');
		expect(anfrage.output_config.format.type).toBe('json_schema');
		expect(anfrage).not.toHaveProperty('tools');
		const eintrag = anfrage.output_config.format.schema.properties.eintraege.items;
		expect(eintrag.required).toContain('woche');
		expect(eintrag.properties.bewertung.enum).toEqual(['', 'note', 'passfail']);
		expect(eintrag.required).toContain('bewertung');
		expect(eintrag.required).toContain('datumAusWoche');
		expect(eintrag.properties.datumAusWoche).toEqual({ type: 'boolean' });
		expect(eintrag.properties.typ.enum).toContain('praesenz');
		expect(anfrage.system).toContain('ausdrücklich verlangt');
		expect(eintrag.properties).not.toHaveProperty('fundstelle');
		expect(optionen.signal).toBeInstanceOf(AbortSignal);
	});

	it('ohne Schlüssel: kein Aufruf, zählt nicht zum Limit', async () => {
		api.schluessel = '';
		expect(istKiVerfuegbar()).toBe(false);
		expect(await leseSemesterprogramm('UERG', 'HS26')).toEqual({
			ok: false,
			grund: 'nicht-verfuegbar',
			zurueckzaehlen: true
		});
		expect(api.countTokens).not.toHaveBeenCalled();
	});

	it('zu langes PDF: wird gezählt, aber nicht gelesen', async () => {
		api.countTokens.mockResolvedValue({ input_tokens: 60_001 });
		expect(await leseSemesterprogramm('UERG', 'HS26')).toEqual({
			ok: false,
			grund: 'zu-lang',
			zurueckzaehlen: true
		});
		expect(api.create).not.toHaveBeenCalled();
	});

	it('defektes PDF: eigene Meldung, wird nicht gelesen', async () => {
		api.countTokens.mockRejectedValue(new Anthropic.APIError(400, {}, 'x', new Headers()));
		expect(await leseSemesterprogramm('UERG', 'HS26')).toEqual({
			ok: false,
			grund: 'nicht-lesbar',
			zurueckzaehlen: true
		});
		expect(api.create).not.toHaveBeenCalled();
	});

	it.each(['max_tokens', 'refusal'])('wertet eine Antwort mit %s nicht aus', async (grund) => {
		api.create.mockResolvedValue(antwort({ stop_reason: grund }));
		expect(await leseSemesterprogramm('UERG', 'HS26')).toEqual({
			ok: false,
			grund: 'nicht-verfuegbar',
			zurueckzaehlen: false
		});
	});

	it.each([
		['Zeitlimit (Abbruch)', () => new Anthropic.APIUserAbortError(), false],
		['Zeitlimit (Verbindung)', () => new Anthropic.APIConnectionTimeoutError(), false],
		['Abbruch beim Lesen der Antwort', () => new DOMException('x', 'TimeoutError'), false],
		['kein Guthaben', () => new Anthropic.APIError(402, {}, 'x', new Headers()), true]
	])('%s: Meldung statt Absturz', async (_name, fehler, zurueckzaehlen) => {
		api.create.mockRejectedValue(fehler());
		expect(await leseSemesterprogramm('UERG', 'HS26')).toEqual({
			ok: false,
			grund: 'nicht-verfuegbar',
			zurueckzaehlen
		});
	});

	it('schreibt weder Inhalte noch Fehlertexte ins Log', async () => {
		api.create.mockRejectedValue(new Anthropic.APIError(400, {}, 'GEHEIM', new Headers()));
		await leseSemesterprogramm('UERG', 'HS26');
		expect(log).toHaveBeenCalledOnce();
		expect(log.mock.calls[0].join(' ')).not.toMatch(/GEHEIM|UERG/);
	});

	describe('leseModulPdfs (US-17)', () => {
		it('schickt beide PDFs beschriftet in EINEM Aufruf', async () => {
			await leseModulPdfs({ beschreibung: 'QkU=', programm: 'UFI=' }, 'HS26');
			expect(api.create).toHaveBeenCalledOnce();
			const [anfrage] = api.create.mock.calls[0];
			const [erstes, zweites, frage] = anfrage.messages[0].content;
			expect([erstes.title, erstes.source.data]).toEqual(['Modulbeschreibung', 'QkU=']);
			expect([zweites.title, zweites.source.data]).toEqual(['Semesterprogramm', 'UFI=']);
			expect(frage.type).toBe('text');
			const schema = anfrage.output_config.format.schema;
			expect(schema.required).toEqual(['erkannt', 'modul', 'leistungsnachweise', 'eintraege']);
			expect(schema.properties.modul.required).toContain('modulcode');
			expect(schema.properties.modul.properties).not.toHaveProperty('notizen');
			expect(anfrage).not.toHaveProperty('tools');
		});

		it('schickt nur die vorhandene Datei', async () => {
			await leseModulPdfs({ programm: 'UFI=' }, 'HS26');
			const [anfrage] = api.create.mock.calls[0];
			expect(anfrage.messages[0].content).toHaveLength(2);
			expect(anfrage.messages[0].content[0].title).toBe('Semesterprogramm');
		});

		it('verwendet dieselben Regeln für Termine wie der Semesterplan', async () => {
			await leseModulPdfs({ programm: 'UFI=' }, 'HS26');
			await leseSemesterprogramm('UFI=', 'HS26');
			const [[modul], [programm]] = api.create.mock.calls;
			const regel = '- Erfinde nichts. Fehlt das Datum oder die Uhrzeit im Dokument';
			expect(modul.system).toContain(regel);
			expect(programm.system).toContain(regel);
		});

		it('meldet Fehler wie beim Semesterplan', async () => {
			api.countTokens.mockResolvedValue({ input_tokens: 60_001 });
			expect(await leseModulPdfs({ programm: 'UFI=' }, 'HS26')).toEqual({
				ok: false,
				grund: 'zu-lang',
				zurueckzaehlen: true
			});
		});
	});
});
