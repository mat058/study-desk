import { describe, it, expect } from 'vitest';
import {
	ATTRAPPEN_HASH,
	hashePasswort,
	pruefePasswort,
	neueSessionId,
	hasheSessionId,
	sessionAblauf,
	istAbgelaufen
} from './auth.js';

describe('Passwort', () => {
	it('prüft ein richtiges Passwort als gültig', async () => {
		const gespeichert = await hashePasswort('geheim-123');
		expect(await pruefePasswort('geheim-123', gespeichert)).toBe(true);
	});

	it('lehnt ein falsches Passwort ab', async () => {
		const gespeichert = await hashePasswort('geheim-123');
		expect(await pruefePasswort('geheim-124', gespeichert)).toBe(false);
		expect(await pruefePasswort('', gespeichert)).toBe(false);
	});

	it('speichert nie das Klartext-Passwort', async () => {
		const gespeichert = await hashePasswort('geheim-123');
		expect(gespeichert).not.toContain('geheim-123');
	});

	it('gibt für dasselbe Passwort jedes Mal einen anderen Hash (Salt pro Passwort)', async () => {
		const a = await hashePasswort('geheim-123');
		const b = await hashePasswort('geheim-123');
		expect(a).not.toBe(b);
		// Beide stimmen trotzdem
		expect(await pruefePasswort('geheim-123', a)).toBe(true);
		expect(await pruefePasswort('geheim-123', b)).toBe(true);
	});

	it('hat das Format «salt:hash» in hex', async () => {
		const gespeichert = await hashePasswort('geheim-123');
		expect(gespeichert).toMatch(/^[0-9a-f]{32}:[0-9a-f]{128}$/);
	});

	it('stürzt bei kaputtem gespeichertem Wert nicht ab, sondern gibt false', async () => {
		expect(await pruefePasswort('x', '')).toBe(false);
		expect(await pruefePasswort('x', 'kein-doppelpunkt')).toBe(false);
		expect(await pruefePasswort('x', 'zz:zz')).toBe(false);
		expect(await pruefePasswort('x', 'aa:bb:cc')).toBe(false);
		expect(await pruefePasswort('x', null)).toBe(false);
		expect(await pruefePasswort(undefined, 'aa:bb')).toBe(false);
	});
});

describe('Attrappen-Hash', () => {
	it('hat das Format eines echten Hashes (sonst fiele der Zeitschutz beim Login weg)', async () => {
		const echt = await hashePasswort('x');
		expect(ATTRAPPEN_HASH).toMatch(/^[0-9a-f]{32}:[0-9a-f]{128}$/);
		expect(ATTRAPPEN_HASH.length).toBe(echt.length);
	});

	it('passt zu keinem Passwort', async () => {
		expect(await pruefePasswort('', ATTRAPPEN_HASH)).toBe(false);
		expect(await pruefePasswort('passwort', ATTRAPPEN_HASH)).toBe(false);
	});
});

describe('Session-ID', () => {
	it('ist lang genug (256 Bit) und jedes Mal anders', () => {
		const a = neueSessionId();
		const b = neueSessionId();
		expect(a).not.toBe(b);
		// 32 Bytes als base64url = 43 Zeichen
		expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/);
	});

	it('wird für die Datenbank gehasht: gleich bei gleicher ID, aber nicht die ID selbst', () => {
		const id = neueSessionId();
		expect(hasheSessionId(id)).toBe(hasheSessionId(id));
		expect(hasheSessionId(id)).not.toBe(id);
		expect(hasheSessionId(id)).toMatch(/^[0-9a-f]{64}$/);
		expect(hasheSessionId(id)).not.toBe(hasheSessionId(neueSessionId()));
	});
});

describe('Ablauf der Session', () => {
	const jetzt = new Date('2026-11-29T12:00:00Z');

	it('dauert 30 Tage mit «Angemeldet bleiben»', () => {
		expect(sessionAblauf(true, jetzt)).toEqual(new Date('2026-12-29T12:00:00Z'));
	});

	it('dauert sonst einen Tag', () => {
		expect(sessionAblauf(false, jetzt)).toEqual(new Date('2026-11-30T12:00:00Z'));
	});

	it('erkennt abgelaufene und gültige Sessions', () => {
		const spaeter = new Date('2026-11-29T12:00:01Z');
		expect(istAbgelaufen({ expiresAt: jetzt }, spaeter)).toBe(true);
		// Genau im Moment des Ablaufs gilt sie schon als abgelaufen
		expect(istAbgelaufen({ expiresAt: jetzt }, jetzt)).toBe(true);
		expect(istAbgelaufen({ expiresAt: spaeter }, jetzt)).toBe(false);
	});

	it('behandelt fehlende Session oder fehlendes Datum als abgelaufen', () => {
		expect(istAbgelaufen(null, jetzt)).toBe(true);
		expect(istAbgelaufen({}, jetzt)).toBe(true);
	});
});
