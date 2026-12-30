// Reine Funktionen zur Lernzeit (US-33 bis US-35, D64), getestet in lernzeit.test.js.

import { heuteZuerich, formatiereTagMonat, formatiereDatumKurz } from '#lib/datum.js';

const WOCHENTAGE_KURZ = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

// 0 → '0 h', 50 → '0 h 50 min', 60 → '1 h 00 min' (Mockup M11)
export function dauerText(minuten) {
	if (minuten === 0) return '0 h';
	const rest = String(minuten % 60).padStart(2, '0');
	return `${Math.floor(minuten / 60)} h ${rest} min`;
}

// 'Do 19.11.', in einem anderen Jahr mit Jahreszahl ('Mi 31.12.25')
export function datumMitTag(datum, jetzt = new Date()) {
	const tag = WOCHENTAGE_KURZ[new Date(`${datum}T00:00:00Z`).getUTCDay()];
	const diesesJahr = datum.slice(0, 4) === heuteZuerich(jetzt).slice(0, 4);
	return `${tag} ${diesesJahr ? formatiereTagMonat(datum) : formatiereDatumKurz(datum)}`;
}

// Neuste zuerst: nach Datum, am selben Tag die zuletzt erfasste. Die Eingabe bleibt unverändert.
export function neusteZuerst(sessions) {
	return [...sessions].sort((a, b) => b.datum.localeCompare(a.datum) || b.createdAt - a.createdAt);
}

// Wählbar sind die Module des laufenden Semesters. `gespeichertId` hält beim Bearbeiten das Modul
// einer älteren Session wählbar.
export function waehlbareModule(module, semester, gespeichertId = null) {
	return module.filter((modul) => modul.semester === semester || modul._id === gespeichertId);
}

export const ARTEN = { manuell: 'Manuell', timer: 'Timer' };

export const SESSION_NICHT_GEFUNDEN =
	'Session nicht gefunden – vielleicht wurde sie schon gelöscht.';
