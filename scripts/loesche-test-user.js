// Löscht Test-Konten (users) samt ihren Sessions und Import-Zählern aus MongoDB Atlas.
//
// Ausführen (im Projektordner):
//   node --env-file=.env scripts/loesche-test-user.js ap3-test@example.com ap3-test2@example.com
//
// Regeln:
//  - löscht nur die E-Mail-Adressen, die als Argumente übergeben werden
//  - nur Adressen mit @example.com oder @test.com (Schutz gegen Tippfehler bei echten Konten)
//  - gibt nie den Inhalt von DB_URI aus
//  - Sessions werden über die userId des gelöschten Users gefunden (sessions._id ist der Hash der Session-ID)

import { MongoClient } from 'mongodb';

const { DB_URI, DB_NAME = 'studydesk' } = process.env;
if (!DB_URI) {
	console.error('DB_URI fehlt – mit `node --env-file=.env …` starten.');
	process.exit(1);
}

const emails = process.argv.slice(2).map((e) => e.trim().toLowerCase());
if (emails.length === 0) {
	console.error('Keine E-Mail-Adresse angegeben.');
	process.exit(1);
}
const unsicher = emails.filter((e) => !/@(example\.com|test\.com)$/.test(e));
if (unsicher.length > 0) {
	console.error(
		`Nur Test-Adressen (@example.com, @test.com) erlaubt, abgelehnt: ${unsicher.join(', ')}`
	);
	process.exit(1);
}

const client = new MongoClient(DB_URI);
try {
	await client.connect();
	const db = client.db(DB_NAME);
	for (const email of emails) {
		const user = await db.collection('users').findOne({ email }, { projection: { _id: 1 } });
		if (!user) {
			console.log(`– ${email}: kein User gefunden`);
			continue;
		}
		// userId steht in sessions als String (wie in session.js gespeichert) – beide Varianten abdecken
		const sessions = await db
			.collection('sessions')
			.deleteMany({ $or: [{ userId: user._id }, { userId: String(user._id) }] });
		await db.collection('importe').deleteMany({ userId: String(user._id) });
		const users = await db.collection('users').deleteOne({ _id: user._id });
		console.log(
			`✓ ${email}: ${users.deletedCount} User, ${sessions.deletedCount} Session(s) gelöscht`
		);
	}
} catch (fehler) {
	// Fehlermeldung ohne Verbindungsdetails ausgeben
	console.error(
		'Fehler:',
		fehler.name,
		'–',
		String(fehler.message).replace(/mongodb(\+srv)?:\/\/\S+/g, '<DB_URI>')
	);
	process.exitCode = 1;
} finally {
	await client.close();
}
