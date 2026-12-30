// Legt Testdaten für ein bestehendes Konto an: die fünf Module aus dem Mockup M07 (HS26),
// rund zwölf Abgaben wie im Mockup M04, mit Daten relativ zu heute (AP 6), und die Noten wie im
// Mockup M20 mit den nachgetragenen Semestern HS25 und FS26 (US-31).
//
// Ausführen (im Projektordner), das Konto vorher in der App registrieren:
//   node --env-file=.env scripts/seed.js <email>            legt fehlende Module und Abgaben an
//   node --env-file=.env scripts/seed.js <email> --reset    löscht vorher alle Module (mit ihren Abgaben) dieses Kontos
//   node --env-file=.env scripts/seed.js --demo
//        legt das Demo-Konto demo@studydesk.example an (falls es fehlt) und füllt es mit denselben Daten (AP 9);
//        das Passwort steht als DEMO_PASSWORT in der Umgebungsdatei (nicht auf der Kommandozeile,
//        sonst landet es in der Shell-History)
//
// Regeln:
//  - arbeitet nur mit dem Konto, dessen E-Mail angegeben ist (db.js filtert jede Abfrage nach userId)
//  - ruft nur Funktionen aus db.js auf (kein eigener Datenbankzugriff) und prüft die Daten
//    mit denselben Funktionen wie die App (pruefeModul, pruefeAbgabe, istKuerzelFrei)
//  - läuft mehrfach ohne Duplikate: Module (Kürzel + Semester) und Abgaben (Titel + Modul),
//    die es schon gibt, werden übersprungen
//  - gibt nie den Inhalt von DB_URI aus
//  - die Dozierenden sind erfundene Platzhalter (keine echten Personen, auch nicht auf Screenshots)
//  - Demo-Konto: Das Passwort kommt nur aus der Umgebungsvariable DEMO_PASSWORT (nie aus dem Code,
//    nie in der Ausgabe); ein bestehendes Demo-Konto wird nicht verändert, nur mit Daten ergänzt

import { leiteDbUmgebungUm, ohneGeheimnisse } from './hilfen.js';

leiteDbUmgebungUm();

// Erst NACH dem Hook laden (db.js braucht ihn)
const { default: db } = await import('../src/lib/server/db.js');
const { pruefeModul, pruefeAbgabe } = await import('../src/lib/validierung.js');
const { istKuerzelFrei } = await import('../src/lib/module.js');
const { SEMESTER, MODULE, ABGABEN, DEMO_EMAIL, DEMO_NAME, pruefeDemoPasswort } =
	await import('./seed-daten.js');
const { LERNZEITEN, NACHWEISE, NACHWEIS_NOTEN, nachweisFelder } = await import('./seed-daten.js');
const { MODULNOTEN, NACHGETRAGEN, NACHGETRAGEN_ECTS, ASSESSMENT_BIS } =
	await import('./seed-daten.js');
const { istNameFrei } = await import('../src/lib/noten.js');
const { heuteZuerich, datumPlusTage } = await import('../src/lib/datum.js');
const { hashePasswort } = await import('../src/lib/server/auth.js');

const AUFRUF =
	'node --env-file=.env scripts/seed.js <email> [--reset]  oder  node --env-file=.env scripts/seed.js --demo [--reset]  (mit DEMO_PASSWORT in der Umgebungsdatei)';

// Sucht das Demo-Konto oder legt es an. Gibt den User zurück oder null (mit Fehlermeldung).
async function demoKonto() {
	const vorhanden = await db.getUserByEmail(DEMO_EMAIL);
	if (vorhanden) {
		console.log(`Demo-Konto ${DEMO_EMAIL} gibt es schon (Passwort bleibt unverändert).`);
		return vorhanden;
	}

	const passwort = process.env.DEMO_PASSWORT;
	const fehler = pruefeDemoPasswort(passwort);
	if (fehler) {
		console.error(
			`DEMO_PASSWORT fehlt oder ist ungültig: ${fehler} (in der Umgebungsdatei eintragen, nicht auf der Kommandozeile)`
		);
		return null;
	}

	// Gespeichert wird nur der Hash (scrypt, wie bei der Registrierung in der App)
	const angelegt = await db.createUser({
		name: DEMO_NAME,
		email: DEMO_EMAIL,
		passwordHash: await hashePasswort(passwort)
	});
	if (!angelegt) {
		console.error('Demo-Konto konnte nicht angelegt werden (E-Mail schon vergeben?).');
		return null;
	}
	console.log(`angelegt      Demo-Konto ${DEMO_EMAIL}`);
	return angelegt;
}

// Legt die fehlenden Module an und gibt alle Module des Users zurück
async function legeModuleAn(userId) {
	const bestehende = await db.getModules(userId);
	for (const eintrag of MODULE) {
		const { ok, fehler, werte } = pruefeModul({
			...eintrag,
			semester: SEMESTER,
			...nachweisFelder(NACHWEISE[eintrag.kuerzel])
		});
		if (!ok) {
			throw new Error(`Seed-Modul ${eintrag.kuerzel} ist ungültig: ${JSON.stringify(fehler)}`);
		}

		if (!istKuerzelFrei(bestehende, werte.kuerzel, werte.semester)) {
			console.log(`übersprungen  Modul ${werte.kuerzel} (${werte.semester}): gibt es schon`);
			continue;
		}
		bestehende.push(await db.createModule(userId, werte));
		console.log(`angelegt      Modul ${werte.kuerzel} (${werte.semester}) ${werte.name}`);
	}
	return bestehende;
}

// Noten wie im Mockup M20: Endnoten der HS26-Module, frühere Module und «Assessment bis».
// Überschreibt nichts, was schon eingetragen ist.
async function legeNotenAn(userId, module) {
	for (const [kuerzel, note] of Object.entries(MODULNOTEN)) {
		const modul = module.find((m) => m.kuerzel === kuerzel && m.semester === SEMESTER);
		if (!modul || typeof modul.note === 'number') continue;
		await db.setzeModulNote(userId, modul._id, note);
		console.log(`angelegt      Note ${note} für ${kuerzel}`);
	}

	const vorhandene = await db.getAlleModule(userId);
	for (const [semester, liste] of Object.entries(NACHGETRAGEN)) {
		const fehlende = liste
			.filter(([name]) => istNameFrei(vorhandene, name, semester))
			.map(([name, note]) => ({ name, note, ects: NACHGETRAGEN_ECTS }));
		const anzahl = await db.createNotenModule(userId, semester, fehlende);
		console.log(`angelegt      ${anzahl} nachgetragene Module (${semester})`);
	}

	if ((await db.getAssessmentBis(userId)) === '') {
		await db.setzeAssessmentBis(userId, ASSESSMENT_BIS);
		console.log(`angelegt      Assessment bis ${ASSESSMENT_BIS}`);
	}
}

// Ein paar Lernsessions und ein Wochenziel; nur, wenn das Konto noch keine hat (kein Duplikat bei mehreren Läufen)
async function legeLernzeitenAn(userId, module) {
	if ((await db.getKontoEinstellungen(userId)).wochenzielStunden === null) {
		await db.setzeWochenziel(userId, 10);
		console.log('angelegt      Wochenziel 10 h');
	}
	if ((await db.getLernzeiten(userId)).length > 0) {
		console.log('übersprungen  Lernsessions: gibt es schon');
		return;
	}
	const heute = heuteZuerich();
	for (const { kuerzel, tage, minuten, notiz, art } of LERNZEITEN) {
		const modul = module.find((m) => m.kuerzel === kuerzel && m.semester === SEMESTER);
		if (!modul) continue;
		const datum = datumPlusTage(heute, tage);
		await db.createLernzeit(userId, { moduleId: modul._id, datum, minuten, notiz, art });
		console.log(`angelegt      Lernsession ${kuerzel} (${datum}, ${minuten} min)`);
	}
}

// Noten an Leistungsnachweisen; überschreibt nichts, was schon eingetragen ist
async function legeNachweisNotenAn(userId, module) {
	for (const { kuerzel, index, note } of NACHWEIS_NOTEN) {
		const modul = module.find((m) => m.kuerzel === kuerzel && m.semester === SEMESTER);
		const nachweis = modul?.leistungsnachweise?.[index];
		if (!nachweis || typeof nachweis.note === 'number') continue;
		await db.setzeNachweisNote(userId, modul._id, index, nachweis.name, { note });
		console.log(`angelegt      Note ${note} bei «${nachweis.name}» (${kuerzel})`);
	}
}

// Legt die fehlenden Abgaben an (Duplikat-Schutz über Titel + Modul)
async function legeAbgabenAn(userId, module) {
	const heute = heuteZuerich();
	const vorhandene = await db.getDeadlines(userId);
	for (const eintrag of ABGABEN) {
		const modul = module.find((m) => m.kuerzel === eintrag.kuerzel && m.semester === SEMESTER);
		if (!modul) {
			console.log(`übersprungen  Abgabe «${eintrag.titel}»: Modul ${eintrag.kuerzel} fehlt`);
			continue;
		}
		if (vorhandene.some((a) => a.titel === eintrag.titel && a.moduleId === modul._id)) {
			console.log(`übersprungen  Abgabe «${eintrag.titel}» (${modul.kuerzel}): gibt es schon`);
			continue;
		}

		const { ok, fehler, werte } = pruefeAbgabe({
			moduleId: modul._id,
			titel: eintrag.titel,
			typ: eintrag.typ,
			datum: datumPlusTage(heute, eintrag.tage),
			zeit: eintrag.zeit,
			prioritaet: eintrag.prioritaet,
			status: eintrag.status,
			notiz: eintrag.notiz
		});
		if (!ok) {
			throw new Error(`Seed-Abgabe «${eintrag.titel}» ist ungültig: ${JSON.stringify(fehler)}`);
		}
		await db.createDeadline(userId, werte);
		console.log(`angelegt      Abgabe «${werte.titel}» (${modul.kuerzel}, ${werte.datum})`);
	}
}

async function main() {
	const email = process.argv.slice(2).find((argument) => !argument.startsWith('--'));
	const reset = process.argv.includes('--reset');
	const demo = process.argv.includes('--demo');

	if (!process.env.DB_URI) {
		console.error(`DB_URI fehlt. Start mit: ${AUFRUF}`);
		return 1;
	}
	if (demo && email) {
		console.error(`Entweder eine E-Mail oder --demo, nicht beides. Aufruf: ${AUFRUF}`);
		return 1;
	}
	if (!demo && !email) {
		console.error(`Keine E-Mail angegeben. Aufruf: ${AUFRUF}`);
		return 1;
	}

	console.log(`Datenbank: ${process.env.DB_NAME || 'studydesk'}`);
	const user = demo ? await demoKonto() : await db.getUserByEmail(email);
	if (!user) {
		if (!demo) {
			console.error(
				`Kein Konto mit dieser E-Mail gefunden: ${email}. Zuerst in der App registrieren.`
			);
		}
		return 1;
	}
	console.log(`Konto: ${demo ? DEMO_EMAIL : email}\n`);

	if (reset) {
		// getModules zeigt die nachgetragenen Module nicht, darum hier alle
		for (const modul of await db.getAlleModule(user._id)) {
			if (modul.nurNote) {
				await db.deleteNotenModul(user._id, modul._id);
				console.log(`gelöscht      nachgetragenes Modul ${modul.name} (${modul.semester})`);
				continue;
			}
			const abgaben = await db.deleteModule(user._id, modul._id);
			console.log(
				`gelöscht      Modul ${modul.kuerzel} (${modul.semester}), ${abgaben} Abgabe(n) mitgelöscht`
			);
		}
	}

	const module = await legeModuleAn(user._id);
	await legeAbgabenAn(user._id, module);
	await legeNotenAn(user._id, module);
	await legeNachweisNotenAn(user._id, module);
	await legeLernzeitenAn(user._id, module);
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
