// Prüft src/lib/server/db.js gegen die echte MongoDB (Atlas).
//
// Ausführen (im Projektordner):
//   node --env-file=.env scripts/pruefe-db.js
//
// Was das Skript tut:
//  - arbeitet nur mit einer eigenen Test-userId ('pruefskript-<Zeitstempel>'),
//    echte Daten werden weder gelesen noch geändert
//  - ruft nur Funktionen aus db.js auf (kein eigener Datenbankzugriff)
//  - gibt pro Schritt «OK» oder den Fehler aus, nie den Inhalt von DB_URI
//  - räumt am Ende alles auf, auch wenn ein Schritt fehlschlägt

import { leiteDbUmgebungUm, ohneGeheimnisse } from './hilfen.js';

leiteDbUmgebungUm();

// db.js erst NACH dem Hook laden (ein normales `import` oben würde vorher ausgeführt)
const { default: db } = await import('../src/lib/server/db.js');

const USER = `pruefskript-${Date.now()}`;
const FREMDER_USER = `${USER}-fremd`;
let fehlerAnzahl = 0;

// Führt einen Schritt aus und meldet OK oder den Fehler.
// Nach dem ersten Fehler werden die weiteren Schritte übersprungen (sie bauen
// aufeinander auf); Schritte mit { immer: true } wie das Aufräumen laufen trotzdem.
let abgebrochen = false;

async function schritt(name, pruefung, { immer = false } = {}) {
	if (abgebrochen && !immer) {
		console.log(`--      ${name} (übersprungen)`);
		return;
	}
	try {
		await pruefung();
		console.log(`OK      ${name}`);
	} catch (fehler) {
		fehlerAnzahl += 1;
		abgebrochen = true;
		console.log(`FEHLER  ${name}: ${ohneGeheimnisse(fehler.message)}`);
	}
}

// Wirft einen Fehler, wenn die Bedingung nicht stimmt
function erwarte(bedingung, meldung) {
	if (!bedingung) throw new Error(meldung);
}

// Löscht alles, was dem Test-User gehört (über db.js, Modul löschen nimmt die Abgaben mit)
async function aufraeumen() {
	// getModules zeigt die nachgetragenen Module nicht, darum hier alle
	for (const modul of await db.getAlleModule(USER)) {
		if (modul.nurNote) await db.deleteNotenModul(USER, modul._id);
		else await db.deleteModule(USER, modul._id);
	}
	for (const abgabe of await db.getDeadlines(USER)) await db.deleteDeadline(USER, abgabe._id);
}

async function main() {
	if (!process.env.DB_URI) {
		console.log('FEHLER  DB_URI fehlt. Start mit: node --env-file=.env scripts/pruefe-db.js');
		fehlerAnzahl += 1;
		return;
	}
	console.log(`Datenbank: ${process.env.DB_NAME || 'studydesk'} · Test-User: ${USER}\n`);

	let modul = null;
	let abgabe = null;

	try {
		await schritt('Modul anlegen', async () => {
			modul = await db.createModule(USER, {
				name: 'Prüfskript-Modul',
				kuerzel: 'PS',
				semester: 'HS26',
				ects: 3,
				farbe: '#3b82f6'
			});
			erwarte(typeof modul?._id === 'string', 'kein Modul mit _id zurückbekommen');
		});

		await schritt('Modul lesen', async () => {
			const gelesen = await db.getModule(USER, modul._id);
			erwarte(gelesen?.name === 'Prüfskript-Modul', 'Modul nicht gefunden oder falscher Name');
		});

		await schritt('Modul ändern', async () => {
			const geaendert = await db.updateModule(USER, modul._id, { name: 'Geändert' });
			erwarte(geaendert?.name === 'Geändert', 'Name wurde nicht geändert');
		});

		await schritt('Abgabe zum Modul anlegen', async () => {
			abgabe = await db.createDeadline(USER, {
				moduleId: modul._id,
				titel: 'Prüfskript-Abgabe',
				typ: 'abgabe',
				datum: '2026-12-13'
			});
			erwarte(abgabe?.zeit === '23:59', 'Abgabe fehlt oder Standardzeit nicht gesetzt');
			erwarte(
				(await db.countDeadlinesOfModule(USER, modul._id)) === 1,
				'Anzahl Abgaben ist nicht 1'
			);
		});

		await schritt('Fremde userId bekommt null', async () => {
			erwarte(
				(await db.getModule(FREMDER_USER, modul._id)) === null,
				'fremder User sieht das Modul'
			);
			erwarte(
				(await db.getDeadline(FREMDER_USER, abgabe._id)) === null,
				'fremder User sieht die Abgabe'
			);
			erwarte(
				(await db.updateModule(FREMDER_USER, modul._id, { name: 'Gehackt' })) === null,
				'fremder User kann das Modul ändern'
			);
			erwarte(
				(await db.deleteModule(FREMDER_USER, modul._id)) === null,
				'fremder User kann löschen'
			);
			erwarte((await db.getModule(USER, modul._id))?.name === 'Geändert', 'Modul wurde verändert');
		});

		// Der Filter «nurNote: { $ne: true }» muss in der echten MongoDB auch alte Module treffen
		await schritt('Nachgetragenes Modul nur für die Noten sichtbar', async () => {
			await db.createNotenModule(USER, 'FS26', [{ name: 'Nachgetragen', ects: 6, note: 4.5 }]);
			const alle = await db.getAlleModule(USER);
			const nachgetragen = alle.find((m) => m.nurNote);
			erwarte(alle.length === 2, `${alle.length} statt 2 Module in getAlleModule`);
			const normale = await db.getModules(USER);
			erwarte(normale.length === 1 && normale[0]._id === modul._id, 'getModules filtert falsch');
			erwarte((await db.getModule(USER, nachgetragen._id)) === null, 'getModule zeigt es');
			erwarte((await db.setzeModulNote(FREMDER_USER, modul._id, 6)) === null, 'fremde Note');
			erwarte((await db.setzeModulNote(USER, modul._id, 5))?.note === 5, 'Note nicht gesetzt');
			erwarte(await db.deleteNotenModul(USER, nachgetragen._id), 'nicht gelöscht');
		});

		// Die Unit-Tests prüfen das nur mit einer Fake-Datenbank; hier zählt die echte MongoDB
		await schritt('Import-Limit hält bei 25 gleichzeitigen Anfragen', async () => {
			const zeitraum = { semester: 'HS26', monat: USER }; // eigener «Monat», der echte Zähler bleibt unberührt
			const ergebnisse = await Promise.all(
				Array.from({ length: 25 }, () =>
					db.reserviereImport(USER, { ...zeitraum, limitKonto: 20, limitMonat: 300 })
				)
			);
			const erlaubt = ergebnisse.filter((grund) => grund === null).length;
			// Zähler wieder auf 0 (die leeren Zähler-Dokumente bleiben stehen)
			for (let i = 0; i < erlaubt; i++) await db.gibImportZurueck(USER, zeitraum);
			erwarte(erlaubt === 20, `${erlaubt} statt 20 Importe erlaubt`);
			erwarte((await db.countImporte(USER, 'HS26')) === 0, 'Zähler nicht zurückgesetzt');
		});

		await schritt('Ungültige ID ergibt null', async () => {
			erwarte((await db.getModule(USER, 'keine-id')) === null, 'ungültige ID ergibt nicht null');
		});

		await schritt('Modul löschen löscht die Abgabe mit', async () => {
			const geloeschteAbgaben = await db.deleteModule(USER, modul._id);
			erwarte(geloeschteAbgaben === 1, `${geloeschteAbgaben} statt 1 Abgabe gelöscht`);
			erwarte((await db.getModule(USER, modul._id)) === null, 'Modul ist noch da');
			erwarte((await db.getDeadline(USER, abgabe._id)) === null, 'Abgabe ist noch da');
		});
	} finally {
		await schritt(
			'Aufräumen (keine Testdaten übrig)',
			async () => {
				await aufraeumen();
				erwarte((await db.getAlleModule(USER)).length === 0, 'Module übrig');
				erwarte((await db.getDeadlines(USER)).length === 0, 'Abgaben übrig');
			},
			{ immer: true }
		);
	}
}

await main();
console.log(fehlerAnzahl === 0 ? '\nAlles OK.' : `\n${fehlerAnzahl} Schritt(e) fehlgeschlagen.`);
// db.js hält die Verbindung offen (für die App gewollt); das Skript beendet sich darum selbst
process.exit(fehlerAnzahl === 0 ? 0 : 1);
