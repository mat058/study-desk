import { describe, it, expect } from 'vitest';
import {
	GRENZE_ASSESSMENT,
	GRENZE_HAUPTSTUDIUM,
	schnitt,
	plusMinus,
	minuscredits,
	phaseVon,
	notenUebersicht,
	formatiereSchnitt,
	formatiereZahl,
	formatierePlusMinus,
	istNameFrei,
	nachtragFehler,
	notenpunkte,
	formatierePunkte,
	grenzeFeldText
} from './noten.js';

let naechsteId = 0;
function modul(semester, ects, note, mehr = {}) {
	naechsteId += 1;
	return { _id: String(naechsteId), name: `Modul ${naechsteId}`, semester, ects, note, ...mehr };
}

// Das Beispiel aus dem Mockup M20: HS25 4.80, FS26 4.60, HS26 4.38, gesamt 4.65 bei 72 ECTS
const nachgetragen = { nurNote: true };
const BEISPIEL = [
	...[5, 5, 5, 4.5, 4.5].map((note) => modul('HS25', 6, note, nachgetragen)),
	...[3.5, 4.5, 5, 5, 5].map((note) => modul('FS26', 6, note, nachgetragen)),
	modul('HS26', 6, ''),
	modul('HS26', 6, 3.5),
	modul('HS26', 3, 5.5),
	modul('HS26', 3, 5),
	modul('HS26', 3, undefined)
];

describe('schnitt', () => {
	it('gewichtet nach ECTS und zählt nur Module mit Note', () => {
		expect(schnitt([modul('HS26', 6, 3.5), modul('HS26', 3, 5), modul('HS26', 6, '')])).toBe(4);
	});

	it('ist ohne Note null', () => {
		expect(schnitt([])).toBeNull();
		expect(schnitt([modul('HS26', 6, ''), modul('HS26', 6, undefined)])).toBeNull();
	});
});

describe('formatiereSchnitt', () => {
	it('rundet auf zwei Stellen, auch an der Grenze', () => {
		expect(formatiereSchnitt(52.5 / 12)).toBe('4.38');
		expect(formatiereSchnitt(4)).toBe('4.00');
		expect(formatiereSchnitt(null)).toBe('–');
	});
});

describe('formatiereZahl und formatierePlusMinus', () => {
	it('zeigt mindestens eine, höchstens zwei Nachkommastellen', () => {
		expect(formatiereZahl(5)).toBe('5.0');
		expect(formatiereZahl(4.75)).toBe('4.75');
		expect(formatierePlusMinus(-3)).toBe('−3.0');
		expect(formatierePlusMinus(4.5)).toBe('+4.5');
		expect(formatierePlusMinus(0)).toBe('±0.0');
	});
});

describe('plusMinus und minuscredits', () => {
	it('rechnet (Note − 4) × ECTS ohne Rundungsreste', () => {
		expect(plusMinus(modul('HS26', 6, 3.5))).toBe(-3);
		expect(plusMinus(modul('HS26', 3, 5.5))).toBe(4.5);
		expect(plusMinus(modul('HS26', 6, 3.9))).toBe(-0.6);
		expect(plusMinus(modul('HS26', 6, ''))).toBeNull();
	});

	it('eine gute Note gleicht Minuscredits nicht aus', () => {
		expect(minuscredits([modul('HS26', 6, 3.5)])).toBe(3);
		expect(minuscredits([modul('HS26', 6, 3.5), modul('HS26', 6, 5.5)])).toBe(3);
		expect(minuscredits([modul('HS26', 6, 3.9), modul('HS26', 6, 3.9)])).toBe(1.2);
	});
});

describe('phaseVon', () => {
	it('bis und mit «Assessment bis» ist Assessment', () => {
		expect(phaseVon('HS25', 'FS26')).toBe('assessment');
		expect(phaseVon('FS26', 'FS26')).toBe('assessment');
		expect(phaseVon('HS26', 'FS26')).toBe('hauptstudium');
	});

	it('ohne Angabe gilt alles als Assessment', () => {
		expect(phaseVon('FS30', '')).toBe('assessment');
		expect(phaseVon('FS30', undefined)).toBe('assessment');
	});
});

describe('notenUebersicht', () => {
	const uebersicht = notenUebersicht(BEISPIEL, 'FS26', 'HS26');

	it('rechnet das Beispiel aus dem Mockup', () => {
		expect(uebersicht.semester.map((s) => [s.semester, formatiereSchnitt(s.schnitt)])).toEqual([
			['HS26', '4.38'],
			['FS26', '4.60'],
			['HS25', '4.80']
		]);
		expect(formatiereSchnitt(uebersicht.gesamt.schnitt)).toBe('4.65');
		expect(uebersicht.gesamt.ects).toBe(72);
		expect(uebersicht.gesamt.ectsAssessment).toBe(60);
		expect(uebersicht.gesamt.ectsHauptstudium).toBe(12);
		expect(uebersicht.gesamt.anzahlSemester).toBe(3);
	});

	it('beginnt nach dem Assessment wieder bei 0 Minuscredits', () => {
		// HS26 (Hauptstudium) hat eigene 3.0, die 3.0 aus dem Assessment zählen nicht mehr dazu
		expect(uebersicht.minus).toEqual({
			phase: 'hauptstudium',
			wert: 3,
			grenze: GRENZE_HAUPTSTUDIUM
		});
		expect(uebersicht.assessmentAbgeschlossen).toEqual({ wert: 3, grenze: GRENZE_ASSESSMENT });
		const ohneHauptstudium = BEISPIEL.filter((m) => m.semester !== 'HS26');
		expect(notenUebersicht(ohneHauptstudium, 'FS26', 'HS26').minus.wert).toBe(0);
	});

	it('zeigt keine Trennzeile, solange das Assessment läuft', () => {
		expect(notenUebersicht(BEISPIEL, 'HS26', 'HS26').assessmentAbgeschlossen).toBeNull();
		expect(notenUebersicht(BEISPIEL, '', 'HS26').assessmentAbgeschlossen).toBeNull();
		expect(notenUebersicht(BEISPIEL, '', 'HS26').minus).toEqual({
			phase: 'assessment',
			wert: 6,
			grenze: GRENZE_ASSESSMENT
		});
	});

	it('beschreibt die Semester: Phase, läuft, nachgetragen, Zähler', () => {
		const [hs26, fs26] = uebersicht.semester;
		expect(hs26).toMatchObject({
			phase: 'hauptstudium',
			laeuft: true,
			nachgetragen: false,
			ects: 21,
			ectsBenotet: 12,
			anzahlBenotet: 3
		});
		expect(fs26).toMatchObject({ phase: 'assessment', laeuft: false, nachgetragen: true });
	});

	it('nimmt für die Semester-Kennzahl das neuste Semester mit Note', () => {
		const mitPlan = [...BEISPIEL, modul('FS27', 6, '')];
		const u = notenUebersicht(mitPlan, 'FS26', 'HS26');
		expect(u.semester[0].semester).toBe('FS27');
		expect(u.neustesMitNote.semester).toBe('HS26');
	});

	it('kommt mit leeren Daten zurecht', () => {
		const leer = notenUebersicht([], '', 'HS26');
		expect(leer.semester).toEqual([]);
		expect(leer.gesamt.schnitt).toBeNull();
		expect(leer.neustesMitNote).toBeNull();
		expect(leer.minus.wert).toBe(0);
	});

	it('gibt keine userId weiter', () => {
		const u = notenUebersicht([modul('HS26', 6, 5, { userId: 'anna' })], '', 'HS26');
		expect(u.semester[0].module[0]).not.toHaveProperty('userId');
	});
});

describe('istNameFrei', () => {
	const liste = [{ _id: '1', name: 'Recht', semester: 'FS26' }];

	it('gleicher Name im gleichen Semester ist vergeben, Gross/klein egal', () => {
		expect(istNameFrei(liste, ' recht ', 'FS26')).toBe(false);
		expect(istNameFrei(liste, 'Recht', 'HS26')).toBe(true);
		expect(istNameFrei(liste, 'Recht', 'FS26', '1')).toBe(true);
	});
});

describe('nachtragFehler (#110)', () => {
	const liste = [
		{ _id: '1', name: 'Recht', semester: 'FS26', nurNote: true },
		{ _id: '2', name: 'Prototyping', semester: 'HS26' }
	];

	it('meldet ein nachgetragenes Modul mit gleichem Namen im gleichen Semester', () => {
		expect(nachtragFehler(liste, ' recht ', 'FS26')).toBe(
			'«recht» ist im FS26 schon nachgetragen. Lösche den Nachtrag zuerst unter «Noten».'
		);
	});

	it('lässt denselben Namen in einem anderen Semester zu', () => {
		expect(nachtragFehler(liste, 'Recht', 'HS26')).toBe('');
	});

	it('lässt zwei normale Module mit gleichem Namen zu', () => {
		expect(nachtragFehler(liste, 'Prototyping', 'HS26')).toBe('');
	});
});

describe('Notenpunkte (§ 13 und § 17 Abs. 1 lit. c, D60)', () => {
	it('sind Note mal ECTS, ohne Note null', () => {
		expect(notenpunkte(modul('HS26', 6, 4.5))).toBe(27);
		expect(notenpunkte(modul('HS26', 3, 3.9))).toBe(11.7);
		expect(notenpunkte(modul('HS26', 6, ''))).toBeNull();
	});

	it('verlangen bei 60 ECTS mit Note mindestens 240, Module ohne Note zählen nicht', () => {
		const zehn = Array.from({ length: 10 }, () => modul('HS26', 6, 4.6));
		const u = notenUebersicht([...zehn, modul('HS26', 6, '')], '', 'HS26');
		expect(u.notenpunkte).toEqual({ phase: 'assessment', erreicht: 276, noetig: 240 });
	});

	it('halten die Phasen getrennt', () => {
		expect(notenUebersicht(BEISPIEL, 'FS26', 'HS26').notenpunkte).toEqual({
			phase: 'hauptstudium',
			erreicht: 52.5,
			noetig: 48
		});
	});

	it('sind ohne Note 0 von 0', () => {
		expect(notenUebersicht([], '', 'HS26').notenpunkte).toMatchObject({ erreicht: 0, noetig: 0 });
	});

	it('werden ganzzahlig ohne Nachkommastelle gezeigt', () => {
		expect(formatierePunkte(276)).toBe('276');
		expect(formatierePunkte(52.5)).toBe('52.5');
		expect(formatierePunkte(11.75)).toBe('11.75');
	});
});

describe('eigene Minuscredit-Grenzen (D60)', () => {
	const uebersicht = (grenzen) => notenUebersicht(BEISPIEL, 'FS26', 'HS26', grenzen);

	it('gelten für die laufende Phase und das abgeschlossene Assessment', () => {
		const u = uebersicht({ assessment: 8, hauptstudium: 0 });
		expect(u.minus.grenze).toBe(0);
		expect(u.assessmentAbgeschlossen.grenze).toBe(8);
	});

	it('sind leer wieder 12 und 18', () => {
		for (const grenzen of [undefined, {}, { assessment: null, hauptstudium: null }]) {
			const u = uebersicht(grenzen);
			expect([u.assessmentAbgeschlossen.grenze, u.minus.grenze]).toEqual([12, 18]);
		}
	});
});

describe('grenzeFeldText (Review 10p)', () => {
	it('zeigt ohne abgeschickte Werte die gespeicherte Grenze, leer beim Standard', () => {
		expect(grenzeFeldText(undefined, 'minusAssessment', 8)).toBe('8');
		expect(grenzeFeldText(undefined, 'minusAssessment', null)).toBe('');
	});

	it('nach einem Fehler bleibt ein geleertes Feld leer', () => {
		const werte = { minusAssessment: null, minusHauptstudium: '99' };
		expect(grenzeFeldText(werte, 'minusAssessment', 8)).toBe('');
		expect(grenzeFeldText(werte, 'minusHauptstudium', null)).toBe('99');
		expect(grenzeFeldText({ minusAssessment: 8.5 }, 'minusAssessment', 8)).toBe('8.5');
	});
});
