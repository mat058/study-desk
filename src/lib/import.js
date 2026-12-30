// Logik für den PDF-Import (10f, D47): reine Funktionen ohne Datenbank und ohne KI,
// getestet in import.test.js.
//
// Ablauf: pruefePdf (Datei) → KI liest (server/ki-import.js) → bereinigeVorschlaege → ergaenzeGruende
// → Vorschau im Browser → leseZeilen (Formular) → pruefeZeilen → speichern (server/db.js).
//
// Gleiche Titel bekommen die Woche angehängt («Quick Check (Woche 2)»), damit man sie unterscheidet.
//
// Eine Zeile der Vorschau: { uebernehmen, titel, typ, terminArt, datum, monat, jahr, zeit, ort,
// bewertung, unsicher, hinweis, wochenDatum }
// wochenDatum: das ursprüngliche Datum, wenn die KI es aus einer Woche abgeleitet hat, sonst ''. Ab
// diesem rechnet die gemeinsame Frist der Übungen (10l), auch wenn das Datum schon verschoben ist.
// Dazu kommen für die Anzeige `gruende` (Texte) und nach einer fehlerhaften Prüfung `fehler`.

import { WERTE, STANDARD_TYP, istBewertbar } from '#lib/konstanten.js';
import {
	istEchtesDatum,
	istEchterMonat,
	terminArt,
	fristDatum,
	fristAusWoche,
	arbeitswoche,
	verschiebeMonat,
	MONATE,
	WOCHENTAGE
} from '#lib/datum.js';
import { pruefeAbgabe, datumAusFormular, BEWERTUNGEN } from '#lib/validierung.js';

// Pro Konto und Monat: 7 Module × 2 PDFs = 14, plus 6 für Wiederholungen (Vorgabe Matteo)
export const LIMIT_KONTO = 20;
// Über alle Konten zusammen, weil sich jeder registrieren kann
export const LIMIT_MONAT = 300;
// Netlify nimmt rund 4,5 MB an
export const MAX_PDF_BYTES = 4 * 1024 * 1024;
export const MAX_ZEILEN = 60;

const MAX_TITEL = 120; // wie pruefeAbgabe
const MAX_HINWEIS = 300;
const MAX_ORT = 100; // wie pruefeAbgabe
export const OHNE_DATUM = 'Kein Datum: wird als «Ohne Datum» gespeichert';
export const VERGANGEN = 'Datum liegt in der Vergangenheit';
// Gemeinsame Frist der Übungen, bevor jemand etwas umstellt: Sonntag derselben Woche (10l)
export const STANDARD_FRIST = { wochentag: 7, zeit: '', wochenSpaeter: 0 };

// Meldung pro Grund (US-20). Die Seite zeigt dazu immer den Link «Termin von Hand erfassen».
export const IMPORT_MELDUNGEN = {
	'keine-datei': 'Bitte ein PDF auswählen.',
	'mehrere-dateien': 'Bitte nur ein PDF auf einmal hochladen.',
	'kein-pdf': 'Diese Datei ist kein PDF.',
	'zu-gross': 'Das PDF ist zu gross. Erlaubt sind höchstens 4 MB.',
	'nicht-lesbar':
		'Dieses PDF konnte nicht gelesen werden. Vielleicht ist es beschädigt oder mit einem Passwort geschützt.',
	'zu-lang': 'Das PDF ist zu lang. Ein Semesterprogramm hat normalerweise nur wenige Seiten.',
	'kein-semesterprogramm': 'In diesem PDF wurde kein Semesterprogramm erkannt.',
	'keine-termine': 'In diesem Semesterprogramm wurden keine Termine gefunden.',
	'limit-monat':
		'Diesen Monat sind keine Importe mehr möglich. Ab dem nächsten Monat geht es wieder.',
	'nicht-verfuegbar': 'Der Import ist gerade nicht verfügbar. Bitte versuche es später nochmals.'
};

// Die Meldung am Konto-Limit nennt den Tag, an dem es wieder geht: den 1. des nächsten Monats (D67).
// `heute` ist 'YYYY-MM-DD' in Zürcher Zeit.
export function limitKontoMeldung(heute) {
	const naechster = verschiebeMonat(heute.slice(0, 7), 1);
	const monat = MONATE[Number(naechster.slice(5)) - 1];
	return `Du hast diesen Monat alle ${LIMIT_KONTO} Importe gebraucht. Ab dem 1. ${monat} geht es wieder.`;
}

// Was sich ohne Inhalt prüfen lässt: Anzahl, Grösse, Name und Typ. Gibt { grund } oder { datei }.
// Die Ablage im Browser prüft damit sofort, bevor etwas hochgeladen wird.
export function pruefeDateiAngaben(dateien) {
	// Ein leeres Dateifeld schickt eine Datei ohne Namen und Inhalt; Texte statt Dateien zählen nicht
	const echte = dateien.filter((datei) => datei instanceof File && datei.name !== '');
	if (echte.length === 0) return { grund: 'keine-datei' };
	if (echte.length > 1) return { grund: 'mehrere-dateien' };

	const [datei] = echte;
	if (datei.size > MAX_PDF_BYTES) return { grund: 'zu-gross' };
	if (!datei.name.toLowerCase().endsWith('.pdf') || datei.type !== 'application/pdf') {
		return { grund: 'kein-pdf' };
	}
	return { datei };
}

// Prüft die hochgeladenen Dateien auf dem Server. Gibt { grund } bei einer Ablehnung zurück, sonst
// { datei }: Weiterverwendet wird nur diese Datei, damit nie eine ungeprüfte an die KI geht.
// Name und MIME-Typ kommen vom Browser und lassen sich fälschen, darum zählt auch der Anfang
// des Inhalts: Jedes PDF beginnt mit «%PDF-».
export async function pruefePdf(dateien) {
	const { grund, datei } = pruefeDateiAngaben(dateien);
	if (grund) return { grund };
	const anfang = await datei.slice(0, 5).text();
	return anfang === '%PDF-' ? { datei } : { grund: 'kein-pdf' };
}

function kuerze(wert, maxLaenge) {
	return typeof wert === 'string' ? wert.trim().slice(0, maxLaenge) : '';
}

// Macht aus der Antwort der KI saubere Zeilen. Der KI wird nicht vertraut: Unbekannter Typ, unmögliches
// Datum oder falsche Uhrzeit werden ersetzt bzw. geleert, und die Zeile gilt dann als unsicher.
export function bereinigeVorschlaege(eintraege) {
	if (!Array.isArray(eintraege)) return [];
	const zeilen = eintraege.map(bereinigeEintrag).filter((zeile) => zeile.titel !== '');
	return haengeWocheAn(zeilen).slice(0, MAX_ZEILEN);
}

// Kommt ein Titel mehrmals vor, hängt «(Woche 2)» an, damit man die Einträge auseinanderhalten kann.
// Nicht bei gleichem Titel UND Datum: Das ist vermutlich zweimal derselbe Termin, und ergaenzeGruende
// soll ihn als «Doppelt» erkennen. `woche` braucht es nur hier und wird nicht weitergegeben.
function haengeWocheAn(zeilen) {
	const anzahl = zaehle(zeilen.map((zeile) => vergleichsTitel(zeile.titel)));
	const gleicheTermine = zaehle(zeilen.map(terminSchluessel));
	return zeilen.map(({ woche, ...zeile }) => {
		const mehrfach = anzahl.get(vergleichsTitel(zeile.titel)) > 1;
		const stehtSchon = new RegExp(`\\bWoche ${woche}\\b`, 'i').test(zeile.titel);
		const gleicherTermin =
			terminArt(zeile.datum) === 'datum' && gleicheTermine.get(terminSchluessel(zeile)) > 1;
		// Die Präsenzpflicht aus einer Woche trägt die Woche immer, sie hat sonst nichts Eigenes
		const immer = zeile.typ === 'praesenz' && zeile.wochenDatum !== '';
		if ((!mehrfach && !immer) || gleicherTermin || woche === '' || stehtSchon) return zeile;
		const zusatz = ` (Woche ${woche})`;
		return { ...zeile, titel: `${zeile.titel.slice(0, MAX_TITEL - zusatz.length)}${zusatz}` };
	});
}

// Präsenzpflicht aus einer Woche, noch ohne eigenen Tag: Sie gilt Montag bis Freitag (D67). In der
// Vorschau bleibt `datum` leer, gespeichert wird der Freitag mit `ganzeWoche` (pruefeZeilen).
export function istGanzeWoche({ typ, terminArt: art, datum, wochenDatum }) {
	return typ === 'praesenz' && art !== 'monat' && datum === '' && Boolean(wochenDatum);
}

// Wie oft kommt jeder Wert vor?
function zaehle(werte) {
	const anzahl = new Map();
	for (const wert of werte) anzahl.set(wert, (anzahl.get(wert) ?? 0) + 1);
	return anzahl;
}

function terminSchluessel({ datum, titel }) {
	return `${datum} ${vergleichsTitel(titel)}`;
}

// Nummer der Woche von 1 bis 53, sonst leer
function leseWoche(wert) {
	const text = kuerze(wert, 4);
	const nummer = /^\d{1,2}$/.test(text) ? Number(text) : 0;
	return nummer >= 1 && nummer <= 53 ? String(nummer) : '';
}

const UHRZEIT = /^([01]\d|2[0-3]):[0-5]\d$/;

// Das Datum, ab dem die gemeinsame Frist rechnet (siehe oben). Bei Übungen gleich der Sonntag der
// Woche, damit es zum Standard der Leiste passt.
function wochenDatumVon(ausWoche, typ, datum) {
	if (ausWoche !== true || terminArt(datum) !== 'datum') return '';
	const { wochentag, wochenSpaeter } = STANDARD_FRIST;
	return typ === 'uebung' ? fristAusWoche(datum, wochentag, wochenSpaeter) : datum;
}

function bereinigeEintrag(eintrag) {
	// Laut API-Doku kann ein Wert aus der Auswahlliste gross geschrieben zurückkommen («Abgabe»)
	const typRoh = kuerze(eintrag?.typ, 20).toLowerCase();
	const datumRoh = kuerze(eintrag?.datum, 20);
	const zeitRoh = kuerze(eintrag?.zeit, 20);

	const typOk = WERTE.typ.includes(typRoh);
	const datumOk = datumRoh === '' || istEchtesDatum(datumRoh) || istEchterMonat(datumRoh);
	const zeitOk = zeitRoh === '' || UHRZEIT.test(zeitRoh);

	const typ = typOk ? typRoh : STANDARD_TYP;
	const datumGelesen = datumOk ? datumRoh : '';
	const wochenDatum = wochenDatumVon(eintrag?.datumAusWoche, typ, datumGelesen);
	// Präsenzpflicht aus einer Woche: Der Wochentag ist unbekannt, darum gilt die ganze Woche (D67)
	const ganzeWoche = typ === 'praesenz' && wochenDatum !== '';
	const datum = ganzeWoche ? '' : wochenDatum || datumGelesen;
	const art = terminArt(datum);
	// Ohne Uhrzeit bleibt das Feld leer, 23:59 setzt erst das Speichern ein (D51)
	const zeit = zeitOk && art !== 'monat' ? zeitRoh : '';

	// «60 %» → '60'; alles andere als 0 bis 100 wird geleert
	const gewichtungRoh = kuerze(eintrag?.gewichtung, 10).replace(/\s*%$/, '');
	const gewichtungOk =
		gewichtungRoh === '' || (/^\d{1,3}$/.test(gewichtungRoh) && Number(gewichtungRoh) <= 100);

	// Eine Gewichtung heisst Note; bei Pass/Fail gibt es keine Prozente
	const bewertungRoh = kuerze(eintrag?.bewertung, 20).toLowerCase();
	const bewertungOk = BEWERTUNGEN.some((option) => option.wert === bewertungRoh);
	let bewertung = bewertungOk ? bewertungRoh : '';
	const hatGewichtung = gewichtungOk && gewichtungRoh !== '';
	if (bewertung === '' && bewertungOk && hatGewichtung) bewertung = 'note';
	const passfailMitProzent = bewertung === 'passfail' && hatGewichtung;
	// Die Präsenzpflicht hat keine Bewertung: Liefert die KI trotzdem eine, soll man hinschauen
	const unpassend = !istBewertbar(typ) && (bewertung !== '' || hatGewichtung);
	if (!istBewertbar(typ)) bewertung = '';

	return {
		titel: kuerze(eintrag?.titel, MAX_TITEL),
		woche: leseWoche(eintrag?.woche),
		typ,
		terminArt: art,
		datum,
		monat: art === 'monat' ? datum.slice(5) : '',
		jahr: art === 'monat' ? datum.slice(0, 4) : '',
		zeit,
		ort: kuerze(eintrag?.ort, MAX_ORT),
		bewertung,
		unsicher:
			// Bei der ganzen Woche fehlt nur der Tag, das ist nicht «unsicher». Prüffehler zählen weiter.
			(!ganzeWoche && eintrag?.unsicher !== false) ||
			!typOk ||
			!datumOk ||
			!zeitOk ||
			!gewichtungOk ||
			!bewertungOk ||
			passfailMitProzent ||
			unpassend,
		// Die Gewichtung zählt beim Leistungsnachweis, nicht am Termin (D68). Als Text geht sie nicht
		// verloren; sie steht vorne, damit die Kürzung sie nicht abschneidet.
		hinweis: [
			hatGewichtung ? `Im PDF: Gewichtung ${gewichtungRoh} %` : '',
			kuerze(eintrag?.hinweis, MAX_HINWEIS)
		]
			.filter(Boolean)
			.join(' · ')
			.slice(0, MAX_HINWEIS),
		wochenDatum,
		// In der Vorschau selbst geändert, dann lässt die gemeinsame Frist die Übung in Ruhe (D67)
		einzeln: false
	};
}

// Schreibt zu jeder Zeile, warum man sie genauer ansehen soll (leer = nichts auffällig).
// `vorhandene` sind die Abgaben, die im Modul schon gespeichert sind; `heute` ist 'YYYY-MM-DD'.
// `abwaehlen` steht nur bei sicheren und möglichen Duplikaten, alles andere ist vorausgewählt.
// `vielleicht` = gleicher Typ und passender Termin, aber anderer Titel.
export function ergaenzeGruende(zeilen, vorhandene, heute) {
	const treffer = ordneGespeicherteZu(zeilen, vorhandene);
	const wiederholt = findeWiederholte(zeilen);
	return zeilen.map((zeile, i) => {
		const gruende = [];
		const duplikat = treffer.get(i)?.sicher === true;
		const aehnlich = duplikat ? undefined : treffer.get(i)?.abgabe;
		const doppelt = !duplikat && wiederholt.has(i);
		// Bei «Nur Monat» erst, wenn der Monat vorbei ist
		const ganzeWoche = istGanzeWoche(zeile);
		const frist = ganzeWoche ? arbeitswoche(zeile.wochenDatum)[4] : zeile.datum;
		const vergangen = frist !== '' && fristDatum(frist) < heute;
		if (duplikat) gruende.push('Schon im Modul vorhanden');
		if (aehnlich) gruende.push(`Vielleicht schon vorhanden: «${aehnlich.titel}»`);
		if (doppelt) gruende.push('Doppelt in dieser Liste');
		if (zeile.datum === '' && !istHalberMonat(zeile) && !ganzeWoche) gruende.push(OHNE_DATUM);
		if (vergangen) gruende.push(VERGANGEN);
		if (zeile.unsicher) gruende.push('Unsicher erkannt');
		const vielleicht = Boolean(aehnlich);
		// Auch Vergangenes ist vorgewählt (D63); abgewählt bleibt nur, was sonst doppelt würde
		const abwaehlen = duplikat || vielleicht || doppelt;
		return { ...zeile, duplikat, vielleicht, doppelt, vergangen, abwaehlen, gruende };
	});
}

// Nummern der Zeilen, die eine frühere Zeile wiederholen. Nur gleicher Titel MIT gleichem genauem
// Datum zählt: Ohne Tag können es verschiedene Termine sein (z. B. mehrere Quick Checks).
function findeWiederholte(zeilen) {
	const gesehen = new Set();
	const wiederholt = new Set();
	zeilen.forEach((zeile, i) => {
		const schluessel = terminSchluessel(zeile);
		if (terminArt(zeile.datum) === 'datum' && gesehen.has(schluessel)) wiederholt.add(i);
		gesehen.add(schluessel);
	});
	return wiederholt;
}

// Ordnet Zeilen einem gespeicherten Termin zu: Map Zeilennummer → { abgabe, sicher }.
// sicher = gleicher Titel; sonst nur gleicher Typ und passender Termin («Vielleicht»).
// Jeder gespeicherte Termin deckt höchstens eine Zeile ab, sonst würde eine einzige Übung ohne Datum
// alle Übungen eines Semesterplans abwählen. Die Stufen laufen der Reihe nach, die genaueste zuerst.
function ordneGespeicherteZu(zeilen, vorhandene) {
	const genau = (datum) => terminArt(datum) === 'datum';
	const gleicherTitel = (zeile, abgabe) =>
		vergleichsTitel(zeile.titel) === vergleichsTitel(abgabe.titel);
	const stufen = [
		{
			sicher: true,
			passt: (zeile, abgabe) => gleicherTitel(zeile, abgabe) && zeile.datum === abgabe.datum
		},
		{
			sicher: true,
			passt: (zeile, abgabe) =>
				gleicherTitel(zeile, abgabe) && gleicherTermin(abgabe.datum, zeile.datum)
		},
		{
			// Eine Übung, deren Datum aus der Woche stammt, wurde nach dem Import vielleicht auf die
			// gemeinsame Frist verschoben (10l): Dann zählt der Titel, egal an welchem Tag
			sicher: true,
			passt: (zeile, abgabe) =>
				zeile.typ === 'uebung' &&
				abgabe.typ === 'uebung' &&
				Boolean(zeile.wochenDatum) &&
				gleicherTitel(zeile, abgabe)
		},
		{
			sicher: false,
			passt: (zeile, abgabe) =>
				zeile.typ === abgabe.typ && genau(zeile.datum) && zeile.datum === abgabe.datum
		},
		{
			sicher: false,
			passt: (zeile, abgabe) =>
				zeile.typ === abgabe.typ &&
				!(genau(zeile.datum) && genau(abgabe.datum)) &&
				gleicherTermin(abgabe.datum, zeile.datum)
		},
		{
			// Verschobene Übung mit anders formuliertem Titel (10l): Die gemeinsame Frist liegt in
			// derselben oder der nächsten Woche
			sicher: false,
			// Die früheste Zeile zuerst, sonst nimmt eine spätere ihr die gespeicherte Übung weg
			nachDatum: true,
			passt: (zeile, abgabe) =>
				zeile.typ === 'uebung' &&
				abgabe.typ === 'uebung' &&
				Boolean(zeile.wochenDatum) &&
				genau(abgabe.datum) &&
				abgabe.datum >= fristAusWoche(zeile.wochenDatum, 1, 0) &&
				abgabe.datum <= fristAusWoche(zeile.wochenDatum, 7, 1)
		}
	];

	const wiederholt = findeWiederholte(zeilen);
	const frei = new Set(vorhandene);
	const treffer = new Map();
	const wieGelesen = zeilen.map((zeile, i) => i);
	const chronologisch = [...wieGelesen].sort((a, b) =>
		zeilen[a].datum.localeCompare(zeilen[b].datum)
	);
	for (const { sicher, nachDatum, passt } of stufen) {
		(nachDatum ? chronologisch : wieGelesen).forEach((i) => {
			const zeile = zeilen[i];
			// Ein halber Monat ist ein Eingabefehler; eine wiederholte Zeile soll keiner anderen
			// den ähnlichen Termin wegnehmen
			if (treffer.has(i) || istHalberMonat(zeile) || (!sicher && wiederholt.has(i))) return;
			const abgabe = [...frei].find(
				(kandidat) => inDerWoche(zeile, kandidat.datum) && passt(zeile, kandidat)
			);
			if (!abgabe) return;
			frei.delete(abgabe);
			treffer.set(i, { abgabe, sicher });
		});
	}
	return treffer;
}

// Eine Präsenzpflicht für die ganze Woche hat noch kein Datum, und «kein Datum» passt sonst auf
// jedes. Ein genaues gespeichertes Datum muss darum in ihrer Woche liegen.
function inDerWoche(zeile, datum) {
	if (!istGanzeWoche(zeile) || terminArt(datum) !== 'datum') return true;
	return arbeitswoche(zeile.wochenDatum).includes(datum);
}

// Wählt angekreuzte Zeilen ab, die seit der Vorschau gespeichert wurden (z. B. mit «Zurück» und nochmals
// «Übernehmen»). War das Duplikat schon in der Vorschau markiert, hat es der User bewusst angekreuzt.
export function waehleNeueDuplikateAb(zeilen, vorhandene) {
	const treffer = ordneGespeicherteZu(zeilen, vorhandene);
	return zeilen.map((zeile, i) => {
		const neu = zeile.uebernehmen && !zeile.duplikat && treffer.get(i)?.sicher === true;
		return neu ? { ...zeile, uebernehmen: false } : zeile;
	});
}

// «Nur Monat» mit nur Monat oder nur Jahr: unvollständig, kein offener Termin
function istHalberMonat({ terminArt: art, datum, monat, jahr }) {
	return art === 'monat' && datum === '' && Boolean(monat || jahr);
}

// Passen zwei Daten zusammen? Ja, wenn sie gleich sind, eines fehlt (sonst käme eine Prüfung nach dem
// Nachtragen des Datums ein zweites Mal hinein) oder eines nur den passenden Monat kennt.
function gleicherTermin(a, b) {
	if (a === b || a === '' || b === '') return true;
	if (terminArt(a) === 'monat') return b.startsWith(a);
	return terminArt(b) === 'monat' && a.startsWith(b);
}

// Titel ohne Ränder und Gross-/Kleinschreibung; «ü» aus zwei Zeichen zählt wie «ü»
function vergleichsTitel(titel) {
	return titel.normalize('NFC').trim().toLocaleLowerCase('de-CH');
}

export function waehleVor(zeilen) {
	return zeilen.map((zeile) => ({ ...zeile, uebernehmen: !zeile.abwaehlen }));
}

// Häkchen einer Zeile nach «Alle auswählen» (ankreuzen = true) oder «Keine auswählen» (false).
// «Alle» lässt Einträge aus, die es im Modul (vielleicht) schon gibt, sonst würden sie mit einem
// Klick doppelt gespeichert. `bisher` ist das aktuelle Häkchen: Wer ein Duplikat von Hand angekreuzt hat, behält es.
export function angekreuztNachSammelKnopf(zeile, ankreuzen, bisher) {
	return ankreuzen && istDuplikat(zeile) ? bisher : ankreuzen;
}

// Schon gespeichert, vielleicht gespeichert oder doppelt in derselben Liste
function istDuplikat({ duplikat, vielleicht, doppelt }) {
	return Boolean(duplikat || vielleicht || doppelt);
}

// Die Checkbox über den Übungen (D67). `nummern` sind die Zeilen der Gruppe, `angekreuzt` die Häkchen
// aller Zeilen. Duplikate wählt sie nie mit an (angekreuztNachSammelKnopf), darum gilt: Sind alle
// übrigen gewählt, wählt der nächste Klick alle ab.
export function gruppenStand(zeilen, nummern, angekreuzt) {
	const gewaehlt = nummern.filter((nummer) => angekreuzt[nummer]).length;
	return {
		gewaehlt,
		alle: gewaehlt === nummern.length,
		teilweise: gewaehlt > 0 && gewaehlt < nummern.length,
		// Nur Duplikate und keines angekreuzt: Ein Klick könnte nichts ändern
		gesperrt: gewaehlt === 0 && nummern.every((nummer) => istDuplikat(zeilen[nummer]))
	};
}

export function klickeGruppe(zeilen, nummern, angekreuzt) {
	const waehlbar = nummern.filter((nummer) => !istDuplikat(zeilen[nummer]));
	const alleGewaehlt = waehlbar.every((nummer) => angekreuzt[nummer]);
	const neu = [...angekreuzt];
	for (const nummer of nummern) {
		neu[nummer] = angekreuztNachSammelKnopf(zeilen[nummer], !alleGewaehlt, angekreuzt[nummer]);
	}
	return neu;
}

// Folgt diese Übung der gemeinsamen Frist? Nur mit einem Datum aus der Woche und solange niemand ihr
// Datum oder ihre Uhrzeit selbst geändert hat (D67). `typ` ist der Stand im Formular.
export function folgtDerFrist({ wochenDatum, einzeln }, typ) {
	return Boolean(wochenDatum) && typ === 'uebung' && !einzeln;
}

// Liest die Zeilen aus dem Formular der Vorschau. Die Felder heissen titel-0, typ-0, …, titel-1, …
export function leseZeilen(formular) {
	const anzahl = Math.min(Number.parseInt(formular.get('anzahl'), 10) || 0, MAX_ZEILEN);
	const zeilen = [];
	for (let i = 0; i < anzahl; i++) {
		const feld = (name, max = 20) => kuerze(formular.get(`${name}-${i}`), max);
		const eingabe = {
			terminArt: feld('terminArt'),
			datum: feld('datum'),
			monat: feld('monat'),
			jahr: feld('jahr')
		};
		zeilen.push({
			uebernehmen: formular.get(`uebernehmen-${i}`) === 'on',
			// Länger als erlaubt, damit pruefeAbgabe «Maximal 120 Zeichen» melden kann
			titel: kuerze(formular.get(`titel-${i}`), 500),
			typ: feld('typ'),
			...eingabe,
			// Nur die gewählte Art zählt (auch für Duplikate und «vergangen»)
			datum: datumAusFormular(eingabe),
			zeit: feld('zeit'),
			ort: feld('ort', 500),
			bewertung: feld('bewertung'),
			unsicher: formular.get(`unsicher-${i}`) === 'true',
			duplikat: formular.get(`duplikat-${i}`) === 'true',
			hinweis: kuerze(formular.get(`hinweis-${i}`), MAX_HINWEIS),
			wochenDatum: istEchtesDatum(feld('wochenDatum')) ? feld('wochenDatum') : '',
			einzeln: formular.get(`einzeln-${i}`) === 'true'
		});
	}
	return zeilen;
}

// Die Einstellung der Leiste «Abgabe jeweils», damit sie nach einer Fehlermeldung stehen bleibt. Sie
// wird nie gespeichert: Gespeichert wird, was in den Feldern der Zeilen steht.
export function leseFrist(formular) {
	const wochentag = Number(formular.get('frist-wochentag'));
	const zeit = kuerze(formular.get('frist-zeit'), 5);
	return {
		wochentag: WOCHENTAGE.some((tag) => tag.wert === wochentag)
			? wochentag
			: STANDARD_FRIST.wochentag,
		zeit: UHRZEIT.test(zeit) ? zeit : STANDARD_FRIST.zeit,
		wochenSpaeter: formular.get('frist-woche') === '1' ? 1 : STANDARD_FRIST.wochenSpaeter
	};
}

// Prüft alle angekreuzten Zeilen mit denselben Regeln wie das Abgabe-Formular.
//   abgaben – die geprüften Werte zum Speichern
//   zeilen  – alle Zeilen, fehlerhafte mit `fehler` (für die erneute Anzeige)
//   ok      – true, wenn keine angekreuzte Zeile einen Fehler hat
export function pruefeZeilen(zeilen, moduleId) {
	const abgaben = [];
	const geprueft = zeilen.map((zeile) => {
		if (!zeile.uebernehmen) return { ...zeile, fehler: {} };
		const { titel, typ, terminArt: art, datum, monat, jahr, zeit, ort, hinweis } = zeile;
		const { bewertung } = zeile;
		const ganzeWoche = istGanzeWoche(zeile);
		const { ok, fehler, werte } = pruefeAbgabe({
			moduleId,
			titel,
			typ,
			terminArt: art,
			datum: ganzeWoche ? arbeitswoche(zeile.wochenDatum)[4] : datum,
			// Leere Dropdowns bei «Nur Monat»: datum ist dann '' und ergibt den Fehler beim Feld
			monat: monat || undefined,
			jahr: jahr || undefined,
			// Ohne Datum verfällt die Uhrzeit beim Import weiterhin ohne Fehler
			zeit: datum === '' ? '' : zeit,
			ort,
			bewertung
		});
		// Hinweis und ganze Woche kennt nur der Import: pruefeAbgabe lässt sie weg, damit «Termin
		// bearbeiten» sie nicht überschreiben kann
		if (ok) {
			abgaben.push({ ...werte, hinweis: hinweis ?? '', ...(ganzeWoche && { ganzeWoche: true }) });
		}
		return { ...zeile, fehler };
	});
	const ok = geprueft.every((zeile) => Object.keys(zeile.fehler).length === 0);
	return { ok, abgaben, zeilen: geprueft };
}

// imKalender: Anzahl der Einträge, die nur im Kalender erscheinen (Präsenzpflicht)
export function importMeldung(anzahl, imKalender = 0) {
	const meldung = anzahl === 1 ? '1 Eintrag importiert' : `${anzahl} Einträge importiert`;
	return imKalender > 0 ? `${meldung}. Präsenzpflicht steht im Kalender.` : meldung;
}
