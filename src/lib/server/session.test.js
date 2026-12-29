import { describe, it, expect, beforeEach, vi } from 'vitest';

// Getestet wird session.js ohne Datenbank und ohne Browser:
//  - db.js wird durch eine Fake-Version im Speicher ersetzt (nur die Funktionen, die session.js braucht)
//  - cookies ist ein kleines Objekt mit get/set/delete wie bei SvelteKit
// vi.hoisted legt die gemeinsamen Daten vor dem Import an (siehe Erklärung in db.test.js).

const fake = vi.hoisted(() => ({ sessions: {}, users: {} }));

vi.mock('$app/env', () => ({ dev: false }));

vi.mock('#lib/server/db.js', () => ({
	default: {
		createSession: async (hash, userId, expiresAt, angaben) => {
			fake.sessions[hash] = { _id: hash, userId, expiresAt, ...angaben };
		},
		getSession: async (hash) => fake.sessions[hash] ?? null,
		deleteSession: async (hash) => {
			delete fake.sessions[hash];
		},
		getUserById: async (id) => fake.users[id] ?? null,
		deleteOtherSessions: async (userId, behalten) => {
			for (const [hash, session] of Object.entries(fake.sessions)) {
				if (session.userId === userId && hash !== behalten) delete fake.sessions[hash];
			}
		}
	}
}));

const { starteSession, beendeSession, erneuereSession, ladeUser, SESSION_COOKIE } =
	await import('./session.js');
const { hasheSessionId } = await import('./auth.js');

// Nachbau von event.cookies: merkt sich Werte und die Optionen des letzten set
function neueCookies(start = {}) {
	const werte = { ...start };
	return {
		werte,
		optionen: undefined,
		get: (name) => werte[name],
		set(name, wert, optionen) {
			werte[name] = wert;
			this.optionen = optionen;
		},
		delete(name) {
			delete werte[name];
		}
	};
}

describe('session.js', () => {
	beforeEach(() => {
		fake.sessions = {};
		fake.users = { anna: { _id: 'anna', name: 'Anna Muster', email: 'anna@zhaw.ch' } };
	});

	describe('starteSession', () => {
		it('speichert nur den Hash in der Datenbank, die echte ID kommt ins Cookie', async () => {
			const cookies = neueCookies();
			await starteSession(cookies, 'anna', false);

			const id = cookies.werte[SESSION_COOKIE];
			expect(id).toBeTruthy();
			expect(Object.keys(fake.sessions)).toEqual([hasheSessionId(id)]);
			expect(fake.sessions[hasheSessionId(id)].userId).toBe('anna');
		});

		it('setzt httpOnly, secure, sameSite lax und path /', async () => {
			const cookies = neueCookies();
			await starteSession(cookies, 'anna', false);
			expect(cookies.optionen).toMatchObject({
				httpOnly: true,
				secure: true,
				sameSite: 'lax',
				path: '/'
			});
		});

		it('ohne «Angemeldet bleiben» ist es ein Session-Cookie (kein maxAge)', async () => {
			const cookies = neueCookies();
			await starteSession(cookies, 'anna', false);
			expect(cookies.optionen).not.toHaveProperty('maxAge');
		});

		it('mit «Angemeldet bleiben» hält das Cookie 30 Tage', async () => {
			const cookies = neueCookies();
			await starteSession(cookies, 'anna', true);
			expect(cookies.optionen.maxAge).toBe(30 * 24 * 60 * 60);
		});

		it('beendet eine noch vorhandene alte Session und vergibt eine neue ID', async () => {
			const cookies = neueCookies();
			await starteSession(cookies, 'anna', false);
			const alteId = cookies.werte[SESSION_COOKIE];

			await starteSession(cookies, 'anna', false);
			const neueId = cookies.werte[SESSION_COOKIE];

			expect(neueId).not.toBe(alteId);
			expect(fake.sessions[hasheSessionId(alteId)]).toBeUndefined();
			expect(fake.sessions[hasheSessionId(neueId)]).toBeDefined();
		});
	});

	describe('ladeUser', () => {
		it('gibt null zurück, wenn es kein Cookie gibt', async () => {
			expect(await ladeUser(neueCookies())).toBeNull();
		});

		it('gibt den User zurück, wenn Cookie und Session stimmen', async () => {
			const cookies = neueCookies();
			await starteSession(cookies, 'anna', false);
			expect(await ladeUser(cookies)).toEqual({
				id: 'anna',
				email: 'anna@zhaw.ch',
				name: 'Anna Muster'
			});
		});

		it('gibt null zurück und räumt auf, wenn das Cookie keine Session hat', async () => {
			const cookies = neueCookies({ [SESSION_COOKIE]: 'unbekannte-id' });
			expect(await ladeUser(cookies)).toBeNull();
			expect(cookies.werte[SESSION_COOKIE]).toBeUndefined();
		});

		it('behandelt eine abgelaufene Session als nicht angemeldet, auch wenn sie noch in der Datenbank steht', async () => {
			const cookies = neueCookies();
			await starteSession(cookies, 'anna', false);
			const hash = hasheSessionId(cookies.werte[SESSION_COOKIE]);
			fake.sessions[hash].expiresAt = new Date(Date.now() - 1000);

			expect(await ladeUser(cookies)).toBeNull();
			expect(fake.sessions[hash]).toBeUndefined();
			expect(cookies.werte[SESSION_COOKIE]).toBeUndefined();
		});

		it('gibt null zurück, wenn der User nicht mehr existiert', async () => {
			const cookies = neueCookies();
			await starteSession(cookies, 'anna', false);
			fake.users = {};
			expect(await ladeUser(cookies)).toBeNull();
			expect(Object.keys(fake.sessions)).toHaveLength(0);
		});
	});

	describe('beendeSession', () => {
		it('löscht Session und Cookie', async () => {
			const cookies = neueCookies();
			await starteSession(cookies, 'anna', false);
			await beendeSession(cookies);
			expect(Object.keys(fake.sessions)).toHaveLength(0);
			expect(cookies.werte[SESSION_COOKIE]).toBeUndefined();
			expect(await ladeUser(cookies)).toBeNull();
		});

		it('ist harmlos, wenn es gar keine Session gibt', async () => {
			await expect(beendeSession(neueCookies())).resolves.toBeUndefined();
		});
	});

	describe('Passwortwechsel', () => {
		it('erneuereSession: neue ID, «Angemeldet bleiben» bleibt, alle anderen sind weg', async () => {
			const laptop = neueCookies();
			const handy = neueCookies();
			await starteSession(laptop, 'anna', true);
			await starteSession(handy, 'anna', false);
			const alteId = laptop.werte[SESSION_COOKIE];
			fake.users.anna.passwortVersion = 1;

			await erneuereSession(laptop, 'anna', 1);

			expect(laptop.werte[SESSION_COOKIE]).not.toBe(alteId);
			expect(laptop.optionen.maxAge).toBeGreaterThan(0);
			expect(Object.keys(fake.sessions)).toHaveLength(1);
			expect(await ladeUser(laptop)).not.toBeNull();
			expect(await ladeUser(handy)).toBeNull();
		});

		it('eine Session mit alter Passwort-Version gilt nicht, auch wenn sie noch gespeichert ist', async () => {
			// z. B. ein Login, der gleichzeitig mit dem Wechsel noch das alte Passwort geprüft hat
			const cookies = neueCookies();
			fake.users.anna.passwortVersion = 1;
			await starteSession(cookies, 'anna', false, 0);

			expect(await ladeUser(cookies)).toBeNull();
			expect(fake.sessions).toEqual({});
		});
	});
});
