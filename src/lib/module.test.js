import { describe, it, expect } from 'vitest';
import {
	semesterAuswahl,
	waehleSemester,
	istKuerzelFrei,
	rueckfrageText,
	speichernMeldung,
	modulMitTerminenMeldung,
	summeGewichtung,
	loeschMeldung,
	sichereFarbe,
	mailtoAdresse,
	ordneNachweise,
	nachweisText,
	uebernimmNoten,
	berechneteNote,
	formUndDauer,
	gruppiereNachSemester
} from './module.js';

const module = [
	{ _id: 'a', kuerzel: 'PT', semester: 'HS26', ects: 6 },
	{ _id: 'b', kuerzel: 'MA', semester: 'HS26', ects: 6 },
	{ _id: 'c', kuerzel: 'RE', semester: 'FS26', ects: 3 }
];

describe('semesterAuswahl', () => {
	it('liefert jedes Semester einmal, neuestes zuerst', () => {
		expect(semesterAuswahl(module)).toEqual(['HS26', 'FS26']);
	});

	it('gibt ohne Module eine leere Liste zurück', () => {
		expect(semesterAuswahl([])).toEqual([]);
	});
});

describe('waehleSemester', () => {
	const liste = ['HS26', 'FS26'];

	it('nimmt ein Semester aus der Liste', () => {
		expect(waehleSemester('FS26', liste)).toBe('FS26');
	});

	it('«alle» zeigt alle Semester', () => {
		expect(waehleSemester('alle', liste)).toBe('alle');
	});

	it('ohne Angabe oder bei Unsinn gilt das neueste Semester', () => {
		expect(waehleSemester(null, liste)).toBe('HS26');
		expect(waehleSemester('quatsch', liste)).toBe('HS26');
		expect(waehleSemester('HS99', liste)).toBe('HS26');
	});

	it('ohne Module gibt es kein Semester, dann «alle»', () => {
		expect(waehleSemester(null, [])).toBe('alle');
	});
});

describe('istKuerzelFrei', () => {
	it('ist besetzt, wenn das Kürzel im selben Semester schon vorkommt', () => {
		expect(istKuerzelFrei(module, 'PT', 'HS26')).toBe(false);
	});

	it('Gross- und Kleinschreibung und Leerzeichen zählen nicht', () => {
		expect(istKuerzelFrei(module, ' pt ', 'HS26')).toBe(false);
	});

	it('ist frei in einem anderen Semester', () => {
		expect(istKuerzelFrei(module, 'PT', 'FS26')).toBe(true);
	});

	it('ist frei, wenn es das Kürzel gar nicht gibt', () => {
		expect(istKuerzelFrei(module, 'DA', 'HS26')).toBe(true);
	});

	it('das eigene Modul zählt beim Bearbeiten nicht als Doppel', () => {
		expect(istKuerzelFrei(module, 'PT', 'HS26', 'a')).toBe(true);
		expect(istKuerzelFrei(module, 'PT', 'HS26', 'b')).toBe(false);
	});
});

describe('sichereFarbe', () => {
	it('übernimmt einen Hex-Wert unverändert', () => {
		expect(sichereFarbe('#3b82f6')).toBe('#3b82f6');
		expect(sichereFarbe('#3B82F6')).toBe('#3B82F6');
	});

	it('ersetzt alles andere durch Grau, damit nie fremder Text im Style landet', () => {
		expect(sichereFarbe('red;background:url(x)')).toBe('#64748b');
		expect(sichereFarbe('#12345')).toBe('#64748b');
		expect(sichereFarbe('')).toBe('#64748b');
		expect(sichereFarbe(undefined)).toBe('#64748b');
	});
});

describe('Texte', () => {
	it('rueckfrageText nennt die Anzahl in Einzahl und Mehrzahl', () => {
		expect(rueckfrageText(0)).toBe('Dieses Modul hat noch keine Termine.');
		expect(rueckfrageText(1)).toBe('1 Termin wird mit gelöscht.');
		expect(rueckfrageText(3)).toBe('3 Termine werden mit gelöscht.');
	});

	it('rueckfrageText nennt auch die Lernsessions (D64)', () => {
		expect(rueckfrageText(0, 1)).toBe('1 Lernsession wird mit gelöscht.');
		expect(rueckfrageText(2, 3)).toBe(
			'2 Termine werden mit gelöscht. 3 Lernsessions werden mit gelöscht.'
		);
	});

	it('speichernMeldung und loeschMeldung', () => {
		expect(speichernMeldung('PT')).toBe('Modul «PT» gespeichert.');
		expect(loeschMeldung('PT', 0)).toBe('Modul «PT» gelöscht.');
		expect(loeschMeldung('PT', 1)).toBe('Modul «PT» gelöscht, 1 Termin mitgelöscht.');
		expect(loeschMeldung('PT', 3)).toBe('Modul «PT» gelöscht, 3 Termine mitgelöscht.');
	});
});

describe('summeGewichtung', () => {
	it('addiert die Gewichtungen', () => {
		expect(summeGewichtung([{ gewichtung: 60 }, { gewichtung: 40 }, { gewichtung: 0 }])).toBe(100);
	});

	it('gibt null zurück, wenn keine Gewichtung angegeben ist', () => {
		expect(summeGewichtung([{ gewichtung: '' }])).toBeNull();
		expect(summeGewichtung(undefined)).toBeNull();
	});
});

describe('modulMitTerminenMeldung', () => {
	it('nennt die Anzahl Termine', () => {
		expect(modulMitTerminenMeldung('DA', 3)).toBe('Modul «DA» mit 3 Terminen gespeichert.');
		expect(modulMitTerminenMeldung('DA', 1)).toBe('Modul «DA» mit 1 Termin gespeichert.');
		expect(modulMitTerminenMeldung('DA', 0)).toBe('Modul «DA» gespeichert.');
	});
});

describe('mailtoAdresse', () => {
	it('lässt das @ stehen', () => {
		expect(mailtoAdresse('anna.muster@zhaw.ch')).toBe('mailto:anna.muster@zhaw.ch');
	});

	it('kodiert Zeichen, die sonst Betreff oder Kopie anhängen würden', () => {
		expect(mailtoAdresse('a@b.ch?bcc=x@y.ch')).toBe('mailto:a@b.ch%3Fbcc%3Dx%40y.ch');
	});
});

describe('ordneNachweise (10r)', () => {
	const nachweis = (name, mehr = {}) => ({ name, ...mehr });
	const termin = (_id, titel, typ) => ({ _id, titel, typ });
	// Namen der zugeordneten Nachweise pro Termin und der übrigen
	const namen = (nachweise, termine) => {
		const { zuTermin, ohne } = ordneNachweise(nachweise, termine);
		return {
			zuTermin: Object.fromEntries([...zuTermin].map(([id, n]) => [id, n.name])),
			ohne: ohne.map((n) => n.name)
		};
	};

	it('ordnet den identischen Namen zu, unabhängig vom Typ', () => {
		expect(namen([nachweis('Lerntagebuch')], [termin('a', 'lerntagebuch', 'uebung')])).toEqual({
			zuTermin: { a: 'Lerntagebuch' },
			ohne: []
		});
	});

	it.each([
		['Modulendprüfung', 'Modulendprüfung (schriftlich)', 'pruefung'],
		['Projektbericht', 'Abgabe Projektbericht', 'abgabe'],
		['Präsentation Projekt', 'Projekt Präsentation (Woche 12)', 'praesentation']
	])('ähnlicher Name und gleicher Typ: «%s» ↔ «%s»', (name, titel, typ) => {
		expect(namen([nachweis(name)], [termin('a', titel, typ)]).ohne).toEqual([]);
	});

	it.each([
		['anderer Typ', 'Projektbericht', 'Projektbericht Besprechung', 'praesentation'],
		['andere Zahl', 'Arbeit LN 1', 'Arbeit LN 2', 'abgabe'],
		['Zahl nur beim Termin', 'Prüfung', 'Prüfung 2', 'pruefung'],
		['anderer Name', 'Modulendprüfung', 'Schriftliche Prüfung', 'pruefung'],
		['Typ aus dem Namen unklar', 'Testat', 'Testat Teil A', 'abgabe']
	])('im Zweifel nicht: %s', (_fall, name, titel, typ) => {
		expect(namen([nachweis(name)], [termin('a', titel, typ)])).toEqual({
			zuTermin: {},
			ohne: [name]
		});
	});

	it('ordnet nichts zu, wenn zwei Termine passen', () => {
		const termine = [
			termin('a', 'Projektbericht Entwurf', 'abgabe'),
			termin('b', 'Projektbericht Final', 'abgabe')
		];
		expect(namen([nachweis('Projektbericht')], termine).ohne).toEqual(['Projektbericht']);
	});

	it('ordnet nichts zu, wenn zwei Nachweise denselben Termin wollen', () => {
		const nachweise = [nachweis('Projektarbeit'), nachweis('Projektarbeit')];
		expect(namen(nachweise, [termin('a', 'Projektarbeit', 'abgabe')]).ohne).toHaveLength(2);
	});

	it('der identische Name geht dem ähnlichen vor', () => {
		const termine = [
			termin('a', 'Projektbericht Entwurf', 'abgabe'),
			termin('b', 'Projektbericht', 'abgabe')
		];
		expect(namen([nachweis('Projektbericht')], termine).zuTermin).toEqual({ b: 'Projektbericht' });
	});

	it('kommt mit fehlender Liste zurecht', () => {
		expect(namen(undefined, [])).toEqual({ zuTermin: {}, ohne: [] });
	});
});

describe('nachweisText', () => {
	it('nennt, was angegeben ist, auch 0 %', () => {
		expect(nachweisText({ form: 'schriftlich', bewertung: 'note', gewichtung: 0, dauer: 90 })).toBe(
			'schriftlich · Note · 0 % · 90 Min.'
		);
		expect(nachweisText({ form: '', bewertung: '', gewichtung: '', dauer: '' })).toBe('');
	});
});

describe('gruppiereNachSemester', () => {
	it('gruppiert neuestes zuerst, mit Anzahl und ECTS, Reihenfolge darin bleibt', () => {
		const gruppen = gruppiereNachSemester(module);
		expect(gruppen.map((g) => [g.semester, g.anzahl])).toEqual([
			['HS26', 2],
			['FS26', 1]
		]);
		expect(gruppen[0].module.map((m) => m._id)).toEqual(['a', 'b']);
	});

	it('ohne Module keine Gruppe', () => {
		expect(gruppiereNachSemester([])).toEqual([]);
	});
});

describe('uebernimmNoten (D68)', () => {
	const gespeichert = [
		{ name: 'Prüfung', bewertung: 'note', note: 5 },
		{ name: 'Übungen', bewertung: 'passfail', bestanden: 'ja' }
	];
	const zeile = (name, alt, altname, bewertung = 'note') => ({ name, bewertung, alt, altname });

	it('behält Note und Ergebnis, auch beim Umbenennen, und entfernt alt-Felder', () => {
		const neu = [zeile('Endprüfung', '0', 'Prüfung'), zeile('Übungen', '1', 'Übungen', 'passfail')];
		expect(uebernimmNoten(neu, gespeichert)).toEqual([
			{ name: 'Endprüfung', bewertung: 'note', note: 5 },
			{ name: 'Übungen', bewertung: 'passfail', bestanden: 'ja' }
		]);
	});

	it('bleibt richtig, wenn eine Zeile entfernt oder hinzugefügt wird', () => {
		const neu = [
			zeile('Übungen', '1', 'Übungen', 'passfail'),
			{ name: 'Prüfung', bewertung: 'note' }
		];
		const [erste, zweite] = uebernimmNoten(neu, gespeichert);
		expect(erste.bestanden).toBe('ja');
		// Neue Zeile ohne altname erbt nichts, auch bei gleichem Namen
		expect(zweite.note).toBeUndefined();
	});

	it('lässt die Angabe weg, wenn die Bewertung wechselt', () => {
		const neu = [
			zeile('Prüfung', '0', 'Prüfung', 'passfail'),
			zeile('Übungen', '1', 'Übungen', '')
		];
		for (const ergebnis of uebernimmNoten(neu, gespeichert)) {
			expect(ergebnis.note).toBeUndefined();
			expect(ergebnis.bestanden).toBeUndefined();
		}
	});

	it('findet verschobene Zeilen über einen eindeutigen Namen, sonst nicht', () => {
		const verschoben = [{ name: 'Neu', bewertung: 'note' }, ...gespeichert];
		const neu = [zeile('Prüfung', '0', 'Prüfung')];
		expect(uebernimmNoten(neu, verschoben)[0].note).toBe(5);
		const doppelt = [{ name: 'Neu' }, gespeichert[0], { ...gespeichert[0], note: 3 }];
		expect(uebernimmNoten(neu, doppelt)[0].note).toBeUndefined();
	});

	it('hält zwei Zeilen mit gleichem Namen auseinander', () => {
		const zwei = [gespeichert[0], { ...gespeichert[0], note: 3 }];
		const neu = [zeile('Prüfung', '1', 'Prüfung'), zeile('Prüfung', '0', 'Prüfung')];
		expect(uebernimmNoten(neu, zwei).map((n) => n.note)).toEqual([3, 5]);
	});
});

describe('berechneteNote (D68)', () => {
	const n = (note, gewichtung, bewertung = 'note') => ({ note, gewichtung, bewertung });

	it('mittelt nach Gewicht und ist ohne alle Noten nur vorläufig', () => {
		expect(berechneteNote([n(5, 60), n(undefined, 40)])).toEqual({
			note: 5,
			gewicht: 60,
			komplett: false
		});
	});

	it('ist mit allen Noten und 100 % komplett, auf zwei Stellen gerundet', () => {
		expect(berechneteNote([n(5, 60), n(4, 40)])).toEqual({
			note: 4.6,
			gewicht: 100,
			komplett: true
		});
		expect(berechneteNote([n(5, 33), n(4, 33), n(4, 34)])).toMatchObject({ note: 4.33 });
		// Pass/Fail und Nachweise ohne Gewicht halten «komplett» nicht auf
		const daneben = [n(5, 100), n(undefined, 20, 'passfail'), n(undefined, 0), n(undefined, '')];
		expect(berechneteNote(daneben).komplett).toBe(true);
	});

	it('ist ohne 100 % nicht komplett', () => {
		expect(berechneteNote([n(5, 60), n(4, 20)]).komplett).toBe(false);
		expect(berechneteNote([n(5, 60), n(4, 60)]).komplett).toBe(false);
	});

	it('gibt es nicht ohne Note mit Gewicht über 0', () => {
		expect(berechneteNote([])).toBeNull();
		expect(berechneteNote([n('', 60), n(5, 0), n(5, ''), n(5, 40, 'passfail')])).toBeNull();
	});
});

describe('formUndDauer', () => {
	it('nennt nur, was da ist', () => {
		expect(formUndDauer({ form: 'closed book', dauer: 90 })).toBe('closed book · 90 Min.');
		expect(formUndDauer({ form: '', dauer: '' })).toBe('');
	});
});
