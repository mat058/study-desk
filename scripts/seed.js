// Legt Testdaten (die fünf Module aus dem Mockup M07) für ein bestehendes Konto an.
//
// Ausführen (im Projektordner), das Konto vorher in der App registrieren:
//   node --env-file=.env scripts/seed.js <email>            legt fehlende Module an
//   node --env-file=.env scripts/seed.js <email> --reset    löscht vorher alle Module (mit ihren Abgaben) dieses Kontos
//
// Regeln:
//  - arbeitet nur mit dem Konto, dessen E-Mail angegeben ist (db.js filtert jede Abfrage nach userId)
//  - ruft nur Funktionen aus db.js auf (kein eigener Datenbankzugriff) und prüft die Daten
//    mit denselben Funktionen wie die App (pruefeModul, istKuerzelFrei)
//  - läuft mehrfach ohne Duplikate: Module, die es mit Kürzel und Semester schon gibt, werden übersprungen
//  - gibt nie den Inhalt von DB_URI aus
//  - die Dozierenden sind erfundene Platzhalter (keine echten Personen, auch nicht auf Screenshots)
//  - Abgaben folgen mit AP 6, ein Demo-Konto mit Beispieldaten mit AP 9

import { leiteDbUmgebungUm, ohneGeheimnisse } from './hilfen.js';

leiteDbUmgebungUm();

// Erst NACH dem Hook laden (db.js braucht ihn)
const { default: db } = await import('../src/lib/server/db.js');
const { pruefeModul } = await import('../src/lib/validierung.js');
const { istKuerzelFrei } = await import('../src/lib/module.js');
const { MODUL_FARBEN } = await import('../src/lib/konstanten.js');

const SEMESTER = 'HS26';
const farbe = (name) => MODUL_FARBEN.find((eintrag) => eintrag.label === name).wert;

const MODULE = [
	{
		name: 'Prototyping',
		kuerzel: 'PT',
		ects: 6,
		dozierende: 'B. Beispiel, M. Muster',
		farbe: farbe('Blau')
	},
	{ name: 'Mathematik', kuerzel: 'MA', ects: 6, dozierende: 'A. Muster', farbe: farbe('Grün') },
	{
		name: 'Requirements Engineering',
		kuerzel: 'RE',
		ects: 3,
		dozierende: 'C. Beispiel',
		farbe: farbe('Orange')
	},
	{
		name: 'Datenanalyse',
		kuerzel: 'DA',
		ects: 3,
		dozierende: 'D. Beispiel',
		farbe: farbe('Violett')
	},
	{ name: 'Englisch', kuerzel: 'EN', ects: 3, dozierende: 'E. Beispiel', farbe: farbe('Pink') }
];

const AUFRUF = 'node --env-file=.env scripts/seed.js <email> [--reset]';

async function main() {
	const email = process.argv.slice(2).find((argument) => !argument.startsWith('--'));
	const reset = process.argv.includes('--reset');

	if (!process.env.DB_URI) {
		console.error(`DB_URI fehlt. Start mit: ${AUFRUF}`);
		return 1;
	}
	if (!email) {
		console.error(`Keine E-Mail angegeben. Aufruf: ${AUFRUF}`);
		return 1;
	}

	const user = await db.getUserByEmail(email);
	if (!user) {
		console.error(
			`Kein Konto mit dieser E-Mail gefunden: ${email}. Zuerst in der App registrieren.`
		);
		return 1;
	}
	console.log(`Datenbank: ${process.env.DB_NAME || 'studydesk'} · Konto: ${email}\n`);

	if (reset) {
		for (const modul of await db.getModules(user._id)) {
			const abgaben = await db.deleteModule(user._id, modul._id);
			console.log(
				`gelöscht      ${modul.kuerzel} (${modul.semester}), ${abgaben} Abgabe(n) mitgelöscht`
			);
		}
	}

	const bestehende = await db.getModules(user._id);
	for (const eintrag of MODULE) {
		const { ok, fehler, werte } = pruefeModul({ ...eintrag, semester: SEMESTER });
		if (!ok) {
			throw new Error(`Seed-Modul ${eintrag.kuerzel} ist ungültig: ${JSON.stringify(fehler)}`);
		}

		if (!istKuerzelFrei(bestehende, werte.kuerzel, werte.semester)) {
			console.log(`übersprungen  ${werte.kuerzel} (${werte.semester}): gibt es schon`);
			continue;
		}
		bestehende.push(await db.createModule(user._id, werte));
		console.log(`angelegt      ${werte.kuerzel} (${werte.semester}) ${werte.name}`);
	}
	return 0;
}

let exitCode = 1;
try {
	exitCode = await main();
} catch (fehler) {
	console.error('Fehler:', ohneGeheimnisse(fehler.message));
}
// db.js hält die Verbindung offen (für die App gewollt); das Skript beendet sich darum selbst
process.exit(exitCode);
