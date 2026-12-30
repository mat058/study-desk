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
const { uebernimmNoten } = await import('../src/lib/module.js');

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
	const testKonten = []; // werden beim Aufräumen samt Daten gelöscht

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
			const geaendert = await db.updateModule(USER, modul._id, {
				name: 'Geändert',
				dozierendeEmail: 'test@example.com'
			});
			erwarte(geaendert?.name === 'Geändert', 'Name wurde nicht geändert');
			erwarte(geaendert?.dozierendeEmail === 'test@example.com', 'E-Mail nicht gespeichert');
		});

		await schritt('Note am Leistungsnachweis bleibt beim Bearbeiten des Moduls', async () => {
			const leistungsnachweise = [{ name: 'Prüfung', bewertung: 'note', gewichtung: 60 }];
			await db.updateModule(USER, modul._id, { leistungsnachweise });
			const note = (userId, name) => db.setzeNachweisNote(userId, modul._id, 0, name, { note: 5 });
			erwarte((await note(FREMDER_USER, 'Prüfung')) === null, 'fremde Note');
			erwarte((await note(USER, 'Anders')) === null, 'falscher Name wurde angenommen');
			erwarte((await note(USER, 'Prüfung'))?.leistungsnachweise[0].note === 5, 'nicht gesetzt');

			const gespeichert = (await db.getModule(USER, modul._id)).leistungsnachweise;
			erwarte(Array.isArray(gespeichert), 'Liste ist keine Liste mehr');
			const umbenannt = [{ name: 'Endprüfung', bewertung: 'note', alt: '0', altname: 'Prüfung' }];
			const geaendert = await db.updateModule(USER, modul._id, {
				leistungsnachweise: uebernimmNoten(umbenannt, gespeichert)
			});
			erwarte(geaendert.leistungsnachweise[0].note === 5, 'Note ging beim Bearbeiten verloren');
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
			const zeitraum = { monat: USER }; // eigener «Monat», der echte Zähler bleibt unberührt
			const ergebnisse = await Promise.all(
				Array.from({ length: 25 }, () =>
					db.reserviereImport(USER, { ...zeitraum, limitKonto: 20, limitMonat: 300 })
				)
			);
			const erlaubt = ergebnisse.filter((grund) => grund === null).length;
			// Zähler wieder auf 0 (die leeren Zähler-Dokumente bleiben stehen)
			for (let i = 0; i < erlaubt; i++) await db.gibImportZurueck(USER, zeitraum);
			erwarte(erlaubt === 20, `${erlaubt} statt 20 Importe erlaubt`);
			erwarte((await db.countImporte(USER, USER)) === 0, 'Zähler nicht zurückgesetzt');
		});

		await schritt('Lernsession anlegen, ändern, nur für den Besitzer', async () => {
			const daten = { moduleId: modul._id, datum: '2026-12-28', minuten: 45, art: 'manuell' };
			const session = await db.createLernzeit(USER, daten);
			erwarte(session?.minuten === 45, 'Session nicht angelegt');
			erwarte((await db.createLernzeit(FREMDER_USER, daten)) === null, 'fremdes Modul erlaubt');
			erwarte((await db.getLernzeit(FREMDER_USER, session._id)) === null, 'fremder User sieht sie');
			erwarte((await db.deleteLernzeit(FREMDER_USER, session._id)) === false, 'fremd gelöscht');
			erwarte((await db.updateLernzeit(USER, session._id, { minuten: 30 }))?.minuten === 30, 'alt');
			erwarte((await db.countLernzeitenOfModule(USER, modul._id)) === 1, 'Anzahl ist nicht 1');
		});

		await schritt('Ungültige ID ergibt null', async () => {
			erwarte((await db.getModule(USER, 'keine-id')) === null, 'ungültige ID ergibt nicht null');
		});

		await schritt('Modul löschen löscht die Abgabe mit', async () => {
			const geloeschteAbgaben = await db.deleteModule(USER, modul._id);
			erwarte(geloeschteAbgaben === 1, `${geloeschteAbgaben} statt 1 Abgabe gelöscht`);
			erwarte((await db.getModule(USER, modul._id)) === null, 'Modul ist noch da');
			erwarte((await db.getDeadline(USER, abgabe._id)) === null, 'Abgabe ist noch da');
			erwarte((await db.getLernzeiten(USER)).length === 0, 'Lernsession ist noch da');
		});

		// Braucht zwei echte User-Dokumente: Ändern und Löschen arbeiten mit ihrer _id (D59)
		await schritt('Einstellungen: ändern, andere Sessions beenden, Konto löschen', async () => {
			const neuerUser = (kuerzel) =>
				db.createUser({
					name: 'Prüfskript',
					email: `${USER}-${kuerzel}@example.com`,
					passwordHash: 'kein-hash'
				});
			const a = await neuerUser('a');
			const b = await neuerUser('b');
			testKonten.push(a, b);

			const ablauf = new Date(Date.now() + 60_000);
			for (const [hash, user] of [
				[`${USER}-1`, a],
				[`${USER}-2`, a],
				[`${USER}-3`, b]
			]) {
				await db.createSession(hash, user._id, ablauf);
			}
			for (const user of [a, b]) {
				const eigenes = await db.createModule(user._id, {
					name: 'Prüfskript-Konto',
					kuerzel: 'PK',
					semester: 'HS26',
					ects: 3,
					farbe: '#3b82f6'
				});
				await db.createDeadline(user._id, {
					moduleId: eigenes._id,
					titel: 'T',
					typ: 'abgabe',
					datum: '2027-01-10'
				});
			}

			// Lern-Timer: Die Filter auf 'timer.id' kann nur die echte MongoDB wirklich prüfen
			const [modulA] = await db.getModules(a._id);
			await db.setzeTimerFort(a._id, undefined);
			await db.pausiereTimer(a._id, undefined);
			erwarte((await db.getTimer(a._id)) === null, 'Weiter ohne id legt einen Timer an');
			erwarte(await db.starteTimer(a._id, modulA._id), 'Timer startet nicht');
			erwarte(!(await db.starteTimer(a._id, modulA._id)), 'zweiter Timer möglich');
			const { id } = await db.getTimer(a._id);
			await db.pausiereTimer(a._id, id);
			erwarte((await db.getTimer(a._id)).laeuftSeit === null, 'Pause wirkt nicht');
			await db.setzeTimerFort(a._id, id);
			erwarte((await db.getTimer(a._id)).laeuftSeit !== null, 'Weiter wirkt nicht');
			erwarte((await db.nimmTimer(b._id, id)) === null, 'fremder Timer genommen');
			erwarte((await db.nimmTimer(a._id, id))?.id === id, 'Timer nicht bekommen');
			erwarte((await db.nimmTimer(a._id, id)) === null, 'Timer zweimal bekommen');

			erwarte((await db.updatePasswordHash(a._id, 'kein-hash', 'neu')) === 1, 'Hash nicht ersetzt');
			erwarte((await db.updatePasswordHash(a._id, 'kein-hash', 'x')) === null, 'alter Hash galt');

			await db.updateUserName(a._id, 'Neuer Name');
			erwarte((await db.getUserById(a._id))?.name === 'Neuer Name', 'Name nicht geändert');
			erwarte((await db.getUserById(b._id))?.name === 'Prüfskript', 'fremder Name geändert');

			await db.setzeMinusGrenzen(a._id, { assessment: 0, hauptstudium: null });
			const grenzen = (await db.getKontoEinstellungen(a._id)).minusGrenzen;
			erwarte(grenzen.assessment === 0 && grenzen.hauptstudium === null, 'Grenzen stimmen nicht');
			erwarte(
				(await db.getKontoEinstellungen(b._id)).minusGrenzen.assessment === null,
				'fremde Grenze geändert'
			);

			const token = 'p'.repeat(20) + String(Date.now()).padStart(23, '0');
			await db.erstelleIcsToken(a._id, token);
			erwarte((await db.getUserIdByIcsToken(token)) === a._id, 'Abo-Token findet Konto nicht');
			await db.loescheIcsToken(a._id);
			erwarte((await db.getUserIdByIcsToken(token)) === null, 'Abo-Token gilt noch');

			await db.deleteOtherSessions(a._id, `${USER}-1`);
			erwarte((await db.getSession(`${USER}-1`)) !== null, 'aktuelle Session fehlt');
			erwarte((await db.getSession(`${USER}-2`)) === null, 'andere Session ist noch da');
			erwarte((await db.getSession(`${USER}-3`)) !== null, 'fremde Session gelöscht');

			await db.deleteUser(a._id);
			erwarte((await db.getUserById(a._id)) === null, 'Konto ist noch da');
			erwarte((await db.getSession(`${USER}-1`)) === null, 'Session ist noch da');
			erwarte((await db.getModules(a._id)).length === 0, 'Module sind noch da');
			erwarte((await db.getDeadlines(a._id)).length === 0, 'Termine sind noch da');
			erwarte((await db.getModules(b._id)).length === 1, 'fremde Module gelöscht');
			erwarte((await db.getDeadlines(b._id)).length === 1, 'fremde Termine gelöscht');
		});
	} finally {
		await schritt(
			'Aufräumen (keine Testdaten übrig)',
			async () => {
				await aufraeumen();
				for (const konto of testKonten) await db.deleteUser(konto._id);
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
