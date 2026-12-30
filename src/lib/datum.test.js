import { describe, it, expect } from 'vitest';
import {
	heuteZuerich,
	jetztZuerich,
	istUeberfaellig,
	formatiereDatumKurz,
	formatiereTagLang,
	formatiereTagMonat,
	datumPlusTage,
	fristAusWoche,
	tageBis,
	formatiereDatum,
	istEchtesDatum,
	vergleicheNachFrist,
	terminArt,
	fristDatum,
	istEchterMonat,
	zeitFuersFeld,
	zuerichNachUtc,
	arbeitswoche,
	formatiereWoche
} from './datum.js';

// Alle Zeitpunkte sind UTC (Z). Zürich ist im Winter UTC+1, im Sommer UTC+2.

describe('heuteZuerich / jetztZuerich', () => {
	it('rechnet im Winter UTC+1', () => {
		expect(jetztZuerich(new Date('2026-12-13T21:00:00Z'))).toEqual({
			datum: '2026-12-13',
			zeit: '22:00'
		});
	});

	it('rechnet im Sommer UTC+2', () => {
		expect(jetztZuerich(new Date('2026-07-01T10:30:00Z'))).toEqual({
			datum: '2026-07-01',
			zeit: '12:30'
		});
	});

	it('ist in Zürich schon der nächste Tag, wenn es in UTC noch spät ist', () => {
		// 23:30 UTC = 00:30 am 14.12. in Zürich
		expect(heuteZuerich(new Date('2026-12-13T23:30:00Z'))).toBe('2026-12-14');
	});

	it('zeigt Mitternacht als 00:00 (nicht 24:00)', () => {
		expect(jetztZuerich(new Date('2026-12-13T23:00:00Z')).zeit).toBe('00:00');
	});
});

describe('istUeberfaellig', () => {
	it('Deadline heute 23:59, es ist 22:00 in Zürich = nicht überfällig', () => {
		const jetzt = new Date('2026-12-13T21:00:00Z'); // 22:00 in Zürich
		expect(istUeberfaellig('2026-12-13', '23:59', jetzt)).toBe(false);
	});

	it('Deadline gestern 23:59, es ist 00:00 in Zürich = überfällig', () => {
		const jetzt = new Date('2026-12-13T23:00:00Z'); // 00:00 am 14.12. in Zürich
		expect(istUeberfaellig('2026-12-13', '23:59', jetzt)).toBe(true);
	});

	it('rechnet in Zürcher Zeit, nicht in UTC (Netlify-Server)', () => {
		// Sommer: 22:30 UTC am 1.7. = 00:30 am 2.7. in Zürich.
		// In UTC wäre die Frist «1.7. 23:59» noch offen, in Zürich ist sie vorbei.
		const jetzt = new Date('2026-07-01T22:30:00Z');
		expect(istUeberfaellig('2026-07-01', '23:59', jetzt)).toBe(true);
	});

	it('vergleicht auch die Uhrzeit: genau zur Frist noch nicht überfällig, eine Minute später schon', () => {
		const jetzt = new Date('2026-12-13T17:00:00Z'); // 18:00 in Zürich
		expect(istUeberfaellig('2026-12-13', '18:00', jetzt)).toBe(false);
		expect(istUeberfaellig('2026-12-13', '17:59', jetzt)).toBe(true);
	});

	it('Deadline in der Zukunft = nicht überfällig', () => {
		const jetzt = new Date('2026-12-13T12:00:00Z');
		expect(istUeberfaellig('2026-12-20', '23:59', jetzt)).toBe(false);
	});

	it('ohne Uhrzeit gilt 23:59', () => {
		const jetzt = new Date('2026-12-13T21:00:00Z'); // 22:00 in Zürich
		expect(istUeberfaellig('2026-12-13', undefined, jetzt)).toBe(false);
	});
});

describe('tageBis', () => {
	const jetzt = new Date('2026-12-13T21:00:00Z'); // 13.12., 22:00 in Zürich

	it('heute = 0, morgen = 1, gestern = -1', () => {
		expect(tageBis('2026-12-13', jetzt)).toBe(0);
		expect(tageBis('2026-12-14', jetzt)).toBe(1);
		expect(tageBis('2026-12-12', jetzt)).toBe(-1);
	});

	it('zählt über den Monatswechsel', () => {
		expect(tageBis('2027-01-10', jetzt)).toBe(28);
	});

	it('bleibt über die Umstellung auf Sommerzeit korrekt', () => {
		// Sommerzeit beginnt am 29.3.2026 (der Tag hat nur 23 Stunden)
		const vorher = new Date('2026-03-28T12:00:00Z');
		expect(tageBis('2026-03-30', vorher)).toBe(2);
	});

	it('rechnet mit dem Zürcher Tag, nicht mit dem UTC-Tag', () => {
		const spaet = new Date('2026-12-13T23:30:00Z'); // in Zürich schon der 14.12.
		expect(tageBis('2026-12-14', spaet)).toBe(0);
	});
});

describe('formatiereDatum', () => {
	it('macht aus YYYY-MM-DD ein DD.MM.YYYY', () => {
		expect(formatiereDatum('2026-12-13')).toBe('13.12.2026');
	});

	it('gibt bei ungültigem Format einen leeren Text zurück', () => {
		expect(formatiereDatum('13.12.2026')).toBe('');
		expect(formatiereDatum('')).toBe('');
	});
});

describe('istEchtesDatum', () => {
	it('akzeptiert echte Daten, auch den 29. Februar im Schaltjahr', () => {
		expect(istEchtesDatum('2026-12-13')).toBe(true);
		expect(istEchtesDatum('2028-02-29')).toBe(true);
	});

	it('lehnt Daten ab, die es nicht gibt', () => {
		expect(istEchtesDatum('2026-02-30')).toBe(false);
		expect(istEchtesDatum('2026-02-29')).toBe(false);
		expect(istEchtesDatum('2026-13-01')).toBe(false);
		expect(istEchtesDatum('2026-00-10')).toBe(false);
	});

	it('lehnt falsche Formate und Nicht-Texte ab', () => {
		expect(istEchtesDatum('13.12.2026')).toBe(false);
		expect(istEchtesDatum('')).toBe(false);
		expect(istEchtesDatum(undefined)).toBe(false);
	});
});

describe('formatiereDatumKurz', () => {
	it('kürzt das Jahr auf zwei Ziffern', () => {
		expect(formatiereDatumKurz('2026-11-18')).toBe('18.11.26');
	});

	it('gibt bei ungültigem Format einen leeren Text zurück', () => {
		expect(formatiereDatumKurz('18.11.2026')).toBe('');
		expect(formatiereDatumKurz(undefined)).toBe('');
	});
});

describe('datumPlusTage', () => {
	it('rechnet vor und zurück, auch über Monats- und Jahresgrenzen', () => {
		expect(datumPlusTage('2026-12-01', 3)).toBe('2026-12-04');
		expect(datumPlusTage('2026-12-31', 1)).toBe('2027-01-01');
		expect(datumPlusTage('2026-03-01', -1)).toBe('2026-02-28');
	});

	it('bleibt über die Sommerzeit-Umstellung beim richtigen Tag', () => {
		expect(datumPlusTage('2026-03-28', 2)).toBe('2026-03-30');
		expect(datumPlusTage('2026-10-24', 2)).toBe('2026-10-26');
	});
});

describe('fristAusWoche (10l)', () => {
	const DIENSTAG = 2;
	const SONNTAG = 7;

	it('rechnet ab dem Montag der Woche, der Sonntag gehört zur Woche davor', () => {
		expect(fristAusWoche('2026-09-20', DIENSTAG, 1)).toBe('2026-09-22');
		expect(fristAusWoche('2026-12-20', DIENSTAG, 1)).toBe('2026-12-22');
		// Montag und Freitag derselben Woche ergeben dasselbe
		expect(fristAusWoche('2026-09-14', SONNTAG, 0)).toBe('2026-09-20');
		expect(fristAusWoche('2026-09-18', SONNTAG, 0)).toBe('2026-09-20');
		expect(fristAusWoche('2026-09-20', SONNTAG, 0)).toBe('2026-09-20');
	});

	it('geht über Monats- und Jahresgrenzen', () => {
		expect(fristAusWoche('2026-09-30', SONNTAG, 0)).toBe('2026-10-04');
		expect(fristAusWoche('2026-12-31', DIENSTAG, 1)).toBe('2027-01-05');
		expect(fristAusWoche('2027-01-01', 1, 0)).toBe('2026-12-28');
	});

	it('bleibt über die Sommerzeit-Umstellung beim richtigen Tag', () => {
		expect(fristAusWoche('2026-03-29', DIENSTAG, 1)).toBe('2026-03-31');
		expect(fristAusWoche('2026-10-25', DIENSTAG, 1)).toBe('2026-10-27');
	});
});

describe('formatiereTagLang', () => {
	it('Wochentag, Tag und Monat auf Deutsch', () => {
		expect(formatiereTagLang(new Date('2026-12-01T13:00:00Z'))).toBe('Dienstag, 1. Dezember');
	});

	it('rechnet in Zürcher Zeit: 23:30 UTC am 1.12. ist in Zürich schon Mittwoch', () => {
		expect(formatiereTagLang(new Date('2026-12-01T23:30:00Z'))).toBe('Mittwoch, 2. Dezember');
	});
});

describe('formatiereTagMonat', () => {
	it('nur Tag und Monat', () => {
		expect(formatiereTagMonat('2026-11-22')).toBe('22.11.');
	});
});

describe('vergleicheNachFrist', () => {
	const frist = (datum, zeit = '23:59') => ({ datum, zeit });

	it('ordnet nach Datum und Uhrzeit, ohne Termin ans Ende', () => {
		const liste = [frist('', ''), frist('2026-12-10', '10:00'), frist('2026-12-10', '08:00')];
		expect(liste.sort(vergleicheNachFrist).map((a) => a.zeit)).toEqual(['08:00', '10:00', '']);
	});

	it('gleiche Fristen und zweimal ohne Termin sind gleich', () => {
		expect(vergleicheNachFrist(frist('', ''), frist('', ''))).toBe(0);
		expect(vergleicheNachFrist(frist('2026-12-10'), frist('2026-12-10'))).toBe(0);
	});
});

describe('Nur Monat (D49)', () => {
	// 31.01.2027, 12:00 in Zürich (Winterzeit, UTC+1)
	const AM_31 = new Date('2027-01-31T11:00:00Z');
	const AM_1 = new Date('2027-01-31T23:30:00Z'); // in Zürich schon der 1. Februar

	it('erkennt die drei Arten von Termin', () => {
		expect(terminArt('2027-01-29')).toBe('datum');
		expect(terminArt('2027-01')).toBe('monat');
		expect(terminArt('')).toBe('offen');
	});

	it.each([
		['2027-01', '2027-01-31'],
		['2027-02', '2027-02-28'],
		['2028-02', '2028-02-29'],
		['2026-12', '2026-12-31'],
		['2027-04', '2027-04-30']
	])('Frist von %s ist der letzte Tag %s', (monat, frist) => {
		expect(fristDatum(monat)).toBe(frist);
	});

	it('ist am 31. noch nicht überfällig, am 1. schon', () => {
		expect(istUeberfaellig('2027-01', '', AM_31)).toBe(false);
		expect(istUeberfaellig('2027-01', '', AM_1)).toBe(true);
	});

	it('ein Datum ohne Uhrzeit gilt bis Tagesende', () => {
		expect(istUeberfaellig('2027-01-31', '', AM_31)).toBe(false);
		expect(istUeberfaellig('2027-01-31', '', AM_1)).toBe(true);
		expect(istUeberfaellig('', '', AM_1)).toBe(false);
	});

	it('sortiert nach Frist, am selben Tag Uhrzeit, ohne Uhrzeit, Monat; offen am Ende', () => {
		const liste = [
			{ datum: '', zeit: '' },
			{ datum: '2027-02-01', zeit: '08:00' },
			{ datum: '2027-01', zeit: '' },
			{ datum: '2027-01-31', zeit: '' },
			{ datum: '2027-01-31', zeit: '23:59' },
			{ datum: '2027-01-15', zeit: '10:00' }
		];
		expect(liste.sort(vergleicheNachFrist).map((e) => `${e.datum} ${e.zeit}`)).toEqual([
			'2027-01-15 10:00',
			'2027-01-31 23:59',
			'2027-01-31 ',
			'2027-01 ',
			'2027-02-01 08:00',
			' '
		]);
	});

	it('zeigt den Monat ausgeschrieben, nie NaN oder leer', () => {
		for (const format of [formatiereDatum, formatiereDatumKurz, formatiereTagMonat]) {
			expect(format('2027-01')).toBe('Januar 2027');
		}
		expect(tageBis('2027-01', AM_31)).toBe(0);
		expect(istEchterMonat('2027-13')).toBe(false);
	});
});

describe('zeitFuersFeld', () => {
	it('zeigt die Standardzeit leer, damit nie 23:59 vorgeschrieben wird', () => {
		expect(zeitFuersFeld('abgabe', '23:59')).toBe('');
		expect(zeitFuersFeld('uebung', '23:59')).toBe('');
	});

	it('zeigt eigene Zeiten und bei Prüfungen auch 23:59', () => {
		expect(zeitFuersFeld('abgabe', '12:00')).toBe('12:00');
		expect(zeitFuersFeld('pruefung', '23:59')).toBe('23:59');
		expect(zeitFuersFeld('abgabe', undefined)).toBe('');
	});
});

describe('zuerichNachUtc (10p)', () => {
	const utc = (datum, zeit) => zuerichNachUtc(datum, zeit).toISOString().slice(0, 16);

	it('zieht im Winter 1 und im Sommer 2 Stunden ab', () => {
		expect(utc('2027-01-15', '13:30')).toBe('2027-01-15T12:30');
		expect(utc('2027-07-15', '13:30')).toBe('2027-07-15T11:30');
		expect(utc('2027-01-01', '00:30')).toBe('2026-12-31T23:30');
	});

	it('stimmt rund um die Umstellung am 28.03.2027', () => {
		expect(utc('2027-03-27', '12:00')).toBe('2027-03-27T11:00');
		expect(utc('2027-03-28', '01:30')).toBe('2027-03-28T00:30');
		expect(utc('2027-03-28', '03:00')).toBe('2027-03-28T01:00');
		expect(utc('2027-03-29', '12:00')).toBe('2027-03-29T10:00');
	});

	it('stimmt rund um die Umstellung am 31.10.2027', () => {
		expect(utc('2027-10-30', '12:00')).toBe('2027-10-30T10:00');
		expect(utc('2027-10-31', '01:30')).toBe('2027-10-30T23:30');
		expect(utc('2027-10-31', '03:30')).toBe('2027-10-31T02:30');
		expect(utc('2027-11-01', '12:00')).toBe('2027-11-01T11:00');
	});

	it('liefert auch für die übersprungene Stunde eine gültige Zeit', () => {
		expect(utc('2027-03-28', '02:30')).toBe('2027-03-28T01:30');
	});
});

describe('istEchtesDatum: nur plausible Jahre (Security-Check 10p)', () => {
	it('lehnt Jahre ausserhalb von 2000–2099 ab', () => {
		for (const datum of ['0999-01-01', '1999-12-31', '2100-01-01', '9999-12-31']) {
			expect(istEchtesDatum(datum), datum).toBe(false);
		}
		expect(istEchtesDatum('2000-01-01')).toBe(true);
		expect(istEchtesDatum('2099-12-31')).toBe(true);
	});
});

describe('Arbeitswoche (D67)', () => {
	it('geht von Montag bis Freitag, auch vom Sonntag aus', () => {
		expect(arbeitswoche('2026-11-08')).toEqual([
			'2026-11-02',
			'2026-11-03',
			'2026-11-04',
			'2026-11-05',
			'2026-11-06'
		]);
	});

	it.each([
		['2026-11-06', '02.–06.11.2026'],
		['2026-12-04', '30.11.–04.12.2026'],
		['2027-01-01', '28.12.2026–01.01.2027']
	])('%s → %s', (datum, text) => {
		expect(formatiereWoche(datum)).toBe(text);
	});
});
