import { describe, it, expect, vi } from 'vitest';
import { sperreDoppelt, entsperre } from '#lib/doppelklick.js';

// Nur das, was die Funktionen vom Formular und vom Ereignis brauchen
function formular(method = 'post') {
	const attribute = new Set();
	return {
		method,
		hasAttribute: (name) => attribute.has(name),
		setAttribute: (name) => attribute.add(name),
		removeAttribute: (name) => attribute.delete(name)
	};
}

const ereignis = (target, defaultPrevented = false) => ({
	target,
	defaultPrevented,
	preventDefault: vi.fn()
});

describe('sperreDoppelt (H1)', () => {
	it('lässt das erste Absenden durch und hält das zweite an', () => {
		const ziel = formular();
		const erstes = ereignis(ziel);
		const zweites = ereignis(ziel);
		sperreDoppelt(erstes);
		sperreDoppelt(zweites);
		expect(erstes.preventDefault).not.toHaveBeenCalled();
		expect(zweites.preventDefault).toHaveBeenCalled();
	});

	it('sperrt nicht, wenn das Senden schon angehalten wurde', () => {
		const ziel = formular();
		sperreDoppelt(ereignis(ziel, true));
		expect(ziel.hasAttribute('aria-busy')).toBe(false);
	});

	it.each(['get', 'dialog'])('lässt Formulare mit method=%s in Ruhe', (method) => {
		const ziel = formular(method);
		sperreDoppelt(ereignis(ziel));
		expect(ziel.hasAttribute('aria-busy')).toBe(false);
	});

	it('gibt nach «Zurück» alle Formulare wieder frei', () => {
		const ziel = formular();
		sperreDoppelt(ereignis(ziel));
		entsperre({ querySelectorAll: () => [ziel] });
		const erneut = ereignis(ziel);
		sperreDoppelt(erneut);
		expect(erneut.preventDefault).not.toHaveBeenCalled();
	});
});
