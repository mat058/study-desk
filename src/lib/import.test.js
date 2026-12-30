import { describe, it, expect } from 'vitest';
import {
	MAX_PDF_BYTES,
	MAX_ZEILEN,
	pruefePdf,
	bereinigeVorschlaege,
	ergaenzeGruende,
	waehleVor,
	angekreuztNachSammelKnopf,
	waehleNeueDuplikateAb,
	leseZeilen,
	pruefeZeilen,
	importMeldung,
	leseFrist,
	limitKontoMeldung,
	VERGANGEN,
	gruppenStand,
	klickeGruppe,
	folgtDerFrist
} from './import.js';

const HEUTE = '2026-12-24';
const MODUL = '674a1b2c3d4e5f6a7b8c9d0e';

// Ein Eintrag, wie ihn die KI liefert; einzelne Felder lassen sich überschreiben
function eintrag(felder = {}) {
	return {
		titel: 'Projektabgabe',
		typ: 'abgabe',
		datum: '2027-01-10',
		zeit: '23:59',
		unsicher: false,
		hinweis: '',
		...felder
	};
}

// Eine Zeile der Vorschau, wie sie nach der Bereinigung aussieht
function zeile(felder = {}) {
	return bereinigeVorschlaege([eintrag(felder)])[0];
}

// Ganzer Weg von der KI-Antwort bis zur Vorschau
function vorschau(eintraege, vorhandene = []) {
	return waehleVor(ergaenzeGruende(bereinigeVorschlaege(eintraege), vorhandene, HEUTE));
}

function pdf(inhalt = '%PDF-1.7 …', name = 'plan.pdf', type = 'application/pdf') {
	return new File([inhalt], name, { type });
}

describe('pruefePdf', () => {
	it('nimmt ein PDF an, auch mit grosser Endung', async () => {
		expect(await pruefePdf([pdf()])).toEqual({ datei: expect.any(File) });
		expect(await pruefePdf([pdf('%PDF-1.4', 'PLAN.PDF')])).toEqual({ datei: expect.any(File) });
	});

	it('lehnt keine Datei, leeres Feld, Text und mehrere Dateien ab', async () => {
		expect(await pruefePdf([])).toEqual({ grund: 'keine-datei' });
		expect(await pruefePdf([pdf('', '', 'application/octet-stream')])).toEqual({
			grund: 'keine-datei'
		});
		expect(await pruefePdf(['kein File'])).toEqual({ grund: 'keine-datei' });
		expect(await pruefePdf([pdf(), pdf()])).toEqual({ grund: 'mehrere-dateien' });
	});

	it('prüft Endung, MIME-Typ und Anfang des Inhalts einzeln', async () => {
		expect(await pruefePdf([pdf('%PDF-1.7', 'plan.docx')])).toEqual({ grund: 'kein-pdf' });
		expect(await pruefePdf([pdf('%PDF-1.7', 'plan.pdf', 'text/plain')])).toEqual({
			grund: 'kein-pdf'
		});
		expect(await pruefePdf([pdf('<html>')])).toEqual({ grund: 'kein-pdf' });
		expect(await pruefePdf([pdf('')])).toEqual({ grund: 'kein-pdf' });
	});

	it('gibt genau die geprüfte Datei zurück, auch wenn Ungültiges davor steht', async () => {
		const echt = pdf();
		const ohneName = pdf('<html>', '');
		expect((await pruefePdf(['Text', echt])).datei).toBe(echt);
		expect((await pruefePdf([ohneName, echt])).datei).toBe(echt);
	});

	it('erlaubt genau 4 MB, ein Byte mehr nicht', async () => {
		const gefuellt = (laenge) => pdf('%PDF-'.padEnd(laenge, 'x'));
		expect(await pruefePdf([gefuellt(MAX_PDF_BYTES)])).toEqual({ datei: expect.any(File) });
		expect(await pruefePdf([gefuellt(MAX_PDF_BYTES + 1)])).toEqual({ grund: 'zu-gross' });
	});
});

describe('bereinigeVorschlaege', () => {
	it('übernimmt einen gültigen Eintrag unverändert', () => {
		expect(bereinigeVorschlaege([eintrag()])).toEqual([
			{
				...eintrag(),
				terminArt: 'datum',
				monat: '',
				jahr: '',
				ort: '',
				bewertung: '',
				wochenDatum: '',
				einzeln: false
			}
		]);
	});

	it('akzeptiert einen gross geschriebenen Typ', () => {
		expect(bereinigeVorschlaege([eintrag({ typ: 'Abgabe' })])[0]).toMatchObject({
			typ: 'abgabe',
			unsicher: false
		});
	});

	it.each([
		['unbekannter Typ', { typ: 'party' }, { typ: 'abgabe' }],
		['unmögliches Datum', { datum: '2027-02-30' }, { datum: '' }],
		['falsches Datumsformat', { datum: '10.01.2027' }, { datum: '' }],
		['falsche Uhrzeit', { zeit: '25:00' }, { zeit: '' }]
	])('%s: Feld ersetzt und Zeile unsicher', (_name, eingabe, erwartet) => {
		expect(bereinigeVorschlaege([eintrag(eingabe)])[0]).toMatchObject({
			...erwartet,
			unsicher: true
		});
	});

	it('schreibt ohne Uhrzeit nichts ins Feld, 23:59 kommt erst beim Speichern (D51)', () => {
		expect(bereinigeVorschlaege([eintrag({ zeit: '' })])[0].zeit).toBe('');
	});

	it('kürzt lange Texte und lässt Einträge ohne Titel weg', () => {
		const [zeile] = bereinigeVorschlaege([
			eintrag({ titel: 'x'.repeat(500), hinweis: 'y'.repeat(500) })
		]);
		expect(zeile.titel).toHaveLength(120);
		expect(zeile.hinweis).toHaveLength(300);
		expect(bereinigeVorschlaege([eintrag({ titel: '  ' }), null, 'text'])).toEqual([]);
	});

	it('begrenzt die Anzahl Zeilen und verträgt eine Antwort ohne Liste', () => {
		expect(bereinigeVorschlaege(Array(100).fill(eintrag()))).toHaveLength(MAX_ZEILEN);
		expect(bereinigeVorschlaege(undefined)).toEqual([]);
	});
});

describe('ergaenzeGruende und waehleVor', () => {
	it('wählt einen unauffälligen Eintrag vor', () => {
		expect(vorschau([eintrag()])[0]).toMatchObject({ uebernehmen: true, gruende: [] });
	});

	it('zählt heute noch nicht als vergangen', () => {
		expect(vorschau([eintrag({ datum: HEUTE })])[0].uebernehmen).toBe(true);
	});

	it.each([
		[
			'ohne Datum',
			{ datum: '', unsicher: true },
			['Kein Datum: wird als «Ohne Datum» gespeichert', 'Unsicher erkannt'],
			true
		],
		['unsicher', { unsicher: true }, ['Unsicher erkannt'], true],
		['vergangen', { datum: '2026-12-23' }, ['Datum liegt in der Vergangenheit'], true],
		['Prüfung ohne Uhrzeit', { typ: 'pruefung', zeit: '' }, [], true],
		['nur Monat, laufender Monat', { datum: '2026-12', zeit: '' }, [], true],
		[
			'nur Monat, vorbei',
			{ datum: '2026-11', zeit: '' },
			['Datum liegt in der Vergangenheit'],
			true
		],
		[
			'Prüfung ohne Datum und Uhrzeit',
			{ typ: 'pruefung', datum: '', zeit: '' },
			['Kein Datum: wird als «Ohne Datum» gespeichert'],
			true
		]
	])('%s: Grund als Text, Vorauswahl', (_name, felder, gruende, uebernehmen) => {
		expect(vorschau([eintrag(felder)])[0]).toMatchObject({ uebernehmen, gruende });
	});

	it('erkennt Duplikate ohne Gross-/Kleinschreibung, aber nur am gleichen Datum', () => {
		const vorhandene = [{ titel: 'PROJEKTABGABE ', datum: '2027-01-10' }];
		expect(vorschau([eintrag()], vorhandene)[0]).toMatchObject({
			uebernehmen: false,
			gruende: ['Schon im Modul vorhanden']
		});
		expect(vorschau([eintrag({ datum: '2027-01-11' })], vorhandene)[0].uebernehmen).toBe(true);
	});
});

describe('Duplikate', () => {
	it('markiert den zweiten gleichen Eintrag derselben Liste', () => {
		const zeilen = vorschau([eintrag(), eintrag({ titel: 'PROJEKTABGABE' })]);
		expect(zeilen.map((zeile) => zeile.uebernehmen)).toEqual([true, false]);
		expect(zeilen[1].gruende).toEqual(['Doppelt in dieser Liste']);
	});

	it('erkennt «ü» auch aus zwei Zeichen', () => {
		const [zeile] = vorschau([eintrag({ titel: 'U\u0308bung' })], [eintrag({ titel: 'Übung' })]);
		expect(zeile.duplikat).toBe(true);
	});

	it('hält gleiche Titel ohne Datum in derselben Liste nicht für doppelt', () => {
		const leer = eintrag({ titel: 'Quick Check', datum: '' });
		const zeilen = vorschau([leer, leer, eintrag({ titel: 'Quick Check' })]);
		expect(zeilen.map((zeile) => zeile.uebernehmen)).toEqual([true, true, true]);
		expect(zeilen.map((zeile) => zeile.duplikat)).toEqual([false, false, false]);
	});

	it.each([
		['gespeichert ohne Datum, neu mit', '', '2027-01-10'],
		['gespeichert mit Datum, neu ohne', '2027-01-10', ''],
		['beide ohne Datum', '', '']
	])('gleicher Titel, %s: Duplikat gegenüber der Datenbank', (_name, alt, neu) => {
		const vorhandene = [{ titel: 'Projektabgabe', datum: alt }];
		const [zeile] = vorschau([eintrag({ datum: neu })], vorhandene);
		expect(zeile).toMatchObject({ uebernehmen: false, duplikat: true });
		expect(zeile.gruende).toContain('Schon im Modul vorhanden');
	});

	it('waehleNeueDuplikateAb erkennt auch ein fehlendes Datum', () => {
		const offen = { ...zeile({ datum: '' }), uebernehmen: true, duplikat: false };
		const gespeichert = [eintrag()];
		expect(waehleNeueDuplikateAb([offen], gespeichert)[0].uebernehmen).toBe(false);
		// zwei gleiche Zeilen ohne Datum, nichts gespeichert: beide bleiben angekreuzt
		const auswahl = waehleNeueDuplikateAb([offen, offen], []);
		expect(auswahl.map((z) => z.uebernehmen)).toEqual([true, true]);
	});

	it('wählt nur ab, was erst seit der Vorschau gespeichert ist', () => {
		const neu = { ...eintrag(), uebernehmen: true, duplikat: false };
		const bewusst = { ...neu, duplikat: true };
		const anders = { ...neu, titel: 'Anderes' };
		const auswahl = waehleNeueDuplikateAb([neu, bewusst, anders], [eintrag()]);
		expect(auswahl.map((zeile) => zeile.uebernehmen)).toEqual([false, true, true]);
	});
});

describe('Vielleicht schon vorhanden (D51)', () => {
	const gespeichert = (titel, datum, typ = 'uebung') => ({ titel, datum, typ });
	const neu = (titel, datum, typ = 'uebung') => eintrag({ titel, datum, typ });
	const gruende = (zeilen, vorhandene) => vorschau(zeilen, vorhandene).map((z) => z.gruende);

	it('gleicher Typ und gleiches Datum: abgewählt und nennt den Termin', () => {
		const [zeile] = vorschau(
			[neu('Exercise 3', '2027-01-10')],
			[gespeichert('Übung 3', '2027-01-10')]
		);
		expect(zeile).toMatchObject({ uebernehmen: false, duplikat: false, vielleicht: true });
		expect(zeile.gruende).toEqual(['Vielleicht schon vorhanden: «Übung 3»']);
	});

	it.each([
		['gespeichert offen', '', '2027-01-10'],
		['neu offen', '2027-01-10', ''],
		['gespeichert nur Monat', '2027-01', '2027-01-10']
	])('gleicher Typ, %s: vielleicht', (_name, alt, datum) => {
		expect(vorschau([neu('Neu', datum)], [gespeichert('Alt', alt)])[0].vielleicht).toBe(true);
	});

	it.each([
		['anderes Datum', gespeichert('Alt', '2027-01-11')],
		['anderer Typ', gespeichert('Alt', '2027-01-10', 'pruefung')],
		['anderer Monat', gespeichert('Alt', '2027-02')]
	])('%s: nichts gefunden', (_name, alt) => {
		expect(vorschau([neu('Neu', '2027-01-10')], [alt])[0].uebernehmen).toBe(true);
	});

	it('ein gespeicherter Termin deckt nur eine Zeile ab', () => {
		const zeilen = [neu('Übung 1', ''), neu('Übung 2', ''), neu('Übung 3', '')];
		const ergebnis = vorschau(zeilen, [gespeichert('Alt', '')]);
		expect(ergebnis.map((z) => z.uebernehmen)).toEqual([false, true, true]);
	});

	it('gleicher Titel geht vor, dann gleiches Datum, dann ohne Datum', () => {
		const zeilen = [neu('Offen', ''), neu('Gleicher Tag', '2027-01-10'), neu('Übung 7', '')];
		const vorhandene = [gespeichert('Übung 7', ''), gespeichert('Alt', '2027-01-10')];
		expect(gruende(zeilen, vorhandene)).toEqual([
			['Kein Datum: wird als «Ohne Datum» gespeichert'],
			['Vielleicht schon vorhanden: «Alt»'],
			['Schon im Modul vorhanden', 'Kein Datum: wird als «Ohne Datum» gespeichert']
		]);
	});

	it('gilt auch für gleichen Titel: eine gespeicherte «Übung» deckt nur eine Zeile ab', () => {
		const zeilen = ['2027-03-01', '2027-03-08', '2027-03-15'].map((datum) => neu('Übung', datum));
		const ergebnis = vorschau(zeilen, [gespeichert('Übung', '')]);
		expect(ergebnis.map((z) => z.duplikat)).toEqual([true, false, false]);
		// «Übernehmen» zählt gleich und wählt die übrigen nicht doch noch ab
		const abgeschickt = waehleNeueDuplikateAb(ergebnis, [gespeichert('Übung', '')]);
		expect(abgeschickt.map((z) => z.uebernehmen)).toEqual([false, true, true]);
	});

	it('gleicher Titel: das genaue Datum geht dem offenen Eintrag vor', () => {
		const vorhandene = [gespeichert('Übung', ''), gespeichert('Übung', '2027-03-08')];
		const zeilen = [neu('Übung', '2027-03-08'), neu('Übung', '2027-03-15')];
		expect(vorschau(zeilen, vorhandene).map((z) => z.duplikat)).toEqual([true, true]);
	});

	it('eine doppelte Zeile der Liste nimmt keiner anderen den Treffer weg', () => {
		const vorhandene = [gespeichert('A', '2027-03-08'), gespeichert('C', '2027-03-08')];
		const zeilen = ['A', 'A', 'B'].map((titel) => neu(titel, '2027-03-08'));
		expect(vorschau(zeilen, vorhandene).map((z) => z.uebernehmen)).toEqual([false, false, false]);
	});

	it('«Alle auswählen» lässt auch «Vielleicht» aus', () => {
		expect(angekreuztNachSammelKnopf({ vielleicht: true }, true, false)).toBe(false);
	});

	it('ein zweiter Import mit anderen Titeln wählt nichts vor', () => {
		const vorhandene = [
			gespeichert('A', '2027-01-10', 'abgabe'),
			gespeichert('B', ''),
			gespeichert('C', '2027-01', 'pruefung')
		];
		const zeilen = [
			eintrag({ titel: 'X', datum: '2027-01-10' }),
			neu('Y', ''),
			eintrag({ titel: 'Z', datum: '2027-01', typ: 'pruefung' })
		];
		expect(vorschau(zeilen, vorhandene).map((z) => z.uebernehmen)).toEqual([false, false, false]);
	});
});

describe('leseZeilen und pruefeZeilen', () => {
	// Baut das Formular so, wie es der Browser schickt: Ohne Häkchen fehlt das Feld ganz
	function formular(zeilen) {
		const daten = new FormData();
		daten.set('anzahl', String(zeilen.length));
		zeilen.forEach(({ uebernehmen, ...felder }, i) => {
			if (uebernehmen) daten.set(`uebernehmen-${i}`, 'on');
			for (const [name, wert] of Object.entries(felder)) daten.set(`${name}-${i}`, String(wert));
		});
		return daten;
	}

	it('liest die Zeilen so zurück, wie sie angezeigt wurden', () => {
		const zeilen = [
			{ uebernehmen: true, duplikat: true, ...zeile() },
			{ uebernehmen: false, duplikat: false, ...zeile({ titel: 'Quiz', unsicher: true }) },
			{ uebernehmen: true, duplikat: false, ...zeile({ datum: '2027-05', zeit: '' }) },
			{ uebernehmen: true, duplikat: false, ...zeile({ datum: '' }) }
		];
		expect(leseZeilen(formular(zeilen))).toEqual(zeilen);
	});

	it('verträgt fehlende und manipulierte Anzahl', () => {
		expect(leseZeilen(new FormData())).toEqual([]);
		for (const [anzahl, laenge] of [
			['-5', 0],
			['abc', 0],
			['999999', MAX_ZEILEN]
		]) {
			const daten = new FormData();
			daten.set('anzahl', anzahl);
			expect(leseZeilen(daten)).toHaveLength(laenge);
		}
	});

	it('gibt nur angekreuzte Zeilen zum Speichern weiter', () => {
		const ergebnis = pruefeZeilen(
			[
				{ uebernehmen: true, ...zeile() },
				{ uebernehmen: false, ...zeile(), titel: '', datum: '' }
			],
			MODUL
		);
		expect(ergebnis.ok).toBe(true);
		expect(ergebnis.abgaben).toHaveLength(1);
		expect(ergebnis.abgaben[0]).toMatchObject({
			moduleId: MODUL,
			titel: 'Projektabgabe',
			status: 'offen'
		});
	});

	it('speichert eine angekreuzte Zeile ohne Datum als «Ohne Datum»', () => {
		const zeilen = [{ uebernehmen: true, ...zeile({ typ: 'pruefung', datum: '' }) }];
		const ergebnis = pruefeZeilen(zeilen, MODUL);
		expect(ergebnis.ok).toBe(true);
		expect(ergebnis.abgaben[0]).toMatchObject({ datum: '', zeit: '' });
	});

	it('meldet einen halben Monat bei seiner Zeile und behält alle Eingaben', () => {
		const zeilen = [
			{ uebernehmen: true, ...zeile() },
			{
				uebernehmen: true,
				...zeile({ titel: 'Test' }),
				terminArt: 'monat',
				datum: '',
				monat: '05',
				jahr: ''
			}
		];
		const ergebnis = pruefeZeilen(zeilen, MODUL);
		expect(ergebnis.ok).toBe(false);
		expect(ergebnis.zeilen[0].fehler).toEqual({});
		expect(ergebnis.zeilen[1].fehler.monat).toBe('Bitte Monat und Jahr wählen.');
		expect(ergebnis.zeilen[1]).toMatchObject(zeilen[1]);
	});
});

describe('Art des Termins in der Vorschau (D49)', () => {
	it.each([
		['ohne Datum', '', { terminArt: 'offen', datum: '', monat: '', jahr: '' }],
		['nur Monat', '2027-05', { terminArt: 'monat', datum: '2027-05', monat: '05', jahr: '2027' }],
		['mit Datum', '2027-01-10', { terminArt: 'datum', datum: '2027-01-10' }]
	])('%s startet mit der passenden Art', (_name, datum, erwartet) => {
		expect(zeile({ datum })).toMatchObject(erwartet);
	});

	it('liest die Radio-Gruppe jeder Zeile für sich (terminArt-0, terminArt-1 …)', () => {
		const daten = new FormData();
		daten.set('anzahl', '2');
		daten.set('terminArt-0', 'monat');
		daten.set('monat-0', '05');
		daten.set('jahr-0', '2027');
		daten.set('datum-0', '2027-01-10'); // ohne JavaScript mitgeschickt, zählt nicht
		daten.set('terminArt-1', 'offen');
		daten.set('datum-1', '2027-01-10');
		const zeilen = leseZeilen(daten);
		expect(zeilen.map((z) => [z.terminArt, z.datum])).toEqual([
			['monat', '2027-05'],
			['offen', '']
		]);
	});

	it.each([
		['gespeichert nur Monat, neu Datum darin', '2027-05', '2027-05-20', true],
		['gespeichert Datum, neu nur dessen Monat', '2027-05-20', '2027-05', true],
		['anderer Monat', '2027-05', '2027-06-01', false]
	])('Duplikat: %s', (_name, alt, neu, duplikat) => {
		const vorhandene = [{ titel: 'Projektabgabe', datum: alt }];
		expect(vorschau([eintrag({ datum: neu })], vorhandene)[0].duplikat).toBe(duplikat);
	});

	it('übernimmt den Ort, die Gewichtung nur als Hinweis (D68)', () => {
		const gelesen = zeile({ ort: ' TS 0.23 ', gewichtung: '60 %', hinweis: 'Testat' });
		expect(gelesen).toMatchObject({
			ort: 'TS 0.23',
			hinweis: 'Im PDF: Gewichtung 60 % · Testat',
			unsicher: false
		});
		expect(gelesen).not.toHaveProperty('gewichtung');
		expect(zeile({ gewichtung: '150' })).toMatchObject({ hinweis: '', unsicher: true });
		const lang = zeile({ gewichtung: '10', hinweis: 'x'.repeat(400) }).hinweis;
		expect(lang).toHaveLength(300);
		expect(lang.startsWith('Im PDF: Gewichtung 10 %')).toBe(true);
	});
});

describe('Bewertung und Hinweis in der Vorschau (D51)', () => {
	it.each([
		['Note genannt', { bewertung: 'Note' }, { bewertung: 'note', unsicher: false }],
		['nur Gewichtung', { gewichtung: '40' }, { bewertung: 'note' }],
		['Pass/Fail', { bewertung: 'passfail' }, { bewertung: 'passfail' }],
		[
			'Pass/Fail mit Prozent',
			{ bewertung: 'passfail', gewichtung: '40' },
			{ bewertung: 'passfail', unsicher: true }
		],
		['unbekannt', { bewertung: 'sterne' }, { bewertung: '', unsicher: true }]
	])('%s', (_name, felder, erwartet) => {
		expect(zeile(felder)).toMatchObject(erwartet);
	});

	it('gibt Bewertung und Hinweis zum Speichern weiter', () => {
		const zeilen = [{ uebernehmen: true, ...zeile({ bewertung: 'passfail', hinweis: 'Testat' }) }];
		expect(pruefeZeilen(zeilen, MODUL).abgaben[0]).toMatchObject({
			bewertung: 'passfail',
			hinweis: 'Testat'
		});
	});
});

it('importMeldung kennt Einzahl und Mehrzahl', () => {
	expect(importMeldung(1)).toBe('1 Eintrag importiert');
	expect(importMeldung(7)).toBe('7 Einträge importiert');
});

describe('Woche bei gleichen Titeln', () => {
	const titel = (eintraege) => bereinigeVorschlaege(eintraege).map((zeile) => zeile.titel);
	const quiz = (woche, felder = {}) =>
		eintrag({ titel: 'Quick Check', datum: '', woche, ...felder });

	it('hängt die Woche an, wenn ein Titel mehrmals vorkommt', () => {
		expect(titel([quiz('2'), quiz('5')])).toEqual([
			'Quick Check (Woche 2)',
			'Quick Check (Woche 5)'
		]);
	});

	it('lässt einen einmaligen Titel unverändert', () => {
		expect(titel([quiz('2'), eintrag({ woche: '3' })])).toEqual(['Quick Check', 'Projektabgabe']);
	});

	it('erkennt gleiche Titel auch bei anderer Schreibweise', () => {
		expect(titel([quiz('2'), quiz('3', { titel: 'quick check ' })])).toEqual([
			'Quick Check (Woche 2)',
			'quick check (Woche 3)'
		]);
	});

	it.each([
		['fehlt', ''],
		['ist kein Zahlwert', 'Woche zwei'],
		['ist zu gross', '99']
	])('hängt nichts an, wenn die Woche %s', (_name, woche) => {
		expect(titel([quiz(woche), quiz(woche)])).toEqual(['Quick Check', 'Quick Check']);
	});

	it('hängt nicht doppelt an, wenn die Woche schon im Titel steht', () => {
		const schon = { titel: 'Übung Woche 2' };
		expect(titel([quiz('2', schon), quiz('2', schon)])).toEqual(['Übung Woche 2', 'Übung Woche 2']);
	});

	it('kürzt lange Titel, damit die Woche noch Platz hat', () => {
		const lang = { titel: 'x'.repeat(120) };
		const [erster] = titel([quiz('12', lang), quiz('13', lang)]);
		expect(erster).toHaveLength(120);
		expect(erster.endsWith(' (Woche 12)')).toBe(true);
	});

	it('hängt bei gleichem Titel und Datum nichts an, damit «Doppelt» erkannt wird', () => {
		const bericht = (woche) => eintrag({ titel: 'Bericht', woche });
		const zeilen = vorschau([bericht('3'), bericht('14')]);
		expect(zeilen.map((zeile) => zeile.titel)).toEqual(['Bericht', 'Bericht']);
		expect(zeilen.map((zeile) => zeile.uebernehmen)).toEqual([true, false]);
		expect(zeilen[1].gruende).toEqual(['Doppelt in dieser Liste']);
	});

	it('gibt die Woche nicht als eigenes Feld weiter', () => {
		expect(bereinigeVorschlaege([quiz('2')])[0]).not.toHaveProperty('woche');
	});
});

describe('Alle / Keine auswählen', () => {
	const neu = { duplikat: false };
	const vorhanden = { duplikat: true };

	it('«Alle» kreuzt neue Einträge an', () => {
		expect(angekreuztNachSammelKnopf(neu, true, false)).toBe(true);
	});

	it('«Alle» lässt vorhandene Einträge, wie sie sind', () => {
		expect(angekreuztNachSammelKnopf(vorhanden, true, false)).toBe(false);
		// Von Hand angekreuzt ist eine bewusste Wahl und bleibt
		expect(angekreuztNachSammelKnopf(vorhanden, true, true)).toBe(true);
	});

	it('«Keine» wählt alles ab, auch vorhandene', () => {
		expect(angekreuztNachSammelKnopf(neu, false, true)).toBe(false);
		expect(angekreuztNachSammelKnopf(vorhanden, false, true)).toBe(false);
	});
});

describe('Duplikate nur bei genauem Datum in der Liste', () => {
	const imMai = { titel: 'Quick Check', datum: '2027-05', typ: 'pruefung' };

	it('wählt zwei Termine im selben Monat nicht als doppelt ab', () => {
		const zeilen = vorschau([eintrag({ ...imMai }), eintrag({ ...imMai })]);
		expect(zeilen[1].abwaehlen).toBe(false);
		expect(zeilen[1].gruende).not.toContain('Doppelt in dieser Liste');
	});

	it('hängt auch im selben Monat die Woche an', () => {
		const zeilen = vorschau([
			eintrag({ ...imMai, woche: '11' }),
			eintrag({ ...imMai, woche: '13' })
		]);
		expect(zeilen.map((z) => z.titel)).toEqual([
			'Quick Check (Woche 11)',
			'Quick Check (Woche 13)'
		]);
	});

	it('wertet ein leeres Datum als offen, einen halben Monat nicht (Fehler beim Feld)', () => {
		const gespeichert = [{ titel: 'Quick Check', datum: '2027-03-10' }];
		const leer = { titel: 'Quick Check', datum: '', uebernehmen: true, duplikat: false };
		const offen = { ...leer, terminArt: 'datum', monat: '', jahr: '' };
		const halb = { ...leer, terminArt: 'monat', monat: '05', jahr: '' };
		const ergebnis = waehleNeueDuplikateAb([offen, halb], gespeichert);
		expect(ergebnis.map((z) => z.uebernehmen)).toEqual([false, true]);
	});
});

describe('Präsenzpflicht im Import (D52)', () => {
	const eintrag = {
		titel: 'Exkursion',
		typ: 'praesenz',
		datum: '2027-03-01',
		zeit: '',
		unsicher: false
	};

	it('übernimmt den Typ und bleibt sicher', () => {
		const [zeile] = bereinigeVorschlaege([eintrag]);
		expect(zeile).toMatchObject({ typ: 'praesenz', unsicher: false });
	});

	it('leert eine gelieferte Bewertung und markiert die Zeile dann als unsicher', () => {
		const [zeile] = bereinigeVorschlaege([{ ...eintrag, bewertung: 'note', gewichtung: '10' }]);
		expect(zeile).toMatchObject({ bewertung: '', unsicher: true });
	});
});

describe('Datum aus der Woche (10l)', () => {
	// Die KI nennt bei «14.–18.9.» den Freitag
	const uebung = (felder = {}) =>
		eintrag({
			titel: 'Übung 1',
			typ: 'uebung',
			datum: '2027-03-05',
			zeit: '',
			datumAusWoche: true,
			...felder
		});

	it('setzt Übungen auf den Sonntag der Woche und merkt sich dieses Datum', () => {
		expect(bereinigeVorschlaege([uebung()])[0]).toMatchObject({
			datum: '2027-03-07',
			wochenDatum: '2027-03-07'
		});
	});

	it('lässt bei anderen Typen das Datum der KI', () => {
		expect(bereinigeVorschlaege([uebung({ typ: 'abgabe' })])[0]).toMatchObject({
			datum: '2027-03-05',
			wochenDatum: '2027-03-05'
		});
	});

	it.each([
		['festes Datum', { datumAusWoche: false }],
		['nur Monat', { datum: '2027-03' }],
		['ohne Datum', { datum: '' }]
	])('%s: nichts zu verschieben', (_name, felder) => {
		expect(bereinigeVorschlaege([uebung(felder)])[0].wochenDatum).toBe('');
	});

	it('liest das ursprüngliche Datum aus dem Formular und verwirft Unsinn', () => {
		const daten = new FormData();
		daten.set('anzahl', '2');
		daten.set('wochenDatum-0', '2027-03-07');
		daten.set('wochenDatum-1', '2027-02-30');
		expect(leseZeilen(daten).map((z) => z.wochenDatum)).toEqual(['2027-03-07', '']);
	});

	describe('zweiter Import nach dem Verschieben', () => {
		const gespeichert = { titel: 'Übung 1', typ: 'uebung', datum: '2027-03-09' };

		it('erkennt die Übung am Titel und wählt sie ab', () => {
			const [zeile] = vorschau([uebung()], [gespeichert]);
			expect(zeile).toMatchObject({ duplikat: true, uebernehmen: false });
		});

		it.each([
			['dieselbe Woche', '2027-03-02'],
			['Folgewoche', '2027-03-09']
		])('anderer Titel, gespeichert in %s: «Vielleicht» und abgewählt', (_name, datum) => {
			const [zeile] = vorschau(
				[uebung({ titel: 'Übung 1 (Testat)' })],
				[{ ...gespeichert, datum }]
			);
			expect(zeile).toMatchObject({ duplikat: false, vielleicht: true, uebernehmen: false });
		});

		it('jede verschobene Übung deckt nur ihre eigene Zeile ab', () => {
			const zeilen = vorschau(
				[uebung({ titel: 'A' }), uebung({ titel: 'B', datum: '2027-03-12' })],
				[{ ...gespeichert, datum: '2027-03-09' }]
			);
			expect(zeilen.map((z) => z.vielleicht)).toEqual([true, false]);
		});

		it('ordnet auch bei ungeordneten Zeilen jeder Übung die eigene zu', () => {
			const zeilen = vorschau(
				[uebung({ titel: 'B', datum: '2027-03-12' }), uebung({ titel: 'A' })],
				[
					{ ...gespeichert, datum: '2027-03-09' },
					{ ...gespeichert, datum: '2027-03-16' }
				]
			);
			expect(zeilen.map((z) => z.vielleicht)).toEqual([true, true]);
		});

		it('eine Übung zwei Wochen später passt nicht', () => {
			const [zeile] = vorschau([uebung({ titel: 'A' })], [{ ...gespeichert, datum: '2027-03-16' }]);
			expect(zeile.vielleicht).toBe(false);
		});

		it.each([
			['festes Datum', { datumAusWoche: false }, gespeichert],
			['anderer Titel', { titel: 'Übung 2' }, gespeichert],
			['gespeichert ist eine Abgabe', {}, { ...gespeichert, typ: 'abgabe' }]
		])('%s: kein sicheres Duplikat', (_name, felder, vorhanden) => {
			expect(vorschau([uebung(felder)], [vorhanden])[0].duplikat).toBe(false);
		});
	});
});

describe('leseFrist (gemeinsame Frist der Übungen)', () => {
	const formular = (felder) => {
		const daten = new FormData();
		for (const [name, wert] of Object.entries(felder)) daten.set(name, wert);
		return daten;
	};

	it('übernimmt die Einstellung der Leiste', () => {
		const felder = { 'frist-wochentag': '2', 'frist-zeit': '23:59', 'frist-woche': '1' };
		expect(leseFrist(formular(felder))).toEqual({
			wochentag: 2,
			zeit: '23:59',
			wochenSpaeter: 1
		});
	});

	it('nimmt ohne oder mit manipulierten Feldern den Standard', () => {
		const standard = { wochentag: 7, zeit: '', wochenSpaeter: 0 };
		expect(leseFrist(formular({}))).toEqual(standard);
		const unsinn = { 'frist-wochentag': '9', 'frist-zeit': '25:00', 'frist-woche': '5' };
		expect(leseFrist(formular(unsinn))).toEqual(standard);
	});
});

// --- 10r: Präsenzpflicht aus einer Woche (D63) ---

describe('Präsenzpflicht aus einer Woche', () => {
	const ausWoche = {
		titel: 'Präsenzpflicht',
		typ: 'praesenz',
		datum: '2026-11-08',
		zeit: '',
		woche: '8',
		datumAusWoche: true,
		unsicher: true
	};

	it('bleibt ohne Datum, merkt sich die Woche und heisst «(Woche n)»', () => {
		expect(zeile(ausWoche)).toMatchObject({
			titel: 'Präsenzpflicht (Woche 8)',
			datum: '',
			wochenDatum: '2026-11-08',
			// Nur der Tag fehlt: nicht «unsicher» (D67)
			unsicher: false
		});
	});

	it('bleibt «unsicher», wenn sonst etwas nicht stimmt', () => {
		expect(zeile({ ...ausWoche, zeit: '25:00' }).unsicher).toBe(true);
	});

	const lese = (zeilen) =>
		pruefeZeilen(
			zeilen.map((z) => ({ ...z, uebernehmen: true })),
			MODUL
		);
	const imFormular = (felder) => ({ ...zeile(ausWoche), terminArt: 'datum', ...felder });

	it('hat weder «Ohne Datum» noch «Unsicher»; vergangen erst nach dem Freitag', () => {
		const gruende = (heute) => ergaenzeGruende([zeile(ausWoche)], [], heute)[0].gruende;
		expect(gruende('2026-11-06')).toEqual([]);
		expect(gruende('2026-11-07')).toEqual([VERGANGEN]);
	});

	it('speichert den Freitag mit ganzeWoche', () => {
		const [abgabe] = lese([imFormular()]).abgaben;
		expect(abgabe).toMatchObject({ datum: '2026-11-06', ganzeWoche: true });
	});

	it.each([
		['eigenes Datum', { datum: '2026-11-03' }],
		['anderer Typ', { typ: 'abgabe' }],
		['nur Monat', { terminArt: 'monat', datum: '2026-11' }]
	])('%s: kein ganzeWoche', (_name, felder) => {
		expect(lese([imFormular(felder)]).abgaben[0]).not.toHaveProperty('ganzeWoche');
	});

	it('behält ein festes Datum aus dem Dokument', () => {
		const fest = { ...ausWoche, datum: '2027-01-12', datumAusWoche: false };
		expect(zeile(fest)).toMatchObject({ datum: '2027-01-12', wochenDatum: '' });
	});

	it('wird beim zweiten Import erkannt, auch wenn er inzwischen ein Datum hat', () => {
		const vorhanden = {
			titel: 'Präsenzpflicht (Woche 8)',
			typ: 'praesenz',
			datum: '2026-11-03'
		};
		expect(vorschau([eintrag(ausWoche)], [vorhanden])[0].uebernehmen).toBe(false);
	});
});

describe('limitKontoMeldung (D67)', () => {
	it.each([
		['2026-12-30', 'Ab dem 1. Januar geht es wieder.'],
		['2027-02-01', 'Ab dem 1. März geht es wieder.']
	])('%s: nennt den 1. des nächsten Monats', (heute, ende) => {
		expect(limitKontoMeldung(heute)).toBe(
			`Du hast diesen Monat alle 20 Importe gebraucht. ${ende}`
		);
	});
});

describe('Gruppen-Checkbox der Übungen (D67)', () => {
	// Zeile 0 ist kein Teil der Gruppe, Zeile 3 gibt es schon
	const zeilen = [{}, {}, {}, { duplikat: true }];
	const nummern = [1, 2, 3];

	it('zeigt «teilweise», solange nur einige gewählt sind', () => {
		expect(gruppenStand(zeilen, nummern, [true, true, true, false])).toMatchObject({
			gewaehlt: 2,
			alle: false,
			teilweise: true
		});
	});

	it('wählt alle ab, wenn alle ausser den Duplikaten gewählt sind, und dann wieder an', () => {
		const ab = klickeGruppe(zeilen, nummern, [true, true, true, false]);
		expect(ab).toEqual([true, false, false, false]);
		expect(klickeGruppe(zeilen, nummern, ab)).toEqual([true, true, true, false]);
	});

	it('ergänzt eine abgewählte Übung und behält ein von Hand angekreuztes Duplikat', () => {
		expect(klickeGruppe(zeilen, nummern, [false, true, false, true])).toEqual([
			false,
			true,
			true,
			true
		]);
	});

	it('ist gesperrt, wenn es nur Duplikate gibt', () => {
		const nur = [{ duplikat: true }, { vielleicht: true }];
		expect(gruppenStand(nur, [0, 1], [false, false]).gesperrt).toBe(true);
		expect(gruppenStand(nur, [0, 1], [true, false]).gesperrt).toBe(false);
	});
});

describe('einzeln geänderte Übungen (D67)', () => {
	it('folgen der gemeinsamen Frist nicht mehr', () => {
		const uebung = { wochenDatum: '2027-03-07', einzeln: false };
		expect(folgtDerFrist(uebung, 'uebung')).toBe(true);
		expect(folgtDerFrist({ ...uebung, einzeln: true }, 'uebung')).toBe(false);
		expect(folgtDerFrist(uebung, 'abgabe')).toBe(false);
		expect(folgtDerFrist({ wochenDatum: '' }, 'uebung')).toBe(false);
	});

	it('bleiben nach einer Fehlermeldung geschützt (verstecktes Feld)', () => {
		const daten = new FormData();
		daten.set('anzahl', '2');
		daten.set('einzeln-0', 'true');
		daten.set('einzeln-1', 'false');
		expect(leseZeilen(daten).map((z) => z.einzeln)).toEqual([true, false]);
	});
});

describe('Review 10v', () => {
	const uebung = (zusatz) => ({ typ: 'uebung', ...zusatz });

	it('die Gruppen-Checkbox wählt eine doppelte Übung nicht mit an', () => {
		const zeilen = [uebung(), uebung({ doppelt: true })];
		expect(klickeGruppe(zeilen, [0, 1], [false, false])).toEqual([true, false]);
		expect(klickeGruppe(zeilen, [0, 1], [true, false])).toEqual([false, false]);
	});

	const woche8 = {
		uebernehmen: true,
		typ: 'praesenz',
		titel: 'Präsenzpflicht (Woche 8)',
		datum: '',
		terminArt: 'datum',
		wochenDatum: '2026-11-02'
	};

	it.each([
		['eine andere Woche zählt nicht', 'Kick-off', '2026-09-14', {}],
		['derselbe Titel in derselben Woche', woche8.titel, '2026-11-03', { duplikat: true }],
		['ein anderer Titel in derselben Woche', 'Kick-off', '2026-11-03', { vielleicht: true }]
	])('ganze Woche: %s', (_name, titel, datum, erwartet) => {
		const [zeile] = ergaenzeGruende([woche8], [{ typ: 'praesenz', titel, datum }], HEUTE);
		expect({ duplikat: zeile.duplikat, vielleicht: Boolean(zeile.vielleicht) }).toEqual({
			duplikat: false,
			vielleicht: false,
			...erwartet
		});
	});
});
