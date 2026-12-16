// Reine Hilfsfunktionen für die Abgaben-Seiten (ohne Datenbank, mit Vitest getestet).
// `abgaben` ist die Liste, wie sie db.getDeadlines liefert; alle Datumsfragen laufen über datum.js
// (Zeitzone Europe/Zurich, D30).

import { STATI, TYPEN, PRIORITAETEN } from '#lib/konstanten.js';
import { istUeberfaellig, heuteZuerich, formatiereDatumKurz } from '#lib/datum.js';

// Reihenfolge beim Klick auf den Status-Button (US-12): Offen → In Arbeit → Erledigt → Offen.
// Ein unbekannter Status (sollte nie vorkommen) beginnt wieder bei «offen».
export function naechsterStatus(status) {
	const werte = STATI.map((eintrag) => eintrag.wert);
	const stelle = werte.indexOf(status);
	if (stelle === -1) return werte[0];
	// Nach dem letzten Status (erledigt) wieder zum ersten: Der Rest der Division (%) macht aus 3 wieder 0
	return werte[(stelle + 1) % werte.length];
}

// Ein Schritt zurück (Issue #74): Erledigt → In Arbeit → Offen. Bei «offen» bleibt es «offen»:
// Es gibt bewusst keinen Kreis rückwärts nach «erledigt». Ein unbekannter Status wird zu «offen».
export function vorherigerStatus(status) {
	const werte = STATI.map((eintrag) => eintrag.wert);
	const stelle = werte.indexOf(status);
	if (stelle === -1) return werte[0];
	return werte[Math.max(stelle - 1, 0)];
}

// Zielstatus eines Klicks. `richtung` kommt aus einem versteckten Formularfeld (Benutzereingabe):
// Nur genau «zurueck» geht zurück, alles andere (fehlt, falsch geschrieben, Unsinn) geht vorwärts
// wie bisher. Den Status selbst schickt der Browser nie, er wird immer aus dem gespeicherten gerechnet.
export function zielStatus(status, richtung) {
	return richtung === 'zurueck' ? vorherigerStatus(status) : naechsterStatus(status);
}

// Wie steht eine Abgabe zeitlich? Für Farbe und Badge in der Liste.
//   'erledigt'     – Status erledigt (dann spielt das Datum keine Rolle mehr)
//   'ueberfaellig' – Frist (Datum + Zeit) vorbei
//   'heute'        – Frist heute, noch nicht vorbei
//   'offen'        – Frist später
export function deadlineZustand(abgabe, jetzt = new Date()) {
	if (abgabe.status === 'erledigt') return 'erledigt';
	if (istUeberfaellig(abgabe.datum, abgabe.zeit, jetzt)) return 'ueberfaellig';
	if (abgabe.datum === heuteZuerich(jetzt)) return 'heute';
	return 'offen';
}

// Status-Filter der Liste. `param` kommt aus ?status=… und ist Benutzereingabe:
// nur 'alle' und 'erledigt' werden übernommen, alles andere ergibt den Standard 'aktiv' (Offen + In Arbeit).
export const STATUS_FILTER = [
	{ wert: 'aktiv', label: 'Offen + In Arbeit' },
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

export function filtereAbgaben(abgaben, { status = 'aktiv', modulId = 'alle' } = {}) {
	return abgaben.filter((abgabe) => {
		if (modulId !== 'alle' && abgabe.moduleId !== modulId) return false;
		if (status === 'aktiv') return abgabe.status !== 'erledigt';
		if (status === 'erledigt') return abgabe.status === 'erledigt';
		return true;
	});
}

// Kopfzeile (Mockup-Befund 4): «12 Einträge» oder «7 von 12 Einträgen»
export function zaehleEintraege(sichtbar, gesamt) {
	if (sichtbar === gesamt) return gesamt === 1 ? '1 Eintrag' : `${gesamt} Einträge`;
	return `${sichtbar} von ${gesamt} ${gesamt === 1 ? 'Eintrag' : 'Einträgen'}`;
}

// Ansicht der Abgaben (10a, D43): 'liste' (Standard) oder 'kanban'. `param` kommt aus ?ansicht=…
// und ist Benutzereingabe: nur genau 'kanban' gilt, alles andere ergibt die Liste.
export function waehleAnsicht(param) {
	return param === 'kanban' ? 'kanban' : 'liste';
}

// Liest alle Filter aus der Adresse (url.searchParams in load) ODER aus einem Formular (FormData in
// der Action). Beide haben .get(name), darum reicht eine Funktion – und load und Action prüfen die
// Benutzereingabe mit demselben Code. Im Kanban sind die Spalten der Status: dort immer 'alle'.
export function leseFilter(params, module) {
	const ansicht = waehleAnsicht(params.get('ansicht'));
	return {
		status: ansicht === 'kanban' ? 'alle' : waehleStatusFilter(params.get('status')),
		modulId: waehleModulFilter(params.get('modul'), module),
		ansicht
	};
}

// Die Filter als Adress-Parameter. Nur Werte, die vom Standard abweichen, damit die Adresse kurz bleibt.
// Eine Stelle für Namen und Standardwerte: filterAdresse baut daraus die Adresse, der StatusButton
// daraus seine versteckten Felder, leseFilter liest dieselben Namen wieder ein.
export function filterParameter({ status = 'aktiv', modulId = 'alle', ansicht = 'liste' } = {}) {
	const teile = new URLSearchParams();
	// Im Kanban gibt es keinen Status-Filter (die Spalten sind der Status)
	if (ansicht !== 'kanban' && status !== 'aktiv') teile.set('status', status);
	if (modulId !== 'alle') teile.set('modul', modulId);
	if (ansicht === 'kanban') teile.set('ansicht', 'kanban');
	return teile;
}

// Adresse der Abgaben mit Filtern und Ansicht. Die Werte laufen vorher durch leseFilter.
export function filterAdresse(filter = {}) {
	const text = filterParameter(filter).toString();
	return text ? `/abgaben?${text}` : '/abgaben';
}

// Kanban (10a): Zeilen nach Status in drei Spalten verteilen. Die Reihenfolge innerhalb einer Spalte
// bleibt wie in der Liste (db.getDeadlines sortiert nach Datum und Zeit).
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
export const ABGABE_NICHT_GEFUNDEN = 'Abgabe nicht gefunden – vielleicht wurde sie schon gelöscht.';

// Feedback beim Statuswechsel: Ein Toast nur dann, wenn die Zeile wegen des Filters aus der Liste
// verschwindet (sonst sieht man die Änderung direkt in der Zeile). Gibt den Text oder null zurück.
export function statusMeldung(titel, neuerStatus, filter) {
	if (filtereAbgaben([{ status: neuerStatus, moduleId: filter.modulId }], filter).length > 0) {
		return null;
	}
	const label = labelFuer(STATI, neuerStatus);
	return `«${titel}» ist jetzt «${label}» – zu sehen unter Status «Alle».`;
}

export function abgabeGespeichert(titel) {
	return `Abgabe «${titel}» gespeichert.`;
}

export function abgabeGeloescht(titel) {
	return `Abgabe «${titel}» gelöscht.`;
}

// Eine Zeile für die Liste: nur die Felder, die die Seite braucht (keine userId an den Browser),
// dazu Labels, kurzes Datum, Zustand und das Modul (Kürzel, Farbe).
// modulNachId: Map von Modul-ID zu Modul. Fehlt das Modul (sollte nach D30 nie passieren), steht «?».
export function bereiteZeileAuf(abgabe, modulNachId, jetzt = new Date()) {
	const modul = modulNachId.get(abgabe.moduleId);
	return {
		_id: abgabe._id,
		titel: abgabe.titel,
		notiz: abgabe.notiz ?? '',
		datum: abgabe.datum,
		zeit: abgabe.zeit,
		datumKurz: formatiereDatumKurz(abgabe.datum),
		typLabel: labelFuer(TYPEN, abgabe.typ),
		prioritaet: abgabe.prioritaet,
		prioLabel: labelFuer(PRIORITAETEN, abgabe.prioritaet),
		status: abgabe.status,
		statusLabel: labelFuer(STATI, abgabe.status),
		naechsterLabel: labelFuer(STATI, naechsterStatus(abgabe.status)),
		// null bei «offen»: Dort gibt es keinen Zurück-Knopf
		vorherigerLabel:
			vorherigerStatus(abgabe.status) === abgabe.status
				? null
				: labelFuer(STATI, vorherigerStatus(abgabe.status)),
		zustand: deadlineZustand(abgabe, jetzt),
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
