// Datums-Funktionen ohne Datenbank (reine Funktionen, getestet in datum.test.js).
// Alles wird in der Zeitzone Europe/Zurich gerechnet, nicht in der Zeit des Servers:
// Netlify läuft in UTC, ohne diese Umrechnung wäre «überfällig» am Abend falsch (D30).
//
// Formate: datum = 'YYYY-MM-DD', zeit = 'HH:MM'. Beide lassen sich als Text
// vergleichen ('2026-12-13' < '2026-12-14'), weil die grösste Einheit vorne steht.

import { STANDARD_ZEIT } from '#lib/konstanten.js';

const ZEITZONE = 'Europe/Zurich';
const MS_PRO_TAG = 24 * 60 * 60 * 1000;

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

// Ist die Frist vorbei? Eine Abgabe vom 13.12. um 23:59 ist am 13.12. um 22:00 noch
// nicht überfällig, ab 14.12. um 00:00 schon. `jetzt` gibt es nur für die Tests.
export function istUeberfaellig(datum, zeit = STANDARD_ZEIT, jetzt = new Date()) {
	const heute = jetztZuerich(jetzt);
	return `${datum} ${zeit}` < `${heute.datum} ${heute.zeit}`;
}

// Sortierung nach Frist (Datum und Uhrzeit), früheste zuerst. Ohne Termin ('') steht ans Ende,
// sonst käme ein leerer Text beim Vergleich vor jedem Datum.
export function vergleicheNachFrist(a, b) {
	if (a.datum === '' && b.datum === '') return 0;
	if (a.datum === '') return 1;
	if (b.datum === '') return -1;
	// «2026-12-10 23:59»: fest formatiert, darum reicht der Textvergleich
	const fristA = `${a.datum} ${a.zeit ?? ''}`;
	const fristB = `${b.datum} ${b.zeit ?? ''}`;
	if (fristA === fristB) return 0;
	return fristA < fristB ? -1 : 1;
}

// Anzahl Kalendertage von heute (Zürich) bis zum Datum: 0 = heute, 1 = morgen, -1 = gestern.
// Erwartet ein gültiges Datum 'YYYY-MM-DD' (z. B. aus validierung.js); sonst kommt NaN zurück.
export function tageBis(datum, jetzt = new Date()) {
	return Math.round((tageszahl(datum) - tageszahl(heuteZuerich(jetzt))) / MS_PRO_TAG);
}

// '2026-12-13' → '13.12.2026'; bei ungültigem Format ein leerer Text
export function formatiereDatum(datum) {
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
	if (!/^\d{4}-\d{2}-\d{2}$/.test(datum)) return '';
	const [jahr, monat, tag] = datum.split('-');
	return `${tag}.${monat}.${jahr.slice(2)}`;
}

// '2026-11-22' → '22.11.' (Tag und Monat, z. B. «nächste 22.11.» auf der Modulkarte)
export function formatiereTagMonat(datum) {
	return formatiereDatumKurz(datum).slice(0, 6);
}

// Datum plus n Tage (n darf negativ sein): ('2026-12-31', 1) → '2027-01-01'.
// Gerechnet wird mit Kalendertagen in UTC, Sommerzeit spielt so keine Rolle.
export function datumPlusTage(datum, tage) {
	return new Date(tageszahl(datum) + tage * MS_PRO_TAG).toISOString().slice(0, 10);
}

// Ist der Text ein echtes Kalenderdatum? ('2026-02-30' gibt es nicht)
export function istEchtesDatum(datum) {
	if (typeof datum !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(datum)) return false;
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
