// Kopiert die ganze Datenbank in einen anderen Cluster (Umzug Frankfurt → USA, #78).
//
// Ausführen (im Projektordner), mit der neuen Adresse als DB_URI_NEU in .env:
//   node --env-file=.env scripts/kopiere-db.js
//
// Regeln:
//  - liest aus DB_URI (alt) und schreibt nach DB_URI_NEU, Name der Datenbank ist DB_NAME
//  - ändert und löscht in der alten Datenbank nichts
//  - bricht ab, wenn die neue Datenbank schon Daten enthält oder dieselbe ist
//  - vergleicht am Schluss jedes Dokument mit dem Original
//  - gibt nie Zugangsdaten aus
// Die Indizes legt die App beim ersten Start selbst an (db.js).

import { MongoClient, BSON } from 'mongodb';

const { DB_URI, DB_URI_NEU, DB_NAME } = process.env;
const NAME = DB_NAME || 'studydesk';

// Der Server steht zwischen dem letzten «@» und dem nächsten «/» oder «?»
function server(uri) {
	return uri
		.replace(/^mongodb(\+srv)?:\/\//, '')
		.split(/[/?]/)[0]
		.split('@')
		.pop();
}

function ohneZugangsdaten(text) {
	return String(text).replace(/(mongodb(\+srv)?:\/\/)[^@\s]+@/g, '$1***@');
}

// Gleicher Text = gleicher Inhalt, inklusive der Typen (ObjectId, Datum)
const alsText = (dokument) => BSON.EJSON.stringify(dokument, { relaxed: false });

async function namen(db) {
	const liste = await db.listCollections({}, { nameOnly: true }).toArray();
	return liste.map((eintrag) => eintrag.name).filter((name) => !name.startsWith('system.'));
}

async function kopiere(alt, neu) {
	for (const name of await namen(neu)) {
		if ((await neu.collection(name).countDocuments()) > 0) {
			throw new Error(`Die neue Datenbank enthält schon Daten (${name}). Nichts kopiert.`);
		}
	}

	const sammlungen = await namen(alt);
	if (sammlungen.length === 0) {
		throw new Error(`In der alten Datenbank «${NAME}» gibt es keine Daten. Stimmt DB_NAME?`);
	}

	for (const name of sammlungen) {
		const dokumente = await alt.collection(name).find().toArray();
		if (dokumente.length > 0) await neu.collection(name).insertMany(dokumente);

		const kopie = await neu.collection(name).find().toArray();
		const kopieTexte = new Set(kopie.map(alsText));
		const fehlen = dokumente.filter((dokument) => !kopieTexte.has(alsText(dokument)));
		if (kopie.length !== dokumente.length || fehlen.length > 0) {
			throw new Error(`${name}: Die Kopie stimmt nicht mit dem Original überein.`);
		}
		console.log(`OK  ${name.padEnd(12)} ${dokumente.length}`);
	}
}

if (!DB_URI || !DB_URI_NEU) {
	console.error('DB_URI oder DB_URI_NEU fehlt in .env.');
	process.exit(1);
}
if (/[<>]/.test(DB_URI_NEU)) {
	console.error('In DB_URI_NEU steht noch ein Platzhalter wie <db_password>. Bitte ersetzen.');
	process.exit(1);
}
if (server(DB_URI) === server(DB_URI_NEU)) {
	console.error('DB_URI und DB_URI_NEU zeigen auf denselben Cluster. Nichts kopiert.');
	process.exit(1);
}

const altClient = new MongoClient(DB_URI, { serverSelectionTimeoutMS: 15000 });
const neuClient = new MongoClient(DB_URI_NEU, { serverSelectionTimeoutMS: 15000 });
try {
	await kopiere(altClient.db(NAME), neuClient.db(NAME));
	console.log(`\nFertig: «${NAME}» ist vollständig kopiert. Die alte Datenbank ist unverändert.`);
} catch (fehler) {
	console.error(`FEHLER  ${ohneZugangsdaten(fehler.message)}`);
	process.exitCode = 1;
} finally {
	await altClient.close();
	await neuClient.close();
}
