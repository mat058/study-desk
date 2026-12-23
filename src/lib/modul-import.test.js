import { describe, it, expect } from 'vitest';
import { pruefeModulPdfs, kuerzelAusCode, bereinigeModul, fuelleLeere } from './modul-import.js';
import { MAX_PDF_BYTES } from './import.js';

const pdf = (name = 'a.pdf', inhalt = '%PDF-1.7') =>
	new File([inhalt], name, { type: 'application/pdf' });
const leeresFeld = () => new File([], '', { type: 'application/octet-stream' });

describe('pruefeModulPdfs', () => {
	it('eine der beiden Dateien genügt', async () => {
		const datei = pdf();
		expect(await pruefeModulPdfs([datei], [leeresFeld()])).toEqual({
			beschreibung: datei,
			programm: undefined
		});
		expect((await pruefeModulPdfs([], [datei])).programm).toBe(datei);
	});

	it('ohne Datei wird abgelehnt', async () => {
		expect(await pruefeModulPdfs([leeresFeld()], [])).toEqual({ grund: 'keine-datei' });
	});

	it('prüft jede Datei einzeln', async () => {
		const falsch = pdf('b.pdf', 'GIF89a');
		expect(await pruefeModulPdfs([pdf()], [falsch])).toEqual({ grund: 'kein-pdf' });
		expect(await pruefeModulPdfs([pdf(), pdf()], [])).toEqual({ grund: 'mehrere-dateien' });
	});

	it('beide zusammen dürfen höchstens 4 MB sein', async () => {
		const halb = pdf('gross.pdf', `%PDF-${'x'.repeat(MAX_PDF_BYTES / 2)}`);
		expect(await pruefeModulPdfs([halb], [halb])).toEqual({ grund: 'zu-gross' });
	});
});

describe('kuerzelAusCode', () => {
	it.each([
		['w.BA.XX.3ITPM-WIN.XX', 'ITPM'],
		['w.BA.XX.3DA-WIN.XX', 'DA'],
		['w.BA.XX.3Pt-WIN.XX', 'Pt'],
		['w.BA.XX.2Wirtschaftsmathematik-WIN.XX', 'Wirtschaft'],
		['', ''],
		['Prototyping', ''],
		[undefined, '']
	])('%s → «%s»', (code, kuerzel) => {
		expect(kuerzelAusCode(code)).toBe(kuerzel);
	});
});

describe('bereinigeModul', () => {
	const roh = {
		name: ' Data Analytics ',
		modulcode: 'w.BA.XX.3DA-WIN.XX',
		semester: 'HS26',
		ects: '6',
		dozierende: 'Mario Gellrich, Alexander Walter',
		sprache: 'Englisch',
		praesenz: 'An den Präsentationstagen.'
	};
	const nachweis = {
		name: 'Modulendprüfung',
		form: 'open book',
		bewertung: 'note',
		gewichtung: '60.00%',
		dauer: '60'
	};

	it('übernimmt die Angaben und bildet das Kürzel', () => {
		expect(bereinigeModul(roh, [nachweis])).toEqual({
			name: 'Data Analytics',
			kuerzel: 'DA',
			semester: 'HS26',
			ects: '6',
			dozierende: 'Mario Gellrich, Alexander Walter',
			sprache: 'Englisch',
			praesenz: 'An den Präsentationstagen.',
			leistungsnachweise: [
				{ name: 'Modulendprüfung', form: 'open book', bewertung: 'note', gewichtung: 60, dauer: 60 }
			]
		});
	});

	it('liest auch «2026.HS» und verwirft Unsinn', () => {
		expect(bereinigeModul({ ...roh, semester: '2026.HS' }).semester).toBe('HS26');
		expect(bereinigeModul({ ...roh, semester: 'Herbst' }).semester).toBe('');
		expect(bereinigeModul({ ...roh, ects: '180' }).ects).toBe('');
		expect(bereinigeModul(undefined, 'kaputt')).toMatchObject({
			name: '',
			leistungsnachweise: []
		});
	});

	it('leert ungültige Werte im Leistungsnachweis, behält 0 %', () => {
		const [erster, zweiter] = bereinigeModul(roh, [
			{ name: 'Übungen', bewertung: 'Pass/Fail', gewichtung: '0.00%', dauer: '0' },
			{ name: 'Projekt', bewertung: 'PASSFAIL', gewichtung: '33.3', dauer: 'x' },
			{ name: '', gewichtung: '10' }
		]).leistungsnachweise;
		expect(erster).toMatchObject({ bewertung: '', gewichtung: 0, dauer: '' });
		expect(zweiter).toMatchObject({ bewertung: 'passfail', gewichtung: '', dauer: '' });
		expect(bereinigeModul(roh, [{ name: '' }]).leistungsnachweise).toEqual([]);
	});

	it('nimmt höchstens zehn Nachweise', () => {
		const viele = Array.from({ length: 12 }, () => nachweis);
		expect(bereinigeModul(roh, viele).leistungsnachweise).toHaveLength(10);
	});
});

describe('fuelleLeere', () => {
	const ausPdf = {
		name: 'Data Analytics',
		semester: 'FS27',
		ects: '6',
		sprache: 'Englisch',
		notizen: 'von der KI',
		leistungsnachweise: [{ name: 'Projekt' }]
	};

	it('füllt nur leere Felder', () => {
		const eingaben = {
			name: 'Mein Name',
			semester: 'HS26',
			ects: '',
			sprache: '',
			notizen: '',
			leistungsnachweise: []
		};
		expect(fuelleLeere(eingaben, ausPdf)).toEqual({
			name: 'Mein Name',
			semester: 'HS26',
			ects: '6',
			sprache: 'Englisch',
			notizen: '',
			leistungsnachweise: [{ name: 'Projekt' }]
		});
	});

	it('eigene Leistungsnachweise bleiben', () => {
		const eigene = [{ name: 'Eigener' }];
		expect(fuelleLeere({ leistungsnachweise: eigene }, ausPdf).leistungsnachweise).toBe(eigene);
	});

	it('beim neuen Modul gewinnt das Semester aus dem PDF über die Vorbelegung', () => {
		const neu = { vorbelegung: 'HS26' };
		expect(fuelleLeere({ semester: 'HS26' }, ausPdf, neu).semester).toBe('FS27');
		expect(fuelleLeere({ semester: 'HS26' }, { semester: '' }, neu).semester).toBe('HS26');
	});

	it('ein selbst gewähltes Semester bleibt', () => {
		const werte = fuelleLeere({ semester: 'HS27' }, ausPdf, { vorbelegung: 'HS26' });
		expect(werte.semester).toBe('HS27');
	});
});
