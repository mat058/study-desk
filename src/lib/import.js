// Logik für den PDF-Import (10f, D47): reine Funktionen ohne Datenbank und ohne KI,
// getestet in import.test.js.
//
// Ablauf: pruefePdf (Datei) → KI liest (server/ki-import.js) → bereinigeVorschlaege → ergaenzeGruende
// → Vorschau im Browser → leseZeilen (Formular) → pruefeZeilen → speichern (server/db.js).
//
// Eine Zeile der Vorschau: { uebernehmen, titel, typ, datum, zeit, unsicher, hinweis, fundstelle }
// Dazu kommen für die Anzeige `gruende` (Texte) und nach einer fehlerhaften Prüfung `fehler`.

import { WERTE, STANDARD_TYP, STANDARD_ZEIT } from '#lib/konstanten.js';
import { istEchtesDatum } from '#lib/datum.js';
import { pruefeAbgabe } from '#lib/validierung.js';

// 7 Module × 2 PDFs = 14, plus 6 für Wiederholungen (Vorgabe Matteo)
export const LIMIT_KONTO = 20;
// Über alle Konten zusammen, weil sich jeder registrieren kann
export const LIMIT_MONAT = 300;
// Netlify nimmt rund 4,5 MB an
export const MAX_PDF_BYTES = 4 * 1024 * 1024;
export const MAX_ZEILEN = 60;

const MAX_TITEL = 120; // wie pruefeAbgabe
const MAX_HINWEIS = 200;

// Meldung pro Grund (US-20). Die Seite zeigt dazu immer den Link «Abgabe von Hand erfassen».
export const IMPORT_MELDUNGEN = {
	'keine-datei': 'Bitte ein PDF auswählen.',
	'mehrere-dateien': 'Bitte nur ein PDF auf einmal hochladen.',
	'kein-pdf': 'Diese Datei ist kein PDF.',
	'zu-gross': 'Das PDF ist zu gross. Erlaubt sind höchstens 4 MB.',
	'nicht-lesbar':
		'Dieses PDF konnte nicht gelesen werden. Vielleicht ist es beschädigt oder mit einem Passwort geschützt.',
	'zu-lang': 'Das PDF ist zu lang. Ein Semesterprogramm hat normalerweise nur wenige Seiten.',
	'kein-semesterprogramm': 'In diesem PDF wurde kein Semesterprogramm erkannt.',
	'keine-termine': 'In diesem Semesterprogramm wurden keine Abgaben oder Prüfungen gefunden.',
	'limit-konto': `Du hast alle ${LIMIT_KONTO} Importe dieses Semesters gebraucht.`,
	'limit-monat':
		'Diesen Monat sind keine Importe mehr möglich. Ab dem nächsten Monat geht es wieder.',
	'nicht-verfuegbar': 'Der Import ist gerade nicht verfügbar. Bitte versuche es später nochmals.'
};

// Prüft die hochgeladenen Dateien. Gibt { grund } bei einer Ablehnung zurück, sonst { datei }:
// Weiterverwendet wird nur diese Datei, damit nie eine ungeprüfte an die KI geht.
// Name und MIME-Typ kommen vom Browser und lassen sich fälschen, darum zählt auch der Anfang
// des Inhalts: Jedes PDF beginnt mit «%PDF-».
export async function pruefePdf(dateien) {
	// Ein leeres Dateifeld schickt eine Datei ohne Namen und Inhalt; Texte statt Dateien zählen nicht
	const echte = dateien.filter((datei) => datei instanceof File && datei.name !== '');
	if (echte.length === 0) return { grund: 'keine-datei' };
	if (echte.length > 1) return { grund: 'mehrere-dateien' };

	const [datei] = echte;
	if (datei.size > MAX_PDF_BYTES) return { grund: 'zu-gross' };
	if (!datei.name.toLowerCase().endsWith('.pdf') || datei.type !== 'application/pdf') {
		return { grund: 'kein-pdf' };
	}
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
	return eintraege
		.map(bereinigeEintrag)
		.filter((zeile) => zeile.titel !== '')
		.slice(0, MAX_ZEILEN);
}

function bereinigeEintrag(eintrag) {
	// Laut API-Doku kann ein Wert aus der Auswahlliste gross geschrieben zurückkommen («Abgabe»)
	const typRoh = kuerze(eintrag?.typ, 20).toLowerCase();
	const datumRoh = kuerze(eintrag?.datum, 20);
	const zeitRoh = kuerze(eintrag?.zeit, 20);

	const typOk = WERTE.typ.includes(typRoh);
	const datumOk = datumRoh === '' || istEchtesDatum(datumRoh);
	const zeitOk = zeitRoh === '' || /^([01]\d|2[0-3]):[0-5]\d$/.test(zeitRoh);

	const typ = typOk ? typRoh : STANDARD_TYP;
	let zeit = zeitOk ? zeitRoh : '';
	// 23:59 schon in der Vorschau zeigen, statt es erst beim Speichern still einzusetzen.
	// Bei Prüfungen bleibt das Feld leer: Dort ist die Uhrzeit Pflicht (D46).
	if (zeit === '' && typ !== 'pruefung') zeit = STANDARD_ZEIT;

	return {
		titel: kuerze(eintrag?.titel, MAX_TITEL),
		typ,
		datum: datumOk ? datumRoh : '',
		zeit,
		unsicher: eintrag?.unsicher !== false || !typOk || !datumOk || !zeitOk,
		hinweis: kuerze(eintrag?.hinweis, MAX_HINWEIS),
		fundstelle: kuerze(eintrag?.fundstelle, MAX_HINWEIS)
	};
}

// Schreibt zu jeder Zeile, warum man sie genauer ansehen soll (leer = nichts auffällig).
// `vorhandene` sind die Abgaben, die im Modul schon gespeichert sind; `heute` ist 'YYYY-MM-DD'.
export function ergaenzeGruende(zeilen, vorhandene, heute) {
	const gespeichert = new Set(vorhandene.map(duplikatSchluessel));
	const inListe = new Set();
	return zeilen.map((zeile) => {
		const gruende = [];
		const schluessel = duplikatSchluessel(zeile);
		const duplikat = gespeichert.has(schluessel);
		if (duplikat) gruende.push('Schon im Modul vorhanden');
		else if (inListe.has(schluessel)) gruende.push('Doppelt in dieser Liste');
		inListe.add(schluessel);
		if (zeile.datum === '') gruende.push('Datum fehlt');
		else if (zeile.datum < heute) gruende.push('Datum liegt in der Vergangenheit');
		if (zeile.typ === 'pruefung' && zeile.zeit === '') gruende.push('Uhrzeit fehlt');
		if (zeile.unsicher) gruende.push('Unsicher erkannt');
		return { ...zeile, duplikat, gruende };
	});
}

// Wählt angekreuzte Zeilen ab, die seit der Vorschau gespeichert wurden (z. B. mit «Zurück» und nochmals
// «Übernehmen»). War das Duplikat schon in der Vorschau markiert, hat es der User bewusst angekreuzt.
export function waehleNeueDuplikateAb(zeilen, vorhandene) {
	const gespeichert = new Set(vorhandene.map(duplikatSchluessel));
	return zeilen.map((zeile) => {
		const neu = zeile.uebernehmen && !zeile.duplikat && gespeichert.has(duplikatSchluessel(zeile));
		return neu ? { ...zeile, uebernehmen: false } : zeile;
	});
}

// Gleiches Datum und gleicher Titel (ohne Gross-/Kleinschreibung) gelten als dieselbe Abgabe
function duplikatSchluessel({ datum, titel }) {
	return `${datum} ${titel.normalize('NFC').trim().toLocaleLowerCase('de-CH')}`;
}

// Angekreuzt ist am Anfang nur, was keinen Grund zum Nachschauen hat
export function waehleVor(zeilen) {
	return zeilen.map((zeile) => ({ ...zeile, uebernehmen: zeile.gruende.length === 0 }));
}

// Liest die Zeilen aus dem Formular der Vorschau. Die Felder heissen titel-0, typ-0, …, titel-1, …
export function leseZeilen(formular) {
	const anzahl = Math.min(Number.parseInt(formular.get('anzahl'), 10) || 0, MAX_ZEILEN);
	const zeilen = [];
	for (let i = 0; i < anzahl; i++) {
		zeilen.push({
			uebernehmen: formular.get(`uebernehmen-${i}`) === 'on',
			// Länger als erlaubt, damit pruefeAbgabe «Maximal 120 Zeichen» melden kann
			titel: kuerze(formular.get(`titel-${i}`), 500),
			typ: kuerze(formular.get(`typ-${i}`), 20),
			datum: kuerze(formular.get(`datum-${i}`), 20),
			zeit: kuerze(formular.get(`zeit-${i}`), 20),
			unsicher: formular.get(`unsicher-${i}`) === 'true',
			duplikat: formular.get(`duplikat-${i}`) === 'true',
			hinweis: kuerze(formular.get(`hinweis-${i}`), MAX_HINWEIS),
			fundstelle: kuerze(formular.get(`fundstelle-${i}`), MAX_HINWEIS)
		});
	}
	return zeilen;
}

// Prüft alle angekreuzten Zeilen mit denselben Regeln wie das Abgabe-Formular.
//   abgaben – die geprüften Werte zum Speichern
//   zeilen  – alle Zeilen, fehlerhafte mit `fehler` (für die erneute Anzeige)
//   ok      – true, wenn keine angekreuzte Zeile einen Fehler hat
export function pruefeZeilen(zeilen, moduleId) {
	const abgaben = [];
	const geprueft = zeilen.map((zeile) => {
		if (!zeile.uebernehmen) return { ...zeile, fehler: {} };
		const { titel, typ, datum, zeit } = zeile;
		const { ok, fehler, werte } = pruefeAbgabe({ moduleId, titel, typ, datum, zeit });
		if (ok) abgaben.push(werte);
		return { ...zeile, fehler };
	});
	const ok = geprueft.every((zeile) => Object.keys(zeile.fehler).length === 0);
	return { ok, abgaben, zeilen: geprueft };
}

export function importMeldung(anzahl) {
	return anzahl === 1 ? '1 Eintrag importiert' : `${anzahl} Einträge importiert`;
}
