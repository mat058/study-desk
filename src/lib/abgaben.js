// Reine Hilfsfunktionen für die Abgaben-Seiten (ohne Datenbank, mit Vitest getestet).
// `abgaben` ist die Liste, wie sie db.getDeadlines liefert; alle Datumsfragen laufen über datum.js
// (Zeitzone Europe/Zurich, D30).

import {
	STATI,
	TYPEN,
	PRIORITAETEN,
	istEreignis,
	istBewertbar,
	hatErgebnis,
	istNurKalender
} from '#lib/konstanten.js';
import { bewertungVon } from '#lib/validierung.js';
import {
	istUeberfaellig,
	heuteZuerich,
	formatiereDatumKurz,
	formatiereTagMonat,
	vergleicheNachFrist,
	waehleMonat,
	fristDatum
} from '#lib/datum.js';

// Die erlaubten Status eines Typs (D52): Bei einem Ereignis gibt es kein «In Arbeit»
export function statiFuer(typ) {
	if (!istEreignis(typ)) return STATI;
	return STATI.filter((eintrag) => eintrag.wert !== 'in-arbeit');
}

// «In Arbeit» bei einem Ereignis (alte Einträge, Typwechsel, manipulierte Anfrage) gilt als «Offen».
// Alle anderen Werte bleiben, auch ungültige: Die meldet die Validierung.
export function gueltigerStatus(typ, status) {
	return status === 'in-arbeit' && istEreignis(typ) ? 'offen' : status;
}

// Statuswechsel aus der Auswahl oder durch Ziehen (US-12, D52). `von` ist der angezeigte und `ziel` der
// gewünschte Status, beides Benutzereingabe. Ergebnis:
//   { status }       – speichern
//   { unveraendert } – Ziel schon erreicht (z. B. Doppelklick): nichts tun, keine Meldung
//   { fehler }       – Ziel nicht erlaubt oder Anzeige veraltet: nichts speichern, Text melden
// Verglichen wird mit dem bereinigten Status, weil auch die Anzeige diesen zeigt (alte Ereignisse mit
// gespeichertem «In Arbeit» stehen als «Offen» da).
export function pruefeStatuswechsel(abgabe, von, ziel) {
	if (!statiFuer(abgabe.typ).some((eintrag) => eintrag.wert === ziel)) {
		return { fehler: 'Dieser Status ist bei diesem Termin nicht möglich.' };
	}
	const aktuell = gueltigerStatus(abgabe.typ, abgabe.status);
	if (ziel === aktuell) return { unveraendert: true };
	if (von !== aktuell) {
		return { fehler: `«${abgabe.titel}» wurde inzwischen geändert – bitte nochmals versuchen.` };
	}
	return { status: ziel };
}

// Wie steht eine Abgabe zeitlich? Für Farbe und Badge in der Liste.
//   'erledigt'     – Status erledigt (dann spielt das Datum keine Rolle mehr)
//   'ohne-termin'  – Termin noch offen (kein Datum): nie überfällig
//   'ueberfaellig' – Frist (Datum + Zeit) vorbei, bei einer Aufgabe
//   'vorbei'       – Zeitpunkt vorbei, bei einem Ereignis (D52); angezeigt als «Verpasst» (D66)
//   'heute'        – Frist heute, noch nicht vorbei
//   'offen'        – Frist später
export function deadlineZustand(abgabe, jetzt = new Date()) {
	if (abgabe.status === 'erledigt') return 'erledigt';
	if (abgabe.datum === '') return 'ohne-termin';
	if (istUeberfaellig(abgabe.datum, abgabe.zeit, jetzt)) {
		return istEreignis(abgabe.typ) ? 'vorbei' : 'ueberfaellig';
	}
	if (abgabe.datum === heuteZuerich(jetzt)) return 'heute';
	return 'offen';
}

// «Termin bearbeiten»: Bleibt es bei der ganzen Woche? Nur, solange Datum, Uhrzeit und Typ gleich
// sind (D67). Wer eine Uhrzeit einträgt, meint einen Tag; so lässt sich auch nur der Freitag wählen.
export function bleibtGanzeWoche(vorher, werte) {
	return (
		vorher.ganzeWoche === true &&
		werte.datum === vorher.datum &&
		werte.zeit === vorher.zeit &&
		werte.typ === vorher.typ
	);
}

// Die eine Regel für «im Rückstand» (D66): eine überfällige Aufgabe oder ein verpasstes Ereignis.
// Die Präsenzpflicht zählt nie, dort gibt es nichts nachzuholen.
export function istRueckstand(abgabe, jetzt = new Date()) {
	const zustand = deadlineZustand(abgabe, jetzt);
	return zustand === 'ueberfaellig' || (zustand === 'vorbei' && !istNurKalender(abgabe.typ));
}

// Status-Filter der Liste. `param` kommt aus ?status=… und ist Benutzereingabe: nur die Werte dieser
// Liste werden übernommen, alles andere ergibt den Standard 'aktiv' (Label «Offen», zeigt auch «In Arbeit», D60).
// «Überfällig» zeigt Überfälliges und Verpasstes (D66).
export const STATUS_FILTER = [
	{ wert: 'aktiv', label: 'Offen' },
	{ wert: 'ueberfaellig', label: 'Überfällig' },
	{ wert: 'alle', label: 'Alle' },
	{ wert: 'erledigt', label: 'Erledigt' }
];

export function waehleStatusFilter(param) {
	return STATUS_FILTER.some((filter) => filter.wert === param) ? param : 'aktiv';
}

// Modul-Filter: nur die ID eines eigenen Moduls wird übernommen, sonst 'alle'
export function waehleModulFilter(param, module) {
	return module.some((modul) => modul._id === param) ? param : 'alle';
}

// Typ-Filter (10b): «Alle Typen» plus die Typen aus konstanten.js. `param` kommt aus ?typ=… und ist
// Benutzereingabe: nur bekannte Werte gelten, sonst 'alle'.
export const TYP_FILTER = [{ wert: 'alle', label: 'Alle Typen' }, ...TYPEN];

// Die Präsenzpflicht gibt es nur im Kalender, darum auch nur dort im Filter
export function typOptionen(ansicht) {
	return TYP_FILTER.filter((eintrag) => ansicht === 'kalender' || !istNurKalender(eintrag.wert));
}

function waehleListenTyp(param) {
	const typ = waehleTypFilter(param);
	return istNurKalender(typ) ? 'alle' : typ;
}

// Alle Termine, die ausserhalb des Kalenders erscheinen (D63)
export function ohneNurKalender(abgaben) {
	return abgaben.filter((abgabe) => !istNurKalender(abgabe.typ));
}

export function waehleTypFilter(param) {
	return TYP_FILTER.some((eintrag) => eintrag.wert === param) ? param : 'alle';
}

// Sortierung (10b). `param` kommt aus ?sort=… und ist Benutzereingabe: nur bekannte Werte gelten,
// sonst 'datum' (früheste Frist zuerst, wie die Datenbank sie liefert).
export const SORTIERUNGEN = [
	{ wert: 'datum', label: 'Datum (früheste zuerst)' },
	{ wert: 'prioritaet', label: 'Priorität (hoch zuerst)' },
	{ wert: 'modul', label: 'Modul (A–Z)' }
];

export function waehleSortierung(param) {
	return SORTIERUNGEN.some((eintrag) => eintrag.wert === param) ? param : 'datum';
}

// So viele Zeichen sind in der Suche erlaubt; mehr wird abgeschnitten (kurze Adresse, kein Missbrauch)
const SUCHE_MAX_ZEICHEN = 100;

// Suchtext aus ?q=… oder dem Formular (Benutzereingabe): nur Text, Ränder weg, «Ü» immer als ein
// Zeichen (macOS liefert manchmal U + Pünktchen), höchstens 100 Zeichen. Die Schreibweise bleibt, damit
// das Suchfeld den Text so zurückzeigt. Array.from zählt Zeichen statt Bytes: kein Emoji wird zerschnitten.
export function normalisiereSuche(text) {
	if (typeof text !== 'string') return '';
	return Array.from(text.normalize('NFC').trim()).slice(0, SUCHE_MAX_ZEICHEN).join('').trim();
}

// Gross-/Kleinschreibung ignorieren und «Ü» vereinheitlichen. Reiner Textvergleich mit includes,
// niemals eine Regex aus der Eingabe (sonst könnte jemand mit «.*(» die Suche stören).
function fuerVergleich(text) {
	return String(text ?? '')
		.normalize('NFC')
		.toLocaleLowerCase('de-CH');
}

// Titel, Notiz und Ort einzeln prüfen, damit nichts über die Grenze der beiden Felder hinweg «gefunden» wird
function passtZurSuche(abgabe, gesuchterText) {
	return (
		fuerVergleich(abgabe.titel).includes(gesuchterText) ||
		fuerVergleich(abgabe.notiz).includes(gesuchterText) ||
		fuerVergleich(abgabe.ort).includes(gesuchterText)
	);
}

export function filtereAbgaben(
	abgaben,
	{ status = 'aktiv', modulId = 'alle', typ = 'alle', suche = '' } = {},
	jetzt = new Date()
) {
	// Einmal vor der Schleife vorbereiten; eine leere Suche lässt alles durch
	const gesucht = fuerVergleich(normalisiereSuche(suche));
	return abgaben.filter((abgabe) => {
		if (modulId !== 'alle' && abgabe.moduleId !== modulId) return false;
		if (typ !== 'alle' && abgabe.typ !== typ) return false;
		if (gesucht !== '' && !passtZurSuche(abgabe, gesucht)) return false;
		if (status === 'aktiv') return abgabe.status !== 'erledigt';
		if (status === 'erledigt') return abgabe.status === 'erledigt';
		if (status === 'ueberfaellig') return istRueckstand(abgabe, jetzt);
		return true;
	});
}

// Sortiert aufbereitete Zeilen (bereiteZeileAuf). Läuft NACH dem Filtern und VOR dem Gruppieren im
// Kanban, damit die Sortierung innerhalb jeder Spalte gilt. Array.sort ist stabil: Gleiche Einträge
// behalten ihre Reihenfolge. Gibt eine Kopie zurück, die Eingabe bleibt unverändert.
const PRIO_RANG = { hoch: 0, mittel: 1, tief: 2 };

export function sortiereAbgaben(zeilen, sort, umgekehrt = false) {
	const kopie = [...zeilen];
	const art = waehleSortierung(sort);
	// -1 dreht die Sortierung um. «Ohne Datum» steht in beiden Richtungen am Schluss.
	const richtung = umgekehrt ? -1 : 1;
	if (art === 'prioritaet') {
		// Unbekannte Priorität (sollte nie vorkommen) ans Ende
		const rang = (zeile) => PRIO_RANG[zeile.prioritaet] ?? 3;
		return kopie.sort((a, b) => richtung * (rang(a) - rang(b)) || vergleicheNachFrist(a, b));
	}
	if (art === 'modul') {
		return kopie.sort(
			(a, b) =>
				richtung * a.modul.kuerzel.localeCompare(b.modul.kuerzel, 'de-CH') ||
				vergleicheNachFrist(a, b)
		);
	}
	return kopie.sort((a, b) => {
		const ohneDatum = a.datum === '' || b.datum === '';
		return (ohneDatum ? 1 : richtung) * vergleicheNachFrist(a, b);
	});
}

// Spaltenköpfe der Liste (10r): pro Spalte die Adresse nach dem Klick und `aria-sort` der aktiven.
// Ein Klick auf die aktive Spalte dreht um, sonst gilt ihr Standard. Bei der Priorität steht im
// Standard «hoch» oben, das ist absteigend.
export function sortierKoepfe(filter) {
	const koepfe = {};
	for (const { wert } of SORTIERUNGEN) {
		const aktiv = (filter.sort ?? 'datum') === wert;
		// Die Priorität beginnt mit «hoch», also absteigend; die anderen beginnen aufsteigend
		const standardAbsteigend = wert === 'prioritaet';
		const absteigend = filter.umgekehrt ? !standardAbsteigend : standardAbsteigend;
		koepfe[wert] = {
			adresse: filterAdresse({ ...filter, sort: wert, umgekehrt: aktiv && !filter.umgekehrt }),
			aria: aktiv ? (absteigend ? 'descending' : 'ascending') : undefined
		};
	}
	return koepfe;
}

// Kopfzeile (Mockup-Befund 4): «12 Einträge» oder «7 von 12 Einträgen»
export function zaehleEintraege(sichtbar, gesamt) {
	if (sichtbar === gesamt) return gesamt === 1 ? '1 Eintrag' : `${gesamt} Einträge`;
	return `${sichtbar} von ${gesamt} ${gesamt === 1 ? 'Eintrag' : 'Einträgen'}`;
}

// Leere Liste unter «Offen» (H2): Passen erledigte Termine zu denselben Filtern, führt ein Link dorthin.
// Nur der Status wechselt auf «Alle», Suche, Modul und Typ bleiben. Sonst null.
export function erledigteTreffer(abgaben, filter) {
	if (filter.ansicht !== 'liste' || filter.status !== 'aktiv') return null;
	if (filtereAbgaben(abgaben, filter).length > 0) return null;
	const anzahl = filtereAbgaben(abgaben, { ...filter, status: 'erledigt' }).length;
	if (anzahl === 0) return null;
	const wort = anzahl === 1 ? 'erledigter' : 'erledigte';
	return {
		text: `${anzahl} ${wort} Treffer – anzeigen`,
		adresse: filterAdresse({ ...filter, status: 'alle' })
	};
}

// Zahl in der Kopfzeile von Liste und Kanban (D60): «y» sind nur die Einträge, die zum gewählten
// Status passen. So erklärt sich «x von y» allein durch Modul, Typ und Suche (Kurztest P6, #80).
export function kopfzeileEintraege(abgaben, filter, jetzt = new Date()) {
	const imStatus = filtereAbgaben(abgaben, { status: filter.status }, jetzt);
	return zaehleEintraege(filtereAbgaben(abgaben, filter, jetzt).length, imStatus.length);
}

// Ansicht der Abgaben (10a, D43; 10i, D50): 'liste' (Standard), 'kanban' oder 'kalender'. `param` kommt
// aus ?ansicht=… und ist Benutzereingabe: nur genau diese Werte gelten, alles andere ergibt die Liste.
export function waehleAnsicht(param) {
	return param === 'kanban' || param === 'kalender' ? param : 'liste';
}

// Liest alle Filter aus der Adresse (url.searchParams in load) ODER aus einem Formular (FormData in
// der Action). Beide haben .get(name), darum reicht eine Funktion – und load und Action prüfen die
// Benutzereingabe mit demselben Code. Im Kanban sind die Spalten der Status, und der Kalender zeigt
// auch Vergangenes: dort gilt immer 'alle'. Der Kalender ordnet nach Datum, ohne Sortier-Auswahl.
export function leseFilter(params, module) {
	const ansicht = waehleAnsicht(params.get('ansicht'));
	const kalender = ansicht === 'kalender';
	return {
		status: ansicht === 'liste' ? waehleStatusFilter(params.get('status')) : 'alle',
		modulId: waehleModulFilter(params.get('modul'), module),
		ansicht,
		// 10b: Suche und Typ gelten in allen Ansichten, die Sortierung in Liste und Kanban
		suche: normalisiereSuche(params.get('q')),
		typ: kalender ? waehleTypFilter(params.get('typ')) : waehleListenTyp(params.get('typ')),
		sort: kalender ? 'datum' : waehleSortierung(params.get('sort')),
		// Umgekehrt sortieren geht nur über die Spaltenköpfe der Liste (10r)
		umgekehrt: ansicht === 'liste' && params.get('richtung') === 'um',
		// '' = aktueller Monat (10i)
		monat: kalender ? waehleMonat(params.get('monat')) : ''
	};
}

// Die Filter als Adress-Parameter. Nur Werte, die vom Standard abweichen, damit die Adresse kurz bleibt.
// Eine Stelle für Namen und Standardwerte: filterAdresse baut daraus die Adresse, der StatusButton
// daraus seine versteckten Felder, leseFilter liest dieselben Namen wieder ein.
export function filterParameter({
	status = 'aktiv',
	modulId = 'alle',
	ansicht = 'liste',
	suche = '',
	typ = 'alle',
	sort = 'datum',
	umgekehrt = false,
	monat = ''
} = {}) {
	const teile = new URLSearchParams();
	// Nur die Liste hat einen Status-Filter (im Kanban sind die Spalten der Status)
	if (ansicht === 'liste' && status !== 'aktiv') teile.set('status', status);
	if (modulId !== 'alle') teile.set('modul', modulId);
	if (typ !== 'alle') teile.set('typ', typ);
	if (suche !== '') teile.set('q', suche);
	if (ansicht !== 'kalender' && sort !== 'datum') teile.set('sort', sort);
	if (ansicht === 'liste' && umgekehrt) teile.set('richtung', 'um');
	if (ansicht !== 'liste') teile.set('ansicht', ansicht);
	if (ansicht === 'kalender' && monat !== '') teile.set('monat', monat);
	return teile;
}

// Weicht ein Filter vom Standard ab? Dann zeigt die Seite «Filter zurücksetzen». Ansicht und Monat
// zählen nicht als Filter. Wieder über filterParameter, damit die Namen nur dort stehen.
export function filterAktiv(filter = {}) {
	const teile = filterParameter(filter);
	teile.delete('ansicht');
	teile.delete('monat');
	return teile.size > 0;
}

// Zahl am Knopf «Filter» auf dem Handy (10m): abweichende Filter hinter dem Knopf. Die Suche zählt
// nicht, sie ist immer sichtbar.
export function anzahlFilter(filter = {}) {
	const teile = filterParameter(filter);
	teile.delete('ansicht');
	teile.delete('monat');
	teile.delete('q');
	// Die Richtung gehört zur Sortierung und zählt nicht einzeln
	teile.delete('richtung');
	return teile.size;
}

// Adresse der Abgaben mit Filtern und Ansicht. Die Werte laufen vorher durch leseFilter.
export function filterAdresse(filter = {}) {
	const text = filterParameter(filter).toString();
	return text ? `/abgaben?${text}` : '/abgaben';
}

// «Bearbeiten» aus Liste und Kanban: Die Filter gehen mit, damit man danach wieder dort ist (H3)
export function bearbeitenAdresse(id, filter) {
	const text = filterParameter(filter).toString();
	return text ? `/abgaben/${id}?${text}` : `/abgaben/${id}`;
}

// «+ Termin» aus den Terminen (H4). «von=termine» unterscheidet den Modul-FILTER in der Adresse vom
// «?modul=» des Modul-Space. Ohne Filter führt der normale Weg schon in die Liste.
export function neuerTerminAdresse(filter) {
	const teile = filterParameter(filter);
	if (teile.size === 0) return '/abgaben/neu';
	teile.set('von', 'termine');
	return `/abgaben/neu?${teile}`;
}

// Zusatz im Toast, wenn man nach «+ Termin» in eine Ansicht zurückkommt, die den neuen Termin nicht
// zeigt (sonst erfasst man ihn leicht ein zweites Mal). Der Kalender-Monat zählt nicht als Filter.
export function ausgeblendetHinweis(abgabe, filter) {
	// Ausserhalb des Kalenders sagt schon der Toast, wo die Präsenzpflicht steht
	if (istNurKalender(abgabe.typ) && filter.ansicht !== 'kalender') return '';
	return filtereAbgaben([abgabe], filter).length > 0 ? '' : ' Der Filter blendet ihn aus.';
}

// Kanban (10a): Zeilen nach Status in drei Spalten verteilen. Die Reihenfolge innerhalb einer Spalte
// ist die der Eingabe; load sortiert vorher mit sortiereAbgaben (10b).
export function gruppiereNachStatus(zeilen) {
	const spalten = Object.fromEntries(STATI.map((eintrag) => [eintrag.wert, []]));
	for (const zeile of zeilen) {
		// Unbekannter Status (sollte nie vorkommen): keine Spalte, kein Absturz
		spalten[zeile.status]?.push(zeile);
	}
	return spalten;
}

// So viele erledigte Karten sind im Kanban direkt sichtbar, der Rest ist aufklappbar (Mockup M05)
export const ERLEDIGT_SICHTBAR = 5;

export function teileSpalte(zeilen, anzahl) {
	return { sichtbar: zeilen.slice(0, anzahl), weitere: zeilen.slice(anzahl) };
}

// Wohin nach dem Statuswechsel oder Speichern? `zurueck` kommt aus einem versteckten Formularfeld und ist
// Benutzereingabe: Angenommen wird nur der Modul-Space eines EIGENEN Moduls (/module/<id>), sonst die
// (geprüfte) Liste. So kann niemand über das Formular auf eine fremde Adresse umleiten (AP 8).
export function ruecksprungZiel(zurueck, filter, module) {
	const treffer = /^\/module\/([0-9a-f]{24})$/.exec(typeof zurueck === 'string' ? zurueck : '');
	if (treffer && module.some((modul) => modul._id === treffer[1])) return zurueck;
	return filterAdresse(filter);
}

// Anzeigetext zu einem gespeicherten Wert, z. B. labelFuer(TYPEN, 'pruefung') → 'Prüfung'
export function labelFuer(liste, wert) {
	return liste.find((eintrag) => eintrag.wert === wert)?.label ?? wert;
}

// Fehlertext (roter Toast), wenn eine Abgabe beim Speichern oder Löschen nicht mehr existiert
export const ABGABE_NICHT_GEFUNDEN = 'Termin nicht gefunden – vielleicht wurde er schon gelöscht.';

// Text des Toasts nach jedem Statuswechsel (D57). Verschwindet die Zeile wegen des Filters aus der
// Liste, sagt ein Zusatz, wo sie jetzt ist.
export function statusMeldung(titel, neuerStatus, filter) {
	// Nur Status und Modul an den Filter geben: Das Fake-Objekt hat weder Titel noch Typ, mit aktiver
	// Suche oder Typ-Filter würde es sonst «herausfallen» und einen falschen Toast auslösen. Ein
	// Statuswechsel ändert Suche und Typ nicht, nur der Status-Filter kann die Zeile ausblenden.
	// «Überfällig» hängt am Datum, das hier fehlt: Aus dieser Liste verschwindet eine Zeile durch den
	// Statuswechsel nur mit «Erledigt», also gilt dafür dieselbe Prüfung wie bei «Offen»
	const status = filter.status === 'ueberfaellig' ? 'aktiv' : filter.status;
	const filterNurStatus = { status, modulId: filter.modulId };
	const bleibtSichtbar =
		filtereAbgaben([{ status: neuerStatus, moduleId: filter.modulId }], filterNurStatus).length > 0;
	const meldung = `«${titel}» ist jetzt «${labelFuer(STATI, neuerStatus)}»`;
	return bleibtSichtbar ? `${meldung}.` : `${meldung} – zu sehen unter Status «Alle».`;
}

// Toast nach dem Speichern. Fehlt das Datum oder liegt es in der Vergangenheit, sagt er es (H5, H6):
// sonst fällt ein vergessenes Datum oder das alte Jahr nicht auf. `vorherDatum` ist das bisher
// gespeicherte Datum (undefined bei neuen Terminen): Ein unverändertes altes Datum wird nicht gemeldet.
// Ohne Feld `datum` (Angaben im Modul-Space) bleibt es bei der kurzen Bestätigung.
export function abgabeGespeichert({ titel, datum, status, typ }, vorherDatum, jetzt = new Date()) {
	const wo = istNurKalender(typ) ? ' Er steht im Kalender.' : '';
	if (datum === '') return `Termin «${titel}» gespeichert, noch ohne Datum.${wo}`;
	const gespeichert = `Termin «${titel}» gespeichert.${wo}`;
	const neuVergangen =
		datum !== undefined &&
		datum !== vorherDatum &&
		status !== 'erledigt' &&
		fristDatum(datum) < heuteZuerich(jetzt);
	return neuVergangen ? `${gespeichert} Das Datum liegt in der Vergangenheit.` : gespeichert;
}

export function abgabeGeloescht(titel) {
	return `Termin «${titel}» gelöscht.`;
}

// '5.00' → '5.0', '5.50' → '5.5', '5.25' bleibt
function formatiereNote(note) {
	const zweiStellen = Number(note).toFixed(2);
	return zweiStellen.endsWith('0') ? zweiStellen.slice(0, -1) : zweiStellen;
}

// Kurzer Text zur Bewertung für die Zeile im Modul-Space (D53): «60 % · 5.5», «Bestanden» oder ''
export function bewertungText(abgabe) {
	if (!istBewertbar(abgabe.typ)) return '';
	const art = bewertungVon(abgabe);
	if (art === 'passfail') {
		// Bei Übungen steht nie ein Ergebnis da, auch kein früher gespeichertes: Man könnte es nicht ändern
		if (!hatErgebnis(abgabe.typ)) return 'Pass/Fail';
		if (abgabe.bestanden === 'ja') return 'Bestanden';
		if (abgabe.bestanden === 'nein') return 'Nicht bestanden';
		return 'Pass/Fail';
	}
	if (art !== 'note') return '';

	const teile = [];
	// 0 % ist eine Angabe, darum der Vergleich mit '' statt einer Wahrheitsprüfung
	if ((abgabe.gewichtung ?? '') !== '') teile.push(`${abgabe.gewichtung} %`);
	if ((abgabe.note ?? '') !== '') teile.push(formatiereNote(abgabe.note));
	return teile.join(' · ');
}

// Ab so vielen Übungen werden sie zu einer aufklappbaren Gruppe (10l), im Modul-Space und beim Import
export const UEBUNGEN_GRUPPE_AB = 3;

// Trennt die Übungen für die Gruppe vom Rest. Sind es zu wenige, bleibt alles in `rest`.
export function teileUebungen(liste) {
	const uebungen = liste.filter((eintrag) => eintrag.typ === 'uebung');
	if (uebungen.length < UEBUNGEN_GRUPPE_AB) return { uebungen: [], rest: liste };
	return { uebungen, rest: liste.filter((eintrag) => eintrag.typ !== 'uebung') };
}

// Kopf der Gruppe im Modul-Space: «Übungen · 8 von 12 erledigt · nächste 22.12. · 1 überfällig».
// zeilen: aufbereitete Übungen (bereiteZeileAuf)
export function uebungenText(zeilen) {
	const erledigt = zeilen.filter((zeile) => zeile.status === 'erledigt').length;
	const teile = ['Übungen', `${erledigt} von ${zeilen.length} erledigt`];
	const [naechste] = zeilen
		.filter((zeile) => zeile.zustand === 'offen' || zeile.zustand === 'heute')
		.sort(vergleicheNachFrist);
	if (naechste) teile.push(`nächste ${formatiereTagMonat(naechste.datum)}`);
	const ueberfaellig = zeilen.filter((zeile) => zeile.zustand === 'ueberfaellig').length;
	if (ueberfaellig > 0) teile.push(`${ueberfaellig} überfällig`);
	return teile.join(' · ');
}

// Eine Zeile für die Liste: nur die Felder, die die Seite braucht (keine userId an den Browser),
// dazu Labels, kurzes Datum, Zustand und das Modul (Kürzel, Farbe).
// modulNachId: Map von Modul-ID zu Modul. Fehlt das Modul (sollte nach D30 nie passieren), steht «?».
export function bereiteZeileAuf(abgabe, modulNachId, jetzt = new Date()) {
	const modul = modulNachId.get(abgabe.moduleId);
	const status = gueltigerStatus(abgabe.typ, abgabe.status);
	return {
		_id: abgabe._id,
		titel: abgabe.titel,
		notiz: abgabe.notiz ?? '',
		// Ältere Einträge haben Ort und Gewichtung noch nicht
		ort: abgabe.ort ?? '',
		gewichtung: abgabe.gewichtung ?? '',
		bewertungText: bewertungText(abgabe),
		typ: abgabe.typ,
		datum: abgabe.datum,
		zeit: abgabe.zeit,
		datumKurz: formatiereDatumKurz(abgabe.datum),
		// Alte Termine haben das Feld nicht
		ganzeWoche: abgabe.ganzeWoche === true,
		typLabel: labelFuer(TYPEN, abgabe.typ),
		prioritaet: abgabe.prioritaet,
		prioLabel: labelFuer(PRIORITAETEN, abgabe.prioritaet),
		status,
		statusLabel: labelFuer(STATI, status),
		// Die Werte der Status-Auswahl
		stati: statiFuer(abgabe.typ),
		zustand: deadlineZustand(abgabe, jetzt),
		// Rot und mit Etikett: überfällig oder verpasst
		rueckstand: istRueckstand(abgabe, jetzt),
		modul: modul
			? { _id: modul._id, kuerzel: modul.kuerzel, farbe: modul.farbe, name: modul.name }
			: { _id: abgabe.moduleId, kuerzel: '?', farbe: '', name: 'Unbekanntes Modul' }
	};
}

// Auswahl «Modul» im Formular: «PT – Prototyping (HS26)», Reihenfolge wie db.getModules (neuestes Semester zuerst)
export function modulOptionen(module) {
	return module.map((modul) => ({
		wert: modul._id,
		label: `${modul.kuerzel} – ${modul.name} (${modul.semester})`
	}));
}
