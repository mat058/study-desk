// Datums-Funktionen ohne Datenbank (reine Funktionen, getestet in datum.test.js).
// Alles wird in der Zeitzone Europe/Zurich gerechnet, nicht in der Zeit des Servers:
// Netlify läuft in UTC, ohne diese Umrechnung wäre «überfällig» am Abend falsch (D30).
//
// Formate: datum = 'YYYY-MM-DD' (genaues Datum), 'YYYY-MM' (nur der Monat bekannt) oder ''
// (ohne Datum); zeit = 'HH:MM' oder '' (D49). Datum und Zeit lassen sich als Text vergleichen
// ('2026-12-13' < '2026-12-14'), weil die grösste Einheit vorne steht.

import { STANDARD_ZEIT } from '#lib/konstanten.js';

const ZEITZONE = 'Europe/Zurich';
const MS_PRO_TAG = 24 * 60 * 60 * 1000;

export const MONATE = [
	'Januar',
	'Februar',
	'März',
	'April',
	'Mai',
	'Juni',
	'Juli',
	'August',
	'September',
	'Oktober',
	'November',
	'Dezember'
];

// Welche Uhrzeit steht im Formular? Die automatisch eingesetzte Standardzeit zeigen wir leer (D51),
// sonst sähe es aus, als hätte der User 23:59 gewählt. Bei Prüfungen ist sie nie automatisch.
export function zeitFuersFeld(typ, zeit) {
	if (typ !== 'pruefung' && zeit === STANDARD_ZEIT) return '';
	return zeit ?? '';
}

// Ist der Text ein Monat im Format 'YYYY-MM'?
export function istEchterMonat(text) {
	return typeof text === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(text);
}

// Monat der Kalender-Ansicht aus ?monat=… (Benutzereingabe): nur echte Monate 2000–2099, sonst ''
export function waehleMonat(text) {
	return istEchterMonat(text) && text.startsWith('20') ? text : '';
}

// ('2026-12', 1) → '2027-01'
export function verschiebeMonat(monat, schritt) {
	const [jahr, zahl] = monat.split('-').map(Number);
	return new Date(Date.UTC(jahr, zahl - 1 + schritt, 1)).toISOString().slice(0, 7);
}

// Die eine Stelle, die über die Art eines Termins entscheidet: 'datum' | 'monat' | 'offen'
export function terminArt(datum) {
	if (!datum) return 'offen';
	return istEchterMonat(datum) ? 'monat' : 'datum';
}

// Der Tag, an dem die Frist abläuft: bei «Nur Monat» der letzte Tag des Monats.
// Tag 0 des Folgemonats ist in Date der letzte Tag dieses Monats (Schaltjahre inklusive).
export function fristDatum(datum) {
	if (terminArt(datum) !== 'monat') return datum;
	const [jahr, monat] = datum.split('-').map(Number);
	return `${datum}-${new Date(Date.UTC(jahr, monat, 0)).getUTCDate()}`;
}

// Die Locale 'en-CA' (Kanada) ist Absicht: Sie schreibt Datum und Zeit mit festen
// Ziffern (2-stellig, 24-Stunden-Zeit). Verwendet werden aber nur die Einzelteile
// aus formatToParts(), nicht der fertige Text.
const zuerichFormat = new Intl.DateTimeFormat('en-CA', {
	timeZone: ZEITZONE,
	year: 'numeric',
	month: '2-digit',
	day: '2-digit',
	hour: '2-digit',
	minute: '2-digit',
	hourCycle: 'h23' // 00–23 (ohne «24:00»)
});

// Zerlegt einen Zeitpunkt in Jahr, Monat, Tag, Stunde, Minute (als Text) in Zürcher Zeit.
// formatToParts() liefert eine Liste wie [{ type: 'year', value: '2026' }, { type: 'month', ... }, ...];
// daraus wird ein Objekt { year: '2026', month: '12', ... }.
function zuerichTeile(jetzt) {
	const teile = {};
	for (const teil of zuerichFormat.formatToParts(jetzt)) {
		teile[teil.type] = teil.value;
	}
	return teile;
}

// Heutiges Datum in Zürich als 'YYYY-MM-DD'
export function heuteZuerich(jetzt = new Date()) {
	const t = zuerichTeile(jetzt);
	return `${t.year}-${t.month}-${t.day}`;
}

// Aktuelles Datum und Uhrzeit in Zürich: { datum: 'YYYY-MM-DD', zeit: 'HH:MM' }
export function jetztZuerich(jetzt = new Date()) {
	const t = zuerichTeile(jetzt);
	return { datum: `${t.year}-${t.month}-${t.day}`, zeit: `${t.hour}:${t.minute}` };
}

// Zeitpunkt eines Zürcher Datums mit Uhrzeit als Date (UTC), für das Kalender-Abo. Zürich ist der
// UTC je nach Sommerzeit 1 oder 2 Stunden voraus: Den Abstand erst schätzen und am Ergebnis nochmals
// prüfen, weil die Schätzung an der Umstellung danebenliegen kann.
export function zuerichNachUtc(datum, zeit) {
	// Beispiel 28.03.2027, 01:30: Die erste Schätzung nimmt 2 Stunden (dann gilt schon Sommerzeit),
	// am geschätzten Zeitpunkt gilt aber noch 1 Stunde. Richtig ist 00:30 UTC.
	// So, als wäre die Angabe schon UTC
	const ziel = Date.parse(`${datum}T${zeit}:00Z`);
	const abstand = (zeitpunkt) => {
		const t = zuerichTeile(new Date(zeitpunkt));
		return Date.parse(`${t.year}-${t.month}-${t.day}T${t.hour}:${t.minute}:00Z`) - zeitpunkt;
	};
	const geschaetzt = ziel - abstand(ziel);
	return new Date(ziel - abstand(geschaetzt));
}

// Ist die Frist vorbei? Ein Termin vom 13.12. um 23:59 ist am 13.12. um 22:00 noch
// nicht überfällig, ab 14.12. um 00:00 schon. Ohne Uhrzeit gilt er bis Tagesende, «Nur Monat»
// bis Monatsende, «Ohne Datum» ist nie überfällig. `jetzt` gibt es nur für die Tests.
export function istUeberfaellig(datum, zeit, jetzt = new Date()) {
	if (terminArt(datum) === 'offen') return false;
	const heute = jetztZuerich(jetzt);
	return `${fristDatum(datum)} ${zeit || STANDARD_ZEIT}` < `${heute.datum} ${heute.zeit}`;
}

// Sortierschlüssel eines Termins: Frist, am selben Tag zuerst mit Uhrzeit, dann ohne
// Uhrzeit (gilt bis Tagesende), dann «Nur Monat». Fest formatiert, darum reicht Textvergleich.
function sortierSchluessel({ datum, zeit }) {
	const nurMonat = terminArt(datum) === 'monat' ? 1 : 0;
	return `${fristDatum(datum)} ${nurMonat} ${zeit || '24:00'}`;
}

// Sortierung nach Frist, früheste zuerst. Ohne Termin ('') steht ans Ende,
// sonst käme ein leerer Text beim Vergleich vor jedem Datum.
export function vergleicheNachFrist(a, b) {
	if (a.datum === '' && b.datum === '') return 0;
	if (a.datum === '') return 1;
	if (b.datum === '') return -1;
	const fristA = sortierSchluessel(a);
	const fristB = sortierSchluessel(b);
	if (fristA === fristB) return 0;
	return fristA < fristB ? -1 : 1;
}

// Anzahl Kalendertage von heute (Zürich) bis zur Frist: 0 = heute, 1 = morgen, -1 = gestern.
// Erwartet ein gültiges Datum oder einen Monat; sonst kommt NaN zurück.
export function tageBis(datum, jetzt = new Date()) {
	return Math.round((tageszahl(fristDatum(datum)) - tageszahl(heuteZuerich(jetzt))) / MS_PRO_TAG);
}

// '2027-01' → 'Januar 2027'
function formatiereMonat(datum) {
	const [jahr, monat] = datum.split('-');
	return `${MONATE[Number(monat) - 1]} ${jahr}`;
}

// '2026-12-13' → '13.12.2026', '2027-01' → 'Januar 2027'; bei ungültigem Format ein leerer Text
export function formatiereDatum(datum) {
	if (istEchterMonat(datum)) return formatiereMonat(datum);
	if (!/^\d{4}-\d{2}-\d{2}$/.test(datum)) return '';
	const [jahr, monat, tag] = datum.split('-');
	return `${tag}.${monat}.${jahr}`;
}

// Datumzeile fürs Dashboard: «Dienstag, 1. Dezember» in Zürcher Zeit, deutsch (Intl, ohne Bibliothek)
const tagLangFormat = new Intl.DateTimeFormat('de-CH', {
	timeZone: ZEITZONE,
	weekday: 'long',
	day: 'numeric',
	month: 'long'
});

export function formatiereTagLang(jetzt = new Date()) {
	return tagLangFormat.format(jetzt);
}

// '2026-11-18' → '18.11.26' (kurz für Tabellen, wie im Mockup M04); bei ungültigem Format ''
export function formatiereDatumKurz(datum) {
	if (istEchterMonat(datum)) return formatiereMonat(datum);
	if (!/^\d{4}-\d{2}-\d{2}$/.test(datum)) return '';
	const [jahr, monat, tag] = datum.split('-');
	return `${tag}.${monat}.${jahr.slice(2)}`;
}

// '2026-11-22' → '22.11.' (Tag und Monat, z. B. «nächste 22.11.» auf der Modulkarte)
export function formatiereTagMonat(datum) {
	if (istEchterMonat(datum)) return formatiereMonat(datum);
	return formatiereDatumKurz(datum).slice(0, 6);
}

// Datum plus n Tage (n darf negativ sein): ('2026-12-31', 1) → '2027-01-01'.
// Gerechnet wird mit Kalendertagen in UTC, Sommerzeit spielt so keine Rolle.
export function datumPlusTage(datum, tage) {
	return new Date(tageszahl(datum) + tage * MS_PRO_TAG).toISOString().slice(0, 10);
}

// Die Wochentage für die gemeinsame Frist der Übungen (10l); die Woche beginnt am Montag
export const WOCHENTAGE = [
	{ wert: 1, label: 'Montag' },
	{ wert: 2, label: 'Dienstag' },
	{ wert: 3, label: 'Mittwoch' },
	{ wert: 4, label: 'Donnerstag' },
	{ wert: 5, label: 'Freitag' },
	{ wert: 6, label: 'Samstag' },
	{ wert: 7, label: 'Sonntag' }
];

// Der gewünschte Wochentag (1 = Montag … 7 = Sonntag) in der Woche von `datum`, wahlweise einige
// Wochen später: ('2026-09-20', 2, 1) → '2026-09-22', der Dienstag nach dem Sonntag.
export function fristAusWoche(datum, wochentag, wochenSpaeter) {
	// getUTCDay zählt ab Sonntag (0); verschoben, damit der Montag 0 ist
	const seitMontag = (new Date(tageszahl(datum)).getUTCDay() + 6) % 7;
	return datumPlusTage(datum, wochentag - 1 - seitMontag + 7 * wochenSpaeter);
}

// Die Arbeitswoche (Montag bis Freitag) eines Datums, für die Präsenzpflicht einer ganzen Woche (D67)
export function arbeitswoche(datum) {
	return [1, 2, 3, 4, 5].map((wochentag) => fristAusWoche(datum, wochentag, 0));
}

// '2026-11-06' → '02.–06.11.2026'. Monat und Jahr stehen nur vorne, wenn sie vom Freitag abweichen.
export function formatiereWoche(datum) {
	const tage = arbeitswoche(datum);
	const montag = formatiereDatum(tage[0]);
	const freitag = formatiereDatum(tage[4]);
	let von = montag;
	if (montag.slice(6) === freitag.slice(6)) von = montag.slice(0, 6);
	if (montag.slice(3) === freitag.slice(3)) von = montag.slice(0, 3);
	return `${von}–${freitag}`;
}

// Ist der Text ein echtes Kalenderdatum? ('2026-02-30' gibt es nicht.) Nur 2000–2099 wie beim
// Kalender-Monat: Ein Tippfehler wie das Jahr 0999 oder 9999 liesse das Kalender-Abo abstürzen.
export function istEchtesDatum(datum) {
	if (typeof datum !== 'string' || !/^20\d{2}-\d{2}-\d{2}$/.test(datum)) return false;
	const [jahr, monat, tag] = datum.split('-').map(Number);
	const pruef = new Date(Date.UTC(jahr, monat - 1, tag));
	// Date rechnet 30. Februar stillschweigend zum 2. März um; stimmen die Teile
	// danach nicht mehr, war das Datum ungültig.
	return (
		pruef.getUTCFullYear() === jahr &&
		pruef.getUTCMonth() === monat - 1 &&
		pruef.getUTCDate() === tag
	);
}

// Mitternacht (UTC) des Datums in Millisekunden – nur zum Rechnen mit ganzen Tagen
function tageszahl(datum) {
	const [jahr, monat, tag] = datum.split('-').map(Number);
	return Date.UTC(jahr, monat - 1, tag);
}
