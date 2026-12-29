import { describe, it, expect } from 'vitest';
import { DEMO_EMAIL, istDemoKonto } from './demo.js';

describe('istDemoKonto', () => {
	it('erkennt das Demo-Konto unabhängig von Schreibweise und Leerzeichen', () => {
		expect(istDemoKonto(DEMO_EMAIL)).toBe(true);
		expect(istDemoKonto(' Demo@StudyDesk.example ')).toBe(true);
	});

	it('alle anderen Konten sind keine Demo-Konten', () => {
		expect(istDemoKonto('anna@example.com')).toBe(false);
		expect(istDemoKonto(undefined)).toBe(false);
	});
});
