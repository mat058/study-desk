import { describe, it, expect } from 'vitest';
import {
	pruefeSession,
	pruefeWochenziel,
	pruefeModul,
	pruefeNeuesDatum,
	pruefeAbgabe,
	pruefeBewertung,
	pruefeAngaben,
	pruefeNachweisNote,
	bewertungVon,
	pruefeRegistrierung,
	pruefeLogin,
	pruefeName,
	pruefePasswortwechsel,
	pruefeKontoLoeschen,
	pruefeModulNote,
	pruefeNachtrag,
	pruefeNotenModul,
	pruefeAssessmentBis,
	pruefeMinusGrenzen
} from './validierung.js';

// Gültige Beispieldaten; die Tests ändern jeweils nur ein Feld
const gueltigesModul = {
	name: 'Prototyping',
	kuerzel: 'PT',
	semester: 'HS26',
	ects: '6',
	dozierende: 'B. Kühnis',
	farbe: '#3b82f6'
};

const gueltigeAbgabe = {
	moduleId: '674a1b2c3d4e5f6a7b8c9d0e',
	titel: 'Zwischenabgabe',
	typ: 'abgabe',
	datum: '2026-12-13',
	zeit: '18:00',
	prioritaet: 'hoch',
	status: 'offen',
	notiz: ''
};

describe('pruefeModul', () => {
	it('akzeptiert gültige Daten und wandelt ECTS in eine Zahl um', () => {
		const ergebnis = pruefeModul(gueltigesModul);
		expect(ergebnis.ok).toBe(true);
		expect(ergebnis.fehler).toEqual({});
		expect(ergebnis.werte.ects).toBe(6);
	});

	it('trimmt Texte und schreibt das Semester gross', () => {
		const ergebnis = pruefeModul({ ...gueltigesModul, name: '  Prototyping  ', semester: 'hs26' });
		expect(ergebnis.werte.name).toBe('Prototyping');
		expect(ergebnis.werte.semester).toBe('HS26');
	});

	it('Dozierende sind optional', () => {
		expect(pruefeModul({ ...gueltigesModul, dozierende: '' }).ok).toBe(true);
	});

	it('meldet Pflichtfelder, die fehlen', () => {
		const ergebnis = pruefeModul({});
		expect(ergebnis.ok).toBe(false);
		expect(Object.keys(ergebnis.fehler).sort()).toEqual([
			'ects',
			'farbe',
			'kuerzel',
			'name',
			'semester'
		]);
	});

	it('nur Leerzeichen zählen als leer', () => {
		expect(pruefeModul({ ...gueltigesModul, name: '   ' }).fehler.name).toBeDefined();
	});

	it('prüft die Textlängen', () => {
		expect(pruefeModul({ ...gueltigesModul, name: 'x'.repeat(100) }).ok).toBe(true);
		expect(pruefeModul({ ...gueltigesModul, name: 'x'.repeat(101) }).fehler.name).toBeDefined();
		expect(
			pruefeModul({ ...gueltigesModul, kuerzel: 'x'.repeat(11) }).fehler.kuerzel
		).toBeDefined();
		expect(
			pruefeModul({ ...gueltigesModul, dozierende: 'x'.repeat(201) }).fehler.dozierende
		).toBeDefined();
	});

	it('akzeptiert HS und FS, lehnt andere Semester ab', () => {
		expect(pruefeModul({ ...gueltigesModul, semester: 'FS27' }).ok).toBe(true);
		for (const falsch of ['2026', 'HS2026', 'WS26', 'HS6', '']) {
			expect(pruefeModul({ ...gueltigesModul, semester: falsch }).fehler.semester).toBeDefined();
		}
	});

	it('ECTS: nur ganze Zahlen von 1 bis 30', () => {
		expect(pruefeModul({ ...gueltigesModul, ects: '1' }).ok).toBe(true);
		expect(pruefeModul({ ...gueltigesModul, ects: '30' }).ok).toBe(true);
		for (const falsch of ['0', '31', '-3', '2.5', 'abc', '']) {
			expect(pruefeModul({ ...gueltigesModul, ects: falsch }).fehler.ects).toBeDefined();
		}
	});

	it('ECTS darf auch als Zahl ankommen', () => {
		expect(pruefeModul({ ...gueltigesModul, ects: 6 }).werte.ects).toBe(6);
	});

	it('lehnt Farben ausserhalb der Liste ab', () => {
		expect(pruefeModul({ ...gueltigesModul, farbe: '#000000' }).fehler.farbe).toBeDefined();
	});

	it('behandelt Werte, die kein Text sind, als leer', () => {
		const ergebnis = pruefeModul({ ...gueltigesModul, name: { $ne: '' } });
		expect(ergebnis.fehler.name).toBeDefined();
	});
});

describe('pruefeAbgabe', () => {
	it('akzeptiert gültige Daten', () => {
		const ergebnis = pruefeAbgabe(gueltigeAbgabe);
		expect(ergebnis.ok).toBe(true);
		expect(ergebnis.fehler).toEqual({});
	});

	it('setzt Standardwerte für leere optionale Felder', () => {
		const ergebnis = pruefeAbgabe({
			moduleId: gueltigeAbgabe.moduleId,
			titel: 'Test',
			datum: '2026-12-13'
		});
		expect(ergebnis.ok).toBe(true);
		expect(ergebnis.werte).toMatchObject({
			typ: 'abgabe',
			zeit: '23:59',
			prioritaet: 'mittel',
			status: 'offen',
			notiz: ''
		});
	});

	it('meldet nur Modul und Titel als Pflichtfelder', () => {
		const ergebnis = pruefeAbgabe({});
		expect(ergebnis.ok).toBe(false);
		expect(Object.keys(ergebnis.fehler).sort()).toEqual(['moduleId', 'titel']);
	});

	it('prüft die Titel-Länge', () => {
		expect(pruefeAbgabe({ ...gueltigeAbgabe, titel: 'x'.repeat(120) }).ok).toBe(true);
		expect(pruefeAbgabe({ ...gueltigeAbgabe, titel: 'x'.repeat(121) }).fehler.titel).toBeDefined();
	});

	it('lehnt Daten ab, die es nicht gibt', () => {
		for (const falsch of ['2026-02-30', '13.12.2026', 'morgen']) {
			expect(pruefeAbgabe({ ...gueltigeAbgabe, datum: falsch }).fehler.datum).toBeDefined();
		}
	});

	it('Uhrzeit: 00:00 und 23:59 gehen, 24:00 und 9:00 nicht', () => {
		expect(pruefeAbgabe({ ...gueltigeAbgabe, zeit: '00:00' }).ok).toBe(true);
		expect(pruefeAbgabe({ ...gueltigeAbgabe, zeit: '23:59' }).ok).toBe(true);
		for (const falsch of ['24:00', '9:00', '12:60', '12-30']) {
			expect(pruefeAbgabe({ ...gueltigeAbgabe, zeit: falsch }).fehler.zeit).toBeDefined();
		}
	});

	it('Prüfung ohne Uhrzeit: gültig, die Zeit bleibt leer (nicht still 23:59, D49)', () => {
		const ohneFeld = { ...gueltigeAbgabe, typ: 'pruefung' };
		delete ohneFeld.zeit;
		for (const daten of [{ ...gueltigeAbgabe, typ: 'pruefung', zeit: '' }, ohneFeld]) {
			const ergebnis = pruefeAbgabe(daten);
			expect(ergebnis.ok).toBe(true);
			expect(ergebnis.werte.zeit).toBe('');
		}
	});

	it('Prüfung mit Uhrzeit ist gültig, eine ungültige Uhrzeit nicht', () => {
		const ok = pruefeAbgabe({ ...gueltigeAbgabe, typ: 'pruefung', zeit: '10:00' });
		expect(ok.ok).toBe(true);
		expect(ok.werte.zeit).toBe('10:00');
		expect(
			pruefeAbgabe({ ...gueltigeAbgabe, typ: 'pruefung', zeit: '25:00' }).fehler.zeit
		).toBeDefined();
	});

	it('ungültiger Typ mit leerer Uhrzeit: nur der Typ-Fehler, Uhrzeit wird 23:59', () => {
		const ergebnis = pruefeAbgabe({ ...gueltigeAbgabe, typ: 'quiz', zeit: '' });
		expect(ergebnis.fehler.typ).toBeDefined();
		expect(ergebnis.fehler.zeit).toBeUndefined();
		expect(ergebnis.werte.zeit).toBe('23:59');
	});

	it('andere Typen ohne Uhrzeit bekommen weiterhin 23:59', () => {
		for (const typ of ['abgabe', 'uebung', 'praesentation']) {
			const ergebnis = pruefeAbgabe({ ...gueltigeAbgabe, typ, zeit: '' });
			expect(ergebnis.ok).toBe(true);
			expect(ergebnis.werte.zeit).toBe('23:59');
		}
	});

	it('lehnt Typ, Priorität und Status ausserhalb der Listen ab', () => {
		expect(pruefeAbgabe({ ...gueltigeAbgabe, typ: 'quiz' }).fehler.typ).toBeDefined();
		expect(
			pruefeAbgabe({ ...gueltigeAbgabe, prioritaet: 'extrem' }).fehler.prioritaet
		).toBeDefined();
		expect(pruefeAbgabe({ ...gueltigeAbgabe, status: 'fertig' }).fehler.status).toBeDefined();
	});

	it('akzeptiert alle Status-Werte', () => {
		for (const status of ['offen', 'in-arbeit', 'erledigt']) {
			expect(pruefeAbgabe({ ...gueltigeAbgabe, status }).ok).toBe(true);
		}
	});

	it('begrenzt die Notiz auf 2000 Zeichen', () => {
		expect(pruefeAbgabe({ ...gueltigeAbgabe, notiz: 'x'.repeat(2000) }).ok).toBe(true);
		expect(pruefeAbgabe({ ...gueltigeAbgabe, notiz: 'x'.repeat(2001) }).fehler.notiz).toBeDefined();
	});

	it('gibt bei Fehlern trotzdem die bereinigten Werte zurück (zum Befüllen des Formulars)', () => {
		const ergebnis = pruefeAbgabe({ ...gueltigeAbgabe, titel: '', notiz: '  Hinweis ' });
		expect(ergebnis.ok).toBe(false);
		expect(ergebnis.werte.notiz).toBe('Hinweis');
		expect(ergebnis.werte.datum).toBe('2026-12-13');
	});
});

describe('pruefeRegistrierung', () => {
	const gueltig = {
		name: 'Anna Muster',
		email: 'anna@students.zhaw.ch',
		passwort: 'geheim-123',
		passwortWiederholung: 'geheim-123'
	};

	it('akzeptiert gültige Daten', () => {
		const ergebnis = pruefeRegistrierung(gueltig);
		expect(ergebnis.ok).toBe(true);
		expect(ergebnis.fehler).toEqual({});
	});

	it('trimmt den Namen und schreibt die E-Mail klein', () => {
		const ergebnis = pruefeRegistrierung({
			...gueltig,
			name: '  Anna Muster ',
			email: '  Anna@Students.ZHAW.ch '
		});
		expect(ergebnis.werte).toEqual({ name: 'Anna Muster', email: 'anna@students.zhaw.ch' });
	});

	it('gibt nie ein Passwort in werte zurück', () => {
		const werte = pruefeRegistrierung(gueltig).werte;
		expect(JSON.stringify(werte)).not.toContain('geheim-123');
		expect(Object.keys(werte)).toEqual(['name', 'email']);
	});

	it('meldet alle Pflichtfelder, die fehlen', () => {
		const ergebnis = pruefeRegistrierung({});
		expect(ergebnis.ok).toBe(false);
		expect(Object.keys(ergebnis.fehler).sort()).toEqual([
			'email',
			'name',
			'passwort',
			'passwortWiederholung'
		]);
	});

	it('lehnt ungültige E-Mail-Adressen ab', () => {
		for (const email of ['anna', 'anna@', '@zhaw.ch', 'anna@zhaw', 'an na@zhaw.ch', 'a@@b.ch']) {
			expect(pruefeRegistrierung({ ...gueltig, email }).fehler.email, email).toBeDefined();
		}
	});

	it('lehnt eine zu lange E-Mail ab', () => {
		const email = 'a'.repeat(250) + '@b.ch';
		expect(pruefeRegistrierung({ ...gueltig, email }).fehler.email).toBeDefined();
	});

	it('verlangt mindestens 8 Zeichen beim Passwort', () => {
		const kurz = pruefeRegistrierung({
			...gueltig,
			passwort: '1234567',
			passwortWiederholung: '1234567'
		});
		expect(kurz.fehler.passwort).toContain('mindestens 8');
		const genau = pruefeRegistrierung({
			...gueltig,
			passwort: '12345678',
			passwortWiederholung: '12345678'
		});
		expect(genau.fehler.passwort).toBeUndefined();
	});

	it('begrenzt die Länge des Passworts', () => {
		const lang = 'x'.repeat(129);
		const ergebnis = pruefeRegistrierung({
			...gueltig,
			passwort: lang,
			passwortWiederholung: lang
		});
		expect(ergebnis.fehler.passwort).toContain('Maximal 128');
	});

	it('trimmt das Passwort nicht: Leerzeichen zählen mit', () => {
		const ergebnis = pruefeRegistrierung({
			...gueltig,
			passwort: '        ',
			passwortWiederholung: '        '
		});
		expect(ergebnis.fehler.passwort).toBeUndefined();
	});

	it('meldet, wenn die Wiederholung nicht übereinstimmt', () => {
		const ergebnis = pruefeRegistrierung({ ...gueltig, passwortWiederholung: 'anders-1234' });
		expect(ergebnis.fehler.passwortWiederholung).toContain('nicht überein');
		expect(ergebnis.fehler.passwort).toBeUndefined();
	});

	it('begrenzt die Länge des Namens', () => {
		expect(pruefeRegistrierung({ ...gueltig, name: 'x'.repeat(101) }).fehler.name).toBeDefined();
	});

	it('behandelt Nicht-Text (z. B. Dateien aus dem Formular) wie leere Eingaben', () => {
		const ergebnis = pruefeRegistrierung({
			name: 1,
			email: {},
			passwort: [],
			passwortWiederholung: null
		});
		expect(ergebnis.ok).toBe(false);
		expect(Object.keys(ergebnis.fehler)).toHaveLength(4);
	});
});

describe('pruefeLogin', () => {
	it('akzeptiert E-Mail und Passwort und kleinschreibt die E-Mail', () => {
		const ergebnis = pruefeLogin({ email: ' Anna@ZHAW.ch ', passwort: 'x' });
		expect(ergebnis.ok).toBe(true);
		expect(ergebnis.werte).toEqual({ email: 'anna@zhaw.ch', angemeldetBleiben: false });
	});

	it('liest die Checkbox «Angemeldet bleiben»', () => {
		expect(
			pruefeLogin({ email: 'a@b.ch', passwort: 'x', angemeldetBleiben: 'on' }).werte
				.angemeldetBleiben
		).toBe(true);
		expect(pruefeLogin({ email: 'a@b.ch', passwort: 'x' }).werte.angemeldetBleiben).toBe(false);
	});

	it('meldet fehlende Eingaben', () => {
		const ergebnis = pruefeLogin({});
		expect(ergebnis.ok).toBe(false);
		expect(Object.keys(ergebnis.fehler).sort()).toEqual(['email', 'passwort']);
	});

	it('gibt nie das Passwort in werte zurück', () => {
		expect(Object.keys(pruefeLogin({ email: 'a@b.ch', passwort: 'geheim' }).werte)).not.toContain(
			'passwort'
		);
	});

	it('lehnt riesige Passwörter ab, bevor sie an scrypt gehen', () => {
		expect(pruefeLogin({ email: 'a@b.ch', passwort: 'x'.repeat(129) }).ok).toBe(false);
	});

	it('lehnt E-Mail-Adressen über 254 Zeichen ab, wie die Registrierung', () => {
		const lang = `${'a'.repeat(250)}@b.ch`; // 255 Zeichen
		const ergebnis = pruefeLogin({ email: lang, passwort: 'x' });
		expect(ergebnis.ok).toBe(false);
		expect(ergebnis.fehler.email).toBe('Bitte eine gültige E-Mail-Adresse eingeben.');
		// Genau 254 Zeichen sind noch erlaubt
		expect(pruefeLogin({ email: `${'a'.repeat(249)}@b.ch`, passwort: 'x' }).ok).toBe(true);
	});
});

describe('pruefeAbgabe: Art des Termins (D49)', () => {
	const basis = { moduleId: 'm1', titel: 'Modulprüfung', typ: 'pruefung' };

	it('speichert «Noch offen» ohne Datum und Uhrzeit, Getipptes wird ignoriert', () => {
		const ergebnis = pruefeAbgabe({
			...basis,
			terminArt: 'offen',
			datum: '2027-01-10',
			zeit: '23:59'
		});
		expect(ergebnis.ok).toBe(true);
		expect(ergebnis.werte).toMatchObject({ datum: '', zeit: '' });
	});

	it('setzt bei «Nur Monat» Monat und Jahr zusammen', () => {
		const ergebnis = pruefeAbgabe({ ...basis, terminArt: 'monat', monat: '01', jahr: '2027' });
		expect(ergebnis.ok).toBe(true);
		expect(ergebnis.werte).toMatchObject({ datum: '2027-01', zeit: '' });
	});

	it('nimmt einen Monat ohne Feld terminArt an (Import, Seed)', () => {
		expect(pruefeAbgabe({ ...basis, datum: '2027-01' }).werte.terminArt).toBe('monat');
	});

	it.each([
		[{ monat: '', jahr: '2027' }],
		[{ monat: '13', jahr: '2027' }],
		[{ monat: '01', jahr: '' }]
	])('verlangt Monat und Jahr (%o)', (felder) => {
		const ergebnis = pruefeAbgabe({ ...basis, terminArt: 'monat', ...felder });
		expect(ergebnis.fehler.monat).toBe('Bitte Monat und Jahr wählen.');
	});

	it.each([
		['leeres Datum', { terminArt: 'datum', datum: '', zeit: '' }],
		['Monat und Jahr leer', { terminArt: 'monat', monat: '', jahr: '', zeit: '10:00' }]
	])('%s: ohne Fehler «Termin offen», Uhrzeit verworfen', (_name, felder) => {
		const ergebnis = pruefeAbgabe({ ...basis, ...felder });
		expect(ergebnis.ok).toBe(true);
		expect(ergebnis.werte).toMatchObject({ datum: '', zeit: '' });
	});

	it('meldet eine Uhrzeit ohne Datum beim Datum und behält sie im Feld (H5)', () => {
		const ergebnis = pruefeAbgabe({ ...basis, terminArt: 'datum', datum: '', zeit: '10:00' });
		expect(ergebnis.fehler.datum).toBe('Bitte ein Datum eingeben oder die Uhrzeit leeren.');
		expect(ergebnis.werte.zeit).toBe('10:00');
	});

	it('lehnt ein ungültiges Datum weiterhin ab', () => {
		const ergebnis = pruefeAbgabe({ ...basis, terminArt: 'datum', datum: '2027-02-30' });
		expect(ergebnis.fehler.datum).toBe('Bitte ein gültiges Datum eingeben (Jahr 2000 bis 2099).');
	});

	it('lehnt eine unbekannte Art ab', () => {
		expect(pruefeAbgabe({ ...basis, terminArt: 'egal' }).fehler.terminArt).toBeDefined();
	});

	it('speichert eine Prüfung ohne Uhrzeit mit leerer Zeit, nie 23:59', () => {
		const ergebnis = pruefeAbgabe({ ...basis, datum: '2027-01-10', zeit: '' });
		expect(ergebnis.ok).toBe(true);
		expect(ergebnis.werte.zeit).toBe('');
	});

	it('setzt bei anderen Typen ohne Uhrzeit weiterhin 23:59 ein (US-09)', () => {
		const ergebnis = pruefeAbgabe({ ...basis, typ: 'abgabe', datum: '2027-01-10', zeit: '' });
		expect(ergebnis.werte.zeit).toBe('23:59');
	});
});

describe('pruefeAbgabe: Ort und Gewichtung', () => {
	it.each([
		['', ''],
		['0', 0],
		['100', 100]
	])('Gewichtung «%s» ist gültig', (eingabe, erwartet) => {
		const ergebnis = pruefeAbgabe({ ...gueltigeAbgabe, gewichtung: eingabe });
		expect(ergebnis.ok).toBe(true);
		expect(ergebnis.werte.gewichtung).toBe(erwartet);
	});

	it.each(['101', '-1', '12.5', 'viel'])('lehnt Gewichtung «%s» beim Feld ab', (gewichtung) => {
		expect(pruefeAbgabe({ ...gueltigeAbgabe, gewichtung }).fehler.gewichtung).toBeDefined();
	});

	it('begrenzt den Ort auf 100 Zeichen, fehlende Felder sind leer', () => {
		expect(pruefeAbgabe({ ...gueltigeAbgabe, ort: 'x'.repeat(101) }).fehler.ort).toBeDefined();
		expect(pruefeAbgabe(gueltigeAbgabe).werte).toMatchObject({ ort: '', gewichtung: '' });
	});
});

describe('pruefeBewertung (D51)', () => {
	const note = (felder) => pruefeBewertung({ bewertung: 'note', gewichtung: '60', ...felder });

	it('alles leer ist gültig', () => {
		expect(pruefeBewertung({})).toEqual({
			fehler: {},
			werte: { bewertung: '', gewichtung: '', note: '', bestanden: '' }
		});
	});

	it.each([
		['0', 0],
		['100', 100]
	])('Gewichtung %s ist gültig', (gewichtung, erwartet) => {
		expect(note({ gewichtung }).werte.gewichtung).toBe(erwartet);
	});

	it.each(['101', '-1', '2.5', 'viel'])('Gewichtung %s ist ungültig', (gewichtung) => {
		expect(note({ gewichtung }).fehler.gewichtung).toBeDefined();
	});

	it.each([
		['1.0', 1],
		['6.0', 6],
		['5,25', 5.25],
		['4', 4]
	])('Note %s ist gültig', (eingabe, erwartet) => {
		const ergebnis = note({ note: eingabe });
		expect(ergebnis.fehler).toEqual({});
		expect(ergebnis.werte.note).toBe(erwartet);
	});

	it.each(['0.9', '6.1', '5.255', 'sehr gut'])('Note %s ist ungültig', (eingabe) => {
		expect(note({ note: eingabe }).fehler.note).toBeDefined();
	});

	it('lehnt eine Note ohne Gewichtung ab', () => {
		expect(note({ gewichtung: '', note: '5' }).fehler.note).toBe('Zuerst Gewichtung eingeben.');
	});

	it('leert, was nicht zur Bewertung passt', () => {
		const alle = { gewichtung: '60', note: '5', bestanden: 'ja' };
		expect(pruefeBewertung({ ...alle, bewertung: '' }).werte).toEqual({
			bewertung: '',
			gewichtung: '',
			note: '',
			bestanden: ''
		});
		expect(pruefeBewertung({ ...alle, bewertung: 'passfail' }).werte).toMatchObject({
			gewichtung: '',
			note: '',
			bestanden: 'ja'
		});
		expect(note({ bestanden: 'ja' }).werte.bestanden).toBe('');
	});

	it('lehnt unbekannte Werte ab', () => {
		expect(pruefeBewertung({ bewertung: 'sterne' }).fehler.bewertung).toBeDefined();
		expect(
			pruefeBewertung({ bewertung: 'passfail', bestanden: 'vielleicht' }).fehler.bestanden
		).toBeDefined();
	});

	it('alte Einträge: Gewichtung ohne Feld «bewertung» gilt als Note', () => {
		expect(pruefeBewertung({ gewichtung: 40 }).werte).toMatchObject({
			bewertung: 'note',
			gewichtung: 40
		});
		expect(bewertungVon({ gewichtung: 40 })).toBe('note');
		expect(bewertungVon({ gewichtung: '' })).toBe('');
		expect(bewertungVon({ bewertung: 'passfail' })).toBe('passfail');
	});

	it('pruefeAbgabe nimmt die Bewertung mit, den Hinweis nie', () => {
		const ergebnis = pruefeAbgabe({
			moduleId: 'm1',
			titel: 'Test',
			bewertung: 'note',
			gewichtung: '60',
			note: '5,5',
			hinweis: 'aus dem PDF'
		});
		expect(ergebnis.werte).toMatchObject({ bewertung: 'note', gewichtung: 60, note: 5.5 });
		expect(ergebnis.werte).not.toHaveProperty('hinweis');
	});
});

describe('Präsenzpflicht hat keine Bewertung (D52)', () => {
	const daten = {
		moduleId: 'm1',
		titel: 'Exkursion',
		typ: 'praesenz',
		bewertung: 'note',
		gewichtung: '20',
		note: '5.5',
		bestanden: 'ja'
	};

	it('leert alle Bewertungsfelder ohne Fehlermeldung', () => {
		const { ok, werte } = pruefeAbgabe(daten);
		expect(ok).toBe(true);
		expect(werte).toMatchObject({ bewertung: '', gewichtung: '', note: '', bestanden: '' });
	});

	it('meldet auch bei ungültigen Werten nichts', () => {
		expect(pruefeAbgabe({ ...daten, gewichtung: '999', note: 'x' }).ok).toBe(true);
	});

	it('gilt nicht für andere Typen', () => {
		expect(pruefeAbgabe({ ...daten, typ: 'pruefung', bestanden: '' }).werte.gewichtung).toBe(20);
	});
});

describe('pruefeModul: Infos zum Modul (US-17)', () => {
	const zeile = (i, felder) =>
		Object.fromEntries(Object.entries(felder).map(([name, wert]) => [`ln-${name}-${i}`, wert]));

	it('alle neuen Felder sind freiwillig', () => {
		const { ok, werte } = pruefeModul(gueltigesModul);
		expect(ok).toBe(true);
		expect(werte).toMatchObject({
			sprache: '',
			praesenz: '',
			notizen: '',
			leistungsnachweise: []
		});
	});

	it('liest Leistungsnachweise und wandelt Zahlen um', () => {
		const { ok, werte } = pruefeModul({
			...gueltigesModul,
			...zeile(0, {
				name: ' Modulendprüfung ',
				form: 'open book',
				bewertung: 'note',
				gewichtung: '60',
				dauer: '60'
			})
		});
		expect(ok).toBe(true);
		expect(werte.leistungsnachweise).toEqual([
			{ name: 'Modulendprüfung', form: 'open book', bewertung: 'note', gewichtung: 60, dauer: 60 }
		]);
	});

	it('Pass/Fail mit 0 % bleibt erhalten, Dauer 0 wird leer', () => {
		const { werte } = pruefeModul({
			...gueltigesModul,
			...zeile(0, { name: 'Übungen', bewertung: 'passfail', gewichtung: '0', dauer: '0' })
		});
		expect(werte.leistungsnachweise[0]).toMatchObject({
			bewertung: 'passfail',
			gewichtung: 0,
			dauer: ''
		});
	});

	it('eine geleerte Zeile fällt weg, auch wenn die Bewertung noch gewählt ist', () => {
		const { ok, werte } = pruefeModul({
			...gueltigesModul,
			...zeile(0, { name: '', form: '', bewertung: 'note', gewichtung: '', dauer: '' }),
			...zeile(1, { name: 'Projekt' })
		});
		expect(ok).toBe(true);
		expect(werte.leistungsnachweise.map((n) => n.name)).toEqual(['Projekt']);
	});

	it('meldet Fehler bei der Zeile, gezählt ohne die geleerten', () => {
		const { ok, fehler, werte } = pruefeModul({
			...gueltigesModul,
			...zeile(0, { name: '' }),
			...zeile(1, { name: '', gewichtung: '120', dauer: 'lang' })
		});
		expect(ok).toBe(false);
		expect(Object.keys(fehler).sort()).toEqual(['ln-dauer-0', 'ln-gewichtung-0', 'ln-name-0']);
		// Die Eingaben bleiben für das Formular erhalten
		expect(werte.leistungsnachweise[0]).toMatchObject({ gewichtung: '120', dauer: 'lang' });
	});

	it('prüft Längen und die Auswahl', () => {
		const { fehler } = pruefeModul({
			...gueltigesModul,
			sprache: 'x'.repeat(41),
			praesenz: 'x'.repeat(501),
			notizen: 'x'.repeat(2001),
			...zeile(0, { name: 'x'.repeat(101), form: 'x'.repeat(101), bewertung: 'sehr gut' })
		});
		expect(Object.keys(fehler).sort()).toEqual([
			'ln-bewertung-0',
			'ln-form-0',
			'ln-name-0',
			'notizen',
			'praesenz',
			'sprache'
		]);
	});

	it('Zeilenumbrüche zählen als ein Zeichen', () => {
		const notizen = `${'x'.repeat(1998)}\r\ny`;
		expect(pruefeModul({ ...gueltigesModul, notizen }).ok).toBe(true);
	});

	it('nimmt höchstens zehn Zeilen', () => {
		const viele = {};
		for (let i = 0; i < 12; i++) Object.assign(viele, zeile(i, { name: `Nachweis ${i}` }));
		expect(pruefeModul({ ...gueltigesModul, ...viele }).werte.leistungsnachweise).toHaveLength(10);
	});
});

describe('pruefeNachweisNote (D68)', () => {
	it('prüft die Note wie die Modulnote, leer löscht', () => {
		expect(pruefeNachweisNote({ note: '5,5' }, 'note').werte).toEqual({ note: 5.5 });
		expect(pruefeNachweisNote({ note: '' }, 'note').ok).toBe(true);
		expect(pruefeNachweisNote({ note: '7' }, 'note').fehler.note).toBeDefined();
	});

	it('nimmt bei Pass/Fail nur die drei Werte', () => {
		expect(pruefeNachweisNote({ bestanden: 'nein' }, 'passfail').werte).toEqual({
			bestanden: 'nein'
		});
		expect(pruefeNachweisNote({ bestanden: 'vielleicht' }, 'passfail').ok).toBe(false);
	});

	it('nimmt alt und altname nur aus Zeilen, die eines haben', () => {
		const daten = { 'ln-name-0': 'Prüfung', 'ln-alt-0': '0', 'ln-altname-0': 'Prüfung' };
		expect(pruefeModul(daten).werte.leistungsnachweise[0]).toMatchObject({
			alt: '0',
			altname: 'Prüfung'
		});
		// Eine geleerte Zeile bleibt entfernt, auch mit altname
		expect(pruefeModul({ 'ln-altname-0': 'Prüfung' }).werte.leistungsnachweise).toEqual([]);
	});
});

describe('pruefeAngaben (Termin-Details im Modul, D53)', () => {
	const eingabe = { bewertung: 'note', gewichtung: '60', note: '5,5', notiz: ' Formelsammlung ' };

	it('gibt genau die fünf änderbaren Felder zurück', () => {
		const { ok, werte } = pruefeAngaben(eingabe, 'pruefung');
		expect(ok).toBe(true);
		expect(werte).toEqual({
			bewertung: 'note',
			gewichtung: 60,
			note: 5.5,
			bestanden: '',
			notiz: 'Formelsammlung'
		});
	});

	it('lässt Titel, Datum, Status, Typ, Modul und Hinweis aus der Anfrage weg', () => {
		const fremd = {
			...eingabe,
			titel: 'Neu',
			datum: '2027-01-01',
			status: 'erledigt',
			typ: 'praesenz',
			moduleId: 'x',
			hinweis: 'überschrieben',
			ort: 'anders'
		};
		const { werte } = pruefeAngaben(fremd, 'pruefung');
		expect(Object.keys(werte).sort()).toEqual(
			['bestanden', 'bewertung', 'gewichtung', 'note', 'notiz'].sort()
		);
		// Der Typ kommt vom gespeicherten Termin, nicht aus der Anfrage
		expect(werte.note).toBe(5.5);
	});

	it('lehnt eine Note ohne Gewichtung ab und behält die Eingabe', () => {
		const { ok, fehler, werte } = pruefeAngaben({ bewertung: 'note', note: '5' }, 'abgabe');
		expect(ok).toBe(false);
		expect(fehler.note).toBe('Zuerst Gewichtung eingeben.');
		expect(werte.note).toBe('5');
	});

	it('leert bei der Präsenzpflicht die Bewertung, die Notiz bleibt', () => {
		const { ok, werte } = pruefeAngaben(eingabe, 'praesenz');
		expect(ok).toBe(true);
		expect(werte).toEqual({
			bewertung: '',
			gewichtung: '',
			note: '',
			bestanden: '',
			notiz: 'Formelsammlung'
		});
	});

	it('begrenzt die Notiz auf 2000 Zeichen', () => {
		const { fehler } = pruefeAngaben({ notiz: 'a'.repeat(2001) }, 'abgabe');
		expect(fehler.notiz).toBe('Maximal 2000 Zeichen erlaubt.');
		expect(pruefeAngaben({ notiz: 'a'.repeat(2000) }, 'abgabe').ok).toBe(true);
	});
});

describe('pruefeModulNote', () => {
	it('nimmt 1.0 bis 6.0 mit Komma oder Punkt', () => {
		expect(pruefeModulNote({ note: '4,75' }).werte.note).toBe(4.75);
		expect(pruefeModulNote({ note: ' 6 ' }).werte.note).toBe(6);
		expect(pruefeModulNote({ note: '1.0' }).ok).toBe(true);
	});

	it('leer ist erlaubt und löscht die Note', () => {
		expect(pruefeModulNote({ note: '' })).toMatchObject({ ok: true, werte: { note: '' } });
	});

	it.each(['6.1', '0.9', 'vier', '4.555', '-4', '1e1'])('lehnt «%s» ab', (note) => {
		const ergebnis = pruefeModulNote({ note });
		expect(ergebnis.ok).toBe(false);
		expect(ergebnis.fehler.note).toBeDefined();
	});
});

describe('pruefeNachtrag', () => {
	const zeile = (i, name, ects, note) => ({
		[`name-${i}`]: name,
		[`ects-${i}`]: ects,
		[`note-${i}`]: note
	});
	const kopf = { semester: 'FS26', assessmentBis: 'FS26' };

	it('ignoriert ganz leere Zeilen und wandelt Zahlen um', () => {
		const ergebnis = pruefeNachtrag({
			...kopf,
			...zeile(0, '', '', ''),
			...zeile(1, ' Recht ', '6', '3,5')
		});
		expect(ergebnis.ok).toBe(true);
		expect(ergebnis.werte.zeilen).toEqual([{ name: 'Recht', ects: 6, note: 3.5 }]);
		expect(ergebnis.werte.semester).toBe('FS26');
		expect(ergebnis.werte.assessmentBis).toBe('FS26');
	});

	it('zeigt bei einer halb leeren Zeile den Fehler im Feld der bereinigten Liste', () => {
		const ergebnis = pruefeNachtrag({
			...kopf,
			...zeile(0, '', '', ''),
			...zeile(1, 'Recht', '', '')
		});
		expect(ergebnis.ok).toBe(false);
		expect(Object.keys(ergebnis.fehler)).toEqual(['ects-0', 'note-0']);
		expect(ergebnis.werte.zeilen).toEqual([{ name: 'Recht', ects: '', note: '' }]);
	});

	it('lehnt ungültige ECTS und Noten ab', () => {
		const ergebnis = pruefeNachtrag({ ...kopf, ...zeile(0, 'Recht', '31', '6.1') });
		expect(ergebnis.fehler['ects-0']).toBeDefined();
		expect(ergebnis.fehler['note-0']).toBeDefined();
	});

	it('lehnt denselben Namen zweimal ab', () => {
		const ergebnis = pruefeNachtrag({
			...kopf,
			...zeile(0, 'Recht', '6', '4'),
			...zeile(1, 'recht', '6', '5')
		});
		expect(ergebnis.fehler['name-1']).toBeDefined();
	});

	it('verlangt mindestens eine Zeile und erlaubt höchstens 20', () => {
		expect(pruefeNachtrag(kopf).fehler.formular).toBeDefined();
		const viele = {};
		for (let i = 0; i < 21; i++) Object.assign(viele, zeile(i, `M${i}`, '3', '4'));
		expect(pruefeNachtrag({ ...kopf, ...viele }).fehler.formular).toContain('20');
	});

	it('prüft Semester und «Assessment bis»', () => {
		const ergebnis = pruefeNachtrag({
			semester: 'X',
			assessmentBis: 'bald',
			...zeile(0, 'R', '6', '4')
		});
		expect(ergebnis.fehler.semester).toBeDefined();
		expect(ergebnis.fehler.assessmentBis).toBeDefined();
	});
});

describe('pruefeNotenModul', () => {
	const gut = { name: 'Recht', ects: '6', note: '4.5', semester: 'FS26' };

	it('nimmt ein vollständiges Modul', () => {
		expect(pruefeNotenModul(gut)).toMatchObject({
			ok: true,
			werte: { name: 'Recht', ects: 6, note: 4.5, semester: 'FS26' }
		});
	});

	it('verlangt alle vier Angaben', () => {
		const { fehler } = pruefeNotenModul({});
		expect(Object.keys(fehler).sort()).toEqual(['ects', 'name', 'note', 'semester']);
	});
});

describe('pruefeAssessmentBis', () => {
	it('erlaubt ein Semester oder leer', () => {
		expect(pruefeAssessmentBis({ assessmentBis: 'fs26' })).toMatchObject({
			ok: true,
			werte: { assessmentBis: 'FS26' }
		});
		expect(pruefeAssessmentBis({ assessmentBis: '' }).ok).toBe(true);
		expect(pruefeAssessmentBis({ assessmentBis: 'irgendwann' }).ok).toBe(false);
	});
});

describe('pruefeName (Einstellungen, D59)', () => {
	it('gibt den getrimmten Namen zurück', () => {
		expect(pruefeName({ name: '  Anna Muster ' })).toEqual({
			ok: true,
			fehler: {},
			werte: { name: 'Anna Muster' }
		});
	});

	it('lehnt leer und über 100 Zeichen ab', () => {
		expect(pruefeName({ name: '   ' }).fehler.name).toBeTruthy();
		expect(pruefeName({ name: 'a'.repeat(101) }).fehler.name).toBeTruthy();
	});
});

describe('pruefePasswortwechsel (D59)', () => {
	const gueltig = {
		aktuellesPasswort: 'altes-passwort',
		neuesPasswort: 'neues-passwort',
		neuesPasswortWiederholung: 'neues-passwort'
	};
	const fehlerVon = (daten) => pruefePasswortwechsel({ ...gueltig, ...daten }).fehler;

	it('nimmt gültige Angaben an', () => {
		expect(pruefePasswortwechsel(gueltig).ok).toBe(true);
	});

	it('gibt Passwörter nie in werte zurück', () => {
		expect(pruefePasswortwechsel(gueltig).werte).toEqual({});
		expect(pruefePasswortwechsel({}).werte).toEqual({});
	});

	it('verlangt das aktuelle Passwort', () => {
		expect(fehlerVon({ aktuellesPasswort: '' }).aktuellesPasswort).toBeTruthy();
		expect(fehlerVon({ aktuellesPasswort: 'a'.repeat(129) }).aktuellesPasswort).toBeTruthy();
	});

	it('wendet auf das neue Passwort dieselben Regeln an wie die Registrierung', () => {
		for (const neu of ['', 'kurz', 'a'.repeat(129)]) {
			const registrierung = pruefeRegistrierung({ passwort: neu });
			const wechsel = fehlerVon({ neuesPasswort: neu, neuesPasswortWiederholung: neu });
			expect(wechsel.neuesPasswort).toBe(registrierung.fehler.passwort);
		}
	});

	it('verlangt eine passende Wiederholung', () => {
		expect(fehlerVon({ neuesPasswortWiederholung: '' }).neuesPasswortWiederholung).toBeTruthy();
		expect(
			fehlerVon({ neuesPasswortWiederholung: 'anders-12' }).neuesPasswortWiederholung
		).toBeTruthy();
	});

	it('lehnt das alte Passwort als neues ab', () => {
		const fehler = fehlerVon({
			neuesPasswort: 'altes-passwort',
			neuesPasswortWiederholung: 'altes-passwort'
		});
		expect(fehler.neuesPasswort).toBeTruthy();
	});
});

describe('pruefeKontoLoeschen (D59)', () => {
	it('verlangt das Passwort und gibt es nicht zurück', () => {
		expect(pruefeKontoLoeschen({}).fehler.passwortLoeschen).toBeTruthy();
		const ergebnis = pruefeKontoLoeschen({ passwortLoeschen: 'geheim-123' });
		expect(ergebnis).toEqual({ ok: true, fehler: {}, werte: {} });
	});
});

describe('pruefeMinusGrenzen (D60)', () => {
	const pruefe = (minusAssessment, minusHauptstudium = '') =>
		pruefeMinusGrenzen({ minusAssessment, minusHauptstudium });

	it('leer heisst Standard (null)', () => {
		expect(pruefe(' ', '')).toEqual({
			ok: true,
			fehler: {},
			werte: { minusAssessment: null, minusHauptstudium: null }
		});
		expect(pruefeMinusGrenzen({}).ok).toBe(true);
	});

	it('erlaubt 0 bis 60 in halben Schritten, mit Komma oder Punkt', () => {
		expect(pruefe('0', '60').werte).toEqual({ minusAssessment: 0, minusHauptstudium: 60 });
		expect(pruefe('8,5', '12.0').werte).toEqual({ minusAssessment: 8.5, minusHauptstudium: 12 });
	});

	it('meldet ungültige Werte am Feld und behält den Text', () => {
		for (const wert of ['-1', '60.5', '61', '8.3', 'zwölf', '1e1', '0x10']) {
			const ergebnis = pruefe(wert, '18');
			expect(ergebnis.ok, wert).toBe(false);
			expect(Object.keys(ergebnis.fehler)).toEqual(['minusAssessment']);
			expect(ergebnis.werte.minusAssessment).toBe(wert);
		}
	});
});

describe('pruefeSession (US-34)', () => {
	const regeln = { modulIds: ['m1'], heute: '2026-12-30' };
	const gueltig = {
		moduleId: 'm1',
		datum: '2026-12-30',
		stunden: '1',
		minuten: '10',
		notiz: ' x '
	};
	const pruefe = (aenderung) => pruefeSession({ ...gueltig, ...aenderung }, regeln);

	it('rechnet Stunden und Minuten zu Minuten zusammen', () => {
		const { ok, werte } = pruefe({});
		expect(ok).toBe(true);
		expect(werte).toMatchObject({ moduleId: 'm1', dauer: 70, notiz: 'x' });
	});

	it('leere Felder zählen als 0; Grenzen 1 Minute und 24 Stunden', () => {
		expect(pruefe({ stunden: '', minuten: '1' }).werte.dauer).toBe(1);
		expect(pruefe({ stunden: '24', minuten: '' }).werte.dauer).toBe(1440);
		expect(pruefe({ stunden: '', minuten: '' }).fehler.minuten).toBeTruthy();
		expect(pruefe({ stunden: '24', minuten: '1' }).fehler.stunden).toBeTruthy();
	});

	it('lehnt Kommazahlen, negative Werte und 60 Minuten ab', () => {
		expect(pruefe({ stunden: '1.5' }).fehler.stunden).toBeTruthy();
		expect(pruefe({ minuten: '-5' }).fehler.minuten).toBeTruthy();
		expect(pruefe({ minuten: '60' }).fehler.minuten).toBeTruthy();
	});

	it('lehnt Zukunft, ungültiges Datum und fremde Module ab', () => {
		expect(pruefe({ datum: '2026-12-31' }).fehler.datum).toBeTruthy();
		expect(pruefe({ datum: '2026-02-30' }).fehler.datum).toBeTruthy();
		expect(pruefe({ datum: '' }).fehler.datum).toBeTruthy();
		expect(pruefe({ moduleId: 'fremd' }).fehler.moduleId).toBeTruthy();
	});

	it('begrenzt die Notiz', () => {
		expect(pruefe({ notiz: 'a'.repeat(201) }).fehler.notiz).toBeTruthy();
	});
});

describe('pruefeWochenziel', () => {
	const pruefe = (wochenziel) => pruefeWochenziel({ wochenziel });

	it('leer heisst kein Ziel; halbe Stunden mit Komma oder Punkt', () => {
		expect(pruefe('').werte.wochenziel).toBeNull();
		expect(pruefe('10').werte.wochenziel).toBe(10);
		expect(pruefe('7,5').werte.wochenziel).toBe(7.5);
		expect(pruefe('100').ok).toBe(true);
	});

	it('lehnt 0, mehr als 100, Viertelstunden und Text ab', () => {
		for (const wert of ['0', '101', '2.25', 'viel', '-3']) {
			expect(pruefe(wert).fehler.wochenziel, wert).toBeTruthy();
		}
	});
});

describe('pruefeModul: E-Mail der Dozierenden (10r)', () => {
	const mit = (dozierendeEmail) => pruefeModul({ ...gueltigesModul, dozierendeEmail });

	it('ist freiwillig: ohne Feld oder leer ist gültig', () => {
		expect(pruefeModul(gueltigesModul).werte.dozierendeEmail).toBe('');
		expect(mit('  ').ok).toBe(true);
	});

	it('übernimmt eine Adresse ohne Ränder', () => {
		expect(mit(' anna.muster@zhaw.ch ').werte.dozierendeEmail).toBe('anna.muster@zhaw.ch');
	});

	it.each(['anna', 'a@b', 'a@b.ch, c@d.ch', `${'x'.repeat(250)}@b.ch`])('lehnt «%s» ab', (wert) => {
		expect(mit(wert).fehler.dozierendeEmail).toBeDefined();
	});
});

describe('pruefeNeuesDatum (10r, Kalender «Ohne Datum»)', () => {
	it('setzt ohne Uhrzeit 23:59, bei Prüfungen bleibt sie leer', () => {
		expect(pruefeNeuesDatum('2027-01-15', 'abgabe').werte).toEqual({
			datum: '2027-01-15',
			zeit: '23:59'
		});
		expect(pruefeNeuesDatum('2027-01-15', 'pruefung').werte.zeit).toBe('');
	});

	it.each(['', '2027-02-30', '0202-01-01', '2027-01', 'morgen', undefined])(
		'lehnt «%s» ab',
		(datum) => {
			expect(pruefeNeuesDatum(datum, 'abgabe').fehler).toBeTruthy();
		}
	);
});
