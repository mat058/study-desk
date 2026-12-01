import { describe, it, expect, vi } from 'vitest';

// flash.js braucht keine Datenbank. Nur `dev` aus $app/env wird ersetzt,
// und cookies ist ein kleines Objekt mit get/set/delete wie bei SvelteKit (wie in session.test.js).
vi.mock('$app/env', () => ({ dev: false }));

const { serialisiereFlash, parseFlash, setzeFlash, liesFlash, FLASH_COOKIE, MAX_TEXT } =
	await import('./flash.js');

// Nachbau von event.cookies: merkt sich Werte und die Optionen von set und delete
function neueCookies(start = {}) {
	const werte = { ...start };
	return {
		werte,
		setOptionen: undefined,
		deleteOptionen: undefined,
		get: (name) => werte[name],
		set(name, wert, optionen) {
			werte[name] = wert;
			this.setOptionen = optionen;
		},
		delete(name, optionen) {
			delete werte[name];
			this.deleteOptionen = optionen;
		}
	};
}

describe('flash.js', () => {
	describe('serialisiereFlash / parseFlash', () => {
		it('gibt Erfolg und Fehler unverändert zurück', () => {
			for (const art of ['erfolg', 'fehler']) {
				const wert = serialisiereFlash(art, 'Gespeichert.');
				expect(parseFlash(wert)).toEqual({ art, text: 'Gespeichert.' });
			}
		});

		it('behält Umlaute und Gedankenstrich', () => {
			const text = 'Konto erstellt – du bist angemeldet. Grüezi Zoë';
			expect(parseFlash(serialisiereFlash('erfolg', text))).toEqual({ art: 'erfolg', text });
		});

		it('trimmt den Text und kürzt ihn auf die Obergrenze', () => {
			expect(parseFlash(serialisiereFlash('erfolg', '  Hallo  ')).text).toBe('Hallo');
			const lang = 'x'.repeat(MAX_TEXT + 50);
			expect(parseFlash(serialisiereFlash('erfolg', lang)).text).toHaveLength(MAX_TEXT);
		});

		it('liest einen Text mit genau der Obergrenze noch, einen Zeichen länger nicht mehr', () => {
			const genau = 'x'.repeat(MAX_TEXT);
			expect(parseFlash(JSON.stringify({ art: 'erfolg', text: genau }))).toEqual({
				art: 'erfolg',
				text: genau
			});
			expect(parseFlash(JSON.stringify({ art: 'erfolg', text: genau + 'x' }))).toBeNull();
		});

		it('wirft bei unbekannter Art (Fehler im Code)', () => {
			expect(() => serialisiereFlash('warnung', 'Hallo')).toThrow();
		});

		it('gibt bei fehlendem oder kaputtem Wert null zurück', () => {
			expect(parseFlash(undefined)).toBeNull();
			expect(parseFlash('')).toBeNull();
			expect(parseFlash('{kaputt')).toBeNull();
			expect(parseFlash('null')).toBeNull();
			expect(parseFlash('42')).toBeNull();
		});

		it('gibt bei falscher Art oder falschem Text null zurück', () => {
			expect(parseFlash(JSON.stringify({ art: 'warnung', text: 'Hallo' }))).toBeNull();
			expect(parseFlash(JSON.stringify({ art: 'erfolg', text: 42 }))).toBeNull();
			expect(parseFlash(JSON.stringify({ art: 'erfolg', text: '' }))).toBeNull();
			expect(parseFlash(JSON.stringify({ art: 'erfolg' }))).toBeNull();
			expect(
				parseFlash(JSON.stringify({ art: 'erfolg', text: 'x'.repeat(MAX_TEXT + 1) }))
			).toBeNull();
		});
	});

	describe('setzeFlash', () => {
		it('schreibt das Cookie mit sicheren Optionen und 60 Sekunden Lebensdauer', () => {
			const cookies = neueCookies();
			setzeFlash(cookies, 'erfolg', 'Du bist abgemeldet.');

			expect(parseFlash(cookies.werte[FLASH_COOKIE])).toEqual({
				art: 'erfolg',
				text: 'Du bist abgemeldet.'
			});
			expect(cookies.setOptionen).toMatchObject({
				path: '/',
				httpOnly: true,
				secure: true,
				sameSite: 'lax',
				maxAge: 60
			});
		});
	});

	describe('liesFlash', () => {
		it('gibt die Meldung zurück und löscht das Cookie sofort', () => {
			const cookies = neueCookies();
			setzeFlash(cookies, 'fehler', 'Speichern fehlgeschlagen.');

			expect(liesFlash(cookies)).toEqual({ art: 'fehler', text: 'Speichern fehlgeschlagen.' });
			expect(cookies.werte[FLASH_COOKIE]).toBeUndefined();
			// Gleicher Pfad wie beim Setzen, sonst löscht der Browser das Cookie nicht
			expect(cookies.deleteOptionen).toMatchObject({ path: '/' });
		});

		it('zeigt die Meldung nur einmal', () => {
			const cookies = neueCookies();
			setzeFlash(cookies, 'erfolg', 'Hallo');

			expect(liesFlash(cookies)).not.toBeNull();
			expect(liesFlash(cookies)).toBeNull();
		});

		it('gibt ohne Cookie null zurück und löscht nichts', () => {
			const cookies = neueCookies();
			expect(liesFlash(cookies)).toBeNull();
			expect(cookies.deleteOptionen).toBeUndefined();
		});

		it('löscht auch ein kaputtes Cookie und gibt null zurück', () => {
			const cookies = neueCookies({ [FLASH_COOKIE]: '{kaputt' });
			expect(liesFlash(cookies)).toBeNull();
			expect(cookies.werte[FLASH_COOKIE]).toBeUndefined();
		});
	});
});
