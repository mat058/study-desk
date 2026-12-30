import { describe, it, expect, beforeEach, vi } from 'vitest';

// Prüft, wer wohin kommt (10r Teil G): «/» führt ohne Anmeldung zur Landingpage,
// alle anderen geschützten Adressen weiter zum Login.

const ladeUser = vi.hoisted(() => vi.fn());
vi.mock('#lib/server/session.js', () => ({ ladeUser }));

const { handle } = await import('../../hooks.server.js');
const { load } = await import('../../routes/willkommen/+page.server.js');

const rufe = (routeId, pfad, method = 'GET', setHeaders = vi.fn()) =>
	handle({
		event: {
			route: { id: routeId },
			url: new URL(pfad, 'http://localhost'),
			request: { method },
			cookies: {},
			locals: {},
			setHeaders
		},
		resolve: async () => ({ headers: new Headers() })
	});

describe('Zugriff ohne Anmeldung', () => {
	beforeEach(() => ladeUser.mockResolvedValue(null));

	it('leitet «/» auf die Landingpage', async () => {
		await expect(rufe('/(app)', '/')).rejects.toMatchObject({
			status: 303,
			location: '/willkommen'
		});
	});

	it('leitet andere geschützte Seiten zum Login', async () => {
		await expect(rufe('/(app)/module', '/module')).rejects.toMatchObject({ location: '/login' });
	});

	// Abgelaufene Sitzung beim Absenden eines Formulars auf dem Dashboard
	it('leitet ein abgeschicktes Formular auf «/» zum Login', async () => {
		await expect(rufe('/(app)', '/', 'POST')).rejects.toMatchObject({ location: '/login' });
	});

	it('zeigt die Landingpage', async () => {
		await expect(rufe('/willkommen', '/willkommen')).resolves.toBeDefined();
		expect(load({ locals: { user: null } })).toBeUndefined();
	});
});

describe('Zugriff mit Anmeldung', () => {
	it('zeigt auf «/» das Dashboard, ohne Zwischenspeichern', async () => {
		ladeUser.mockResolvedValue({ name: 'Anna' });
		const setHeaders = vi.fn();
		await expect(rufe('/(app)', '/', 'GET', setHeaders)).resolves.toBeDefined();
		expect(setHeaders).toHaveBeenCalledWith({ 'cache-control': 'private, no-store' });
	});

	it('leitet von der Landingpage auf «/»', () => {
		expect(() => load({ locals: { user: { name: 'Anna' } } })).toThrow(
			expect.objectContaining({ status: 303, location: '/' })
		);
	});
});
