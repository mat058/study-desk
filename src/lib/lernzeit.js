// Reine Funktionen zur Lernzeit (US-33 bis US-35, D64), getestet in lernzeit.test.js.

import { heuteZuerich, formatiereTagMonat, formatiereDatumKurz } from '#lib/datum.js';
import { wochenbereich } from '#lib/dashboard.js';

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

// Lernzeit der laufenden Woche (Montag bis Sonntag, Zürcher Zeit). `total` zählt alle Sessions,
// `zeilen` je eine pro übergebenem Modul; `anteil` (0 bis 1) misst am Modul mit der meisten Zeit.
export function wochenSummen(sessions, module, jetzt = new Date()) {
	const { montag, sonntag } = wochenbereich(jetzt);
	const woche = sessions.filter((s) => s.datum >= montag && s.datum <= sonntag);
	const summe = (liste) => liste.reduce((total, s) => total + s.minuten, 0);
	const zeilen = module.map((modul) => ({
		modul,
		minuten: summe(woche.filter((s) => s.moduleId === modul._id))
	}));
	const maximum = Math.max(1, ...zeilen.map((zeile) => zeile.minuten));
	return {
		total: summe(woche),
		zeilen: zeilen.map((zeile) => ({ ...zeile, anteil: zeile.minuten / maximum }))
	};
}

// Prozent des Wochenziels (auch über 100); null ohne Ziel
export function zielProzent(minuten, zielStunden) {
	if (zielStunden === null) return null;
	return Math.round((minuten / (zielStunden * 60)) * 100);
}

// Ab dieser gezählten Zeit wurde der Timer wohl vergessen: nie still speichern
export const KORREKTUR_AB_MS = 12 * 60 * 60 * 1000;

// Gezählte Zeit eines Timers: bisherige plus die seit dem letzten Start (pausiert: nur die bisherige)
export function timerDauerMs({ bisherMs, laeuftSeit }, jetzt = new Date()) {
	return bisherMs + (laeuftSeit ? Math.max(0, jetzt - laeuftSeit) : 0);
}

// '00:42:18' (Mockup M11)
export function uhrText(ms) {
	const sekunden = Math.floor(ms / 1000);
	const teile = [Math.floor(sekunden / 3600), Math.floor(sekunden / 60) % 60, sekunden % 60];
	return teile.map((teil) => String(teil).padStart(2, '0')).join(':');
}

// Vorausgefüllte Felder, wenn die Dauer zu korrigieren ist; sonst null
export function korrekturWerte(ms) {
	if (ms < KORREKTUR_AB_MS) return null;
	const minuten = Math.min(Math.floor(ms / 60000), 24 * 60);
	return { stunden: String(Math.floor(minuten / 60)), minuten: String(minuten % 60) };
}
