import { MongoClient, ObjectId } from 'mongodb';
import { DB_URI, DB_NAME } from '$app/env/private';
import {
	STANDARD_ZEIT,
	STANDARD_PRIORITAET,
	STANDARD_STATUS,
	MAX_LEISTUNGSNACHWEISE
} from '#lib/konstanten.js';
import { vergleicheSemesterNeuesteZuerst } from '#lib/semester.js';
import { vergleicheNachFrist } from '#lib/datum.js';
import { loescheKonto } from '#lib/server/konto-loeschen.js';
import { timerDauerMs } from '#lib/lernzeit.js';

// Der einzige Ort mit Datenbankzugriff (siehe CLAUDE.md).
// Regeln, die für ALLE Funktionen gelten:
//  - Der erste Parameter ist immer die userId, und jede Abfrage filtert danach.
//    So sieht und ändert ein User nur seine eigenen Daten (US-03).
//  - Ungültige oder fremde IDs ergeben null (die Seite antwortet dann mit 404).
//  - Zurückgegeben werden normale Objekte, bei denen _id ein String ist.
//  - userId und moduleId werden als String gespeichert (nicht als ObjectId).

// ---------------------------------------------------------------------------
// Verbindung
// ---------------------------------------------------------------------------

// Die Verbindung wird erst beim ersten Zugriff aufgebaut (nicht beim Import),
// damit der Build ohne Datenbank läuft und ein Ausfall nur die Anfrage trifft.
//
// Gemerkt wird das PROMISE der Verbindung, nicht die fertige Datenbank:
// Kommen zwei Anfragen gleichzeitig, bekommen beide dasselbe Promise und es
// entsteht nur ein MongoClient. Schlägt der Aufbau fehl, wird das Promise
// verworfen, und die nächste Anfrage versucht es nochmals.
let dbPromise = null;

function holeDb() {
	if (!dbPromise) {
		dbPromise = verbinden().catch((fehler) => {
			dbPromise = null;
			throw fehler;
		});
	}
	return dbPromise;
}

async function verbinden() {
	const client = new MongoClient(DB_URI);
	try {
		const db = client.db(DB_NAME);
		// Ein client.connect() ist hier nicht nötig: Der Treiber verbindet sich
		// selbst beim ersten Befehl, hier also beim ersten createIndex.
		// Indizes anlegen (tut nichts, wenn es sie schon gibt), alle gleichzeitig (#78):
		await Promise.all([
			db.collection('users').createIndex({ email: 1 }, { unique: true }),
			// Kalender-Abo (D60): sparse, weil nur Konten mit Abo das Feld haben
			db.collection('users').createIndex({ icsToken: 1 }, { unique: true, sparse: true }),
			// TTL-Index: MongoDB löscht abgelaufene Sessions von selbst (etwa im Minutentakt)
			db.collection('sessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
			// Fast jede Abfrage filtert nach userId, die Termine oft zusätzlich nach Modul
			db.collection('modules').createIndex({ userId: 1 }),
			db.collection('deadlines').createIndex({ userId: 1, moduleId: 1 }),
			db.collection('lernzeiten').createIndex({ userId: 1, datum: -1 })
		]);
		return db;
	} catch (fehler) {
		await client.close();
		throw fehler;
	}
}

async function modules() {
	const db = await holeDb();
	return db.collection('modules');
}

async function deadlines() {
	const db = await holeDb();
	return db.collection('deadlines');
}

async function users() {
	const db = await holeDb();
	return db.collection('users');
}

async function sessions() {
	const db = await holeDb();
	return db.collection('sessions');
}

async function lernzeiten() {
	const db = await holeDb();
	return db.collection('lernzeiten');
}

async function importe() {
	const db = await holeDb();
	return db.collection('importe');
}

// ---------------------------------------------------------------------------
// Hilfsfunktionen
// ---------------------------------------------------------------------------

// Wandelt einen Text in eine ObjectId um; bei ungültigem Text null.
// Gültig sind nur 24 KLEINGESCHRIEBENE Hex-Zeichen, so wie ObjectId.toString() sie
// liefert. Grossgeschriebene IDs würden zwar von ObjectId erkannt, aber beim
// Textvergleich (z. B. moduleId bei den Abgaben) nichts finden. Die eigene Prüfung
// ist auch nötig, weil isValid() beliebige 12-Zeichen-Texte akzeptieren kann.
function alsObjectId(id) {
	if (typeof id !== 'string' || !/^[0-9a-f]{24}$/.test(id)) return null;
	return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

// Wandelt ein MongoDB-Dokument in ein normales Objekt um (_id als String).
function alsText(dokument) {
	if (!dokument) return null;
	return { ...dokument, _id: dokument._id.toString() };
}

// Die userId muss ein nicht-leerer Text sein. Sonst wäre das ein Programmierfehler
// (z. B. nicht angemeldet) – dann lieber abbrechen, als falsche Daten zu liefern.
function pruefeUserId(userId) {
	if (typeof userId !== 'string' || userId === '') {
		throw new Error('userId fehlt: DB-Funktionen brauchen einen angemeldeten User');
	}
}

// Übernimmt nur die erlaubten Felder. So kann niemand z. B. userId oder createdAt
// über ein manipuliertes Formular überschreiben.
function nurErlaubte(daten, felder) {
	const ergebnis = {};
	for (const feld of felder) {
		if (daten[feld] !== undefined) ergebnis[feld] = daten[feld];
	}
	return ergebnis;
}

const MODUL_FELDER = [
	'name',
	'kuerzel',
	'semester',
	'ects',
	'dozierende',
	'dozierendeEmail',
	'farbe',
	// Infos zum Modul (US-17); alten Modulen fehlen diese Felder, das ist erlaubt
	'sprache',
	'praesenz',
	'notizen',
	'leistungsnachweise'
];
// Felder eines nachgetragenen Moduls (US-31). `note` und `nurNote` stehen bewusst NICHT in
// MODUL_FELDER: So kann das Modul-Formular sie nie überschreiben.
const NOTEN_FELDER = ['name', 'ects', 'semester', 'note'];

// Nachgetragene Module (`nurNote`) sind nur auf der Noten-Seite zu sehen. Alle «normalen»
// Modul-Funktionen filtern sie weg; alten Modulen fehlt das Feld, sie passen weiterhin.
const OHNE_NACHTRAG = { nurNote: { $ne: true } };

const ABGABE_FELDER = [
	'moduleId',
	'titel',
	'typ',
	'datum',
	'zeit',
	'prioritaet',
	'status',
	'notiz',
	'ort',
	'bewertung',
	// gewichtung, note, bestanden: nur noch alte Werte, die Formulare schreiben sie nicht mehr (D68)
	'gewichtung',
	'note',
	'bestanden',
	'hinweis',
	// Präsenzpflicht Montag bis Freitag, `datum` ist dann der Freitag (D67)
	'ganzeWoche'
];

// `art` ('manuell' oder 'timer') steht nur beim Anlegen fest und lässt sich nicht ändern
const LERNZEIT_FELDER = ['moduleId', 'datum', 'minuten', 'notiz'];

// Gehört das Modul diesem User? (Schutz davor, eine Abgabe an ein fremdes Modul zu hängen)
async function modulGehoertUser(userId, moduleId) {
	const oid = alsObjectId(moduleId);
	if (!oid) return false;
	const sammlung = await modules();
	const treffer = await sammlung.findOne(
		{ _id: oid, userId, ...OHNE_NACHTRAG },
		{ projection: { _id: 1 } }
	);
	return treffer !== null;
}

// ---------------------------------------------------------------------------
// Users und Sessions (Anmeldung, D25)
// ---------------------------------------------------------------------------

// Diese Funktionen sind die Ausnahme von der Regel «erster Parameter ist die userId»:
// Sie gehören zur Anmeldung selbst, da gibt es noch keinen angemeldeten User.
// Der passwordHash verlässt db.js nur in getUserByEmail (für die Prüfung beim Login).

// E-Mail-Adressen werden immer klein geschrieben gespeichert und gesucht,
// sonst wären «Anna@x.ch» und «anna@x.ch» zwei verschiedene Konten.
function normalisiereEmail(email) {
	return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

// Legt einen User an und gibt { _id, name, email } zurück (ohne Hash).
// Ist die E-Mail schon vergeben, gibt es null: Dafür sorgt der Unique-Index auf
// users.email. Das ist sicherer als vorher nachzuschauen, denn zwei gleichzeitige
// Registrierungen würden beide «frei» sehen.
async function createUser({ name, email, passwordHash }) {
	const dokument = {
		name,
		email: normalisiereEmail(email),
		passwordHash,
		createdAt: new Date()
	};
	const sammlung = await users();
	try {
		const ergebnis = await sammlung.insertOne(dokument);
		return { _id: ergebnis.insertedId.toString(), name: dokument.name, email: dokument.email };
	} catch (fehler) {
		// 11000 = «duplicate key» von MongoDB
		if (fehler?.code === 11000) return null;
		throw fehler;
	}
}

// User mit dem Hash für die Passwortprüfung beim Login; null, wenn es die E-Mail nicht gibt.
// Ein Nicht-Text (z. B. ein Objekt aus einer manipulierten Anfrage) findet nichts.
async function getUserByEmail(email) {
	const normalisiert = normalisiereEmail(email);
	if (normalisiert === '') return null;
	const sammlung = await users();
	return alsText(await sammlung.findOne({ email: normalisiert }));
}

// User ohne Hash, z. B. für den Hook, der aus der Session den User lädt; null bei ungültiger ID
async function getUserById(id) {
	const oid = alsObjectId(id);
	if (!oid) return null;
	const sammlung = await users();
	// Ausgeschlossene Felder (Passwort-Hash, Abo-Token) kommen gar nicht erst aus der Datenbank
	const projection = { passwordHash: 0, icsToken: 0, timer: 0 };
	return alsText(await sammlung.findOne({ _id: oid }, { projection }));
}

// Legt eine Session an. `sessionHash` ist der SHA-256-Hash der Session-ID aus dem Cookie (D34);
// die echte ID steht nie in der Datenbank. Der Hash dient als _id.
// `angaben`: { passwortVersion, angemeldetBleiben } (siehe session.js)
async function createSession(sessionHash, userId, expiresAt, angaben) {
	pruefeUserId(userId);
	const dokument = { ...angaben, _id: sessionHash, userId, expiresAt };
	const sammlung = await sessions();
	await sammlung.insertOne(dokument);
	return dokument;
}

// Session oder null. Ob sie abgelaufen ist, prüft der Aufrufer (auth.js istAbgelaufen),
// weil der TTL-Index abgelaufene Sessions erst verzögert löscht.
async function getSession(sessionHash) {
	if (typeof sessionHash !== 'string' || sessionHash === '') return null;
	const sammlung = await sessions();
	return sammlung.findOne({ _id: sessionHash });
}

async function deleteSession(sessionHash) {
	if (typeof sessionHash !== 'string' || sessionHash === '') return;
	const sammlung = await sessions();
	await sammlung.deleteOne({ _id: sessionHash });
}

// ---------------------------------------------------------------------------
// Einstellungen: das eigene Konto ändern und löschen (D59)
// ---------------------------------------------------------------------------

async function updateUserName(userId, name) {
	pruefeUserId(userId);
	const oid = alsObjectId(userId);
	if (!oid) return;
	const sammlung = await users();
	await sammlung.updateOne({ _id: oid }, { $set: { name } });
}

// Ersetzt den Hash nur, wenn noch der geprüfte alte dort steht: Von zwei gleichzeitigen Wechseln
// gewinnt so nur einer. Die Passwort-Version macht alle früher angemeldeten Sessions ungültig.
// Gibt die neue Version zurück oder null, wenn sich der Hash inzwischen geändert hat.
async function updatePasswordHash(userId, alterHash, neuerHash) {
	pruefeUserId(userId);
	const oid = alsObjectId(userId);
	if (!oid) return null;
	const sammlung = await users();
	const geaendert = await sammlung.findOneAndUpdate(
		{ _id: oid, passwordHash: alterHash },
		{ $set: { passwordHash: neuerHash }, $inc: { passwortVersion: 1 } },
		{ returnDocument: 'after' }
	);
	return geaendert?.passwortVersion ?? null;
}

// Beendet alle Sessions des Users ausser der genannten (nach einem Passwortwechsel)
async function deleteOtherSessions(userId, behaltenerHash) {
	pruefeUserId(userId);
	const sammlung = await sessions();
	await sammlung.deleteMany({ userId, _id: { $ne: behaltenerHash } });
}

// Löscht das Konto samt allen Daten (Regel in konto-loeschen.js)
async function deleteUser(userId) {
	pruefeUserId(userId);
	const oid = alsObjectId(userId);
	if (!oid) return;
	await loescheKonto(await holeDb(), oid);
}

// ---------------------------------------------------------------------------
// Module
// ---------------------------------------------------------------------------

// Neuestes Semester zuerst, innerhalb des Semesters nach Name.
// Sortiert wird hier in JavaScript, weil MongoDB 'HS26' und 'FS27' nur als Text
// vergleicht (dann stünde HS26 vor FS27). Ein User hat nur wenige Module.
async function findeModule(abfrage) {
	const sammlung = await modules();
	const liste = await sammlung.find(abfrage).toArray();
	liste.sort(
		(a, b) =>
			vergleicheSemesterNeuesteZuerst(a.semester, b.semester) || a.name.localeCompare(b.name, 'de')
	);
	return liste.map(alsText);
}

// Die Module des Users ohne die nachgetragenen
async function getModules(userId) {
	pruefeUserId(userId);
	return findeModule({ userId, ...OHNE_NACHTRAG });
}

// Alle Module, auch die nachgetragenen (für den Notenschnitt)
async function getAlleModule(userId) {
	pruefeUserId(userId);
	return findeModule({ userId });
}

// Ein Modul oder null (ungültige, fremde oder nachgetragene ID)
async function getModule(userId, id) {
	pruefeUserId(userId);
	const oid = alsObjectId(id);
	if (!oid) return null;
	const sammlung = await modules();
	return alsText(await sammlung.findOne({ _id: oid, userId, ...OHNE_NACHTRAG }));
}

// Legt ein Modul an und gibt es zurück. `daten` kommt aus validierung.js.
async function createModule(userId, daten) {
	pruefeUserId(userId);
	const dokument = {
		...nurErlaubte(daten, MODUL_FELDER),
		userId,
		archived: false,
		createdAt: new Date()
	};
	const sammlung = await modules();
	const ergebnis = await sammlung.insertOne(dokument);
	return alsText({ ...dokument, _id: ergebnis.insertedId });
}

// Ändert ein Modul und gibt es zurück; null, wenn es nicht existiert oder nicht dem User gehört
async function updateModule(userId, id, daten) {
	pruefeUserId(userId);
	const oid = alsObjectId(id);
	if (!oid) return null;
	const felder = nurErlaubte(daten, MODUL_FELDER);
	// Ein leeres $set wäre für MongoDB ein Fehler; ohne Änderung gibt es nichts zu tun
	if (Object.keys(felder).length === 0) return getModule(userId, id);
	const sammlung = await modules();
	const geaendert = await sammlung.findOneAndUpdate(
		{ _id: oid, userId, ...OHNE_NACHTRAG },
		{ $set: felder },
		{ returnDocument: 'after' }
	);
	return alsText(geaendert);
}

// Wie viele Abgaben hängen an diesem Modul? (für die Rückfrage vor dem Löschen)
async function countDeadlinesOfModule(userId, moduleId) {
	pruefeUserId(userId);
	if (!alsObjectId(moduleId)) return 0;
	const sammlung = await deadlines();
	return sammlung.countDocuments({ userId, moduleId });
}

// Löscht das Modul MIT seinen Abgaben (Entscheid D30) und Lernsessions (D64) und gibt die Anzahl der
// gelöschten Abgaben zurück; null, wenn das Modul nicht existiert oder fremd ist.
// Die Abgaben werden zuerst gelöscht: Bricht es dazwischen ab, bleibt höchstens
// ein Modul ohne Abgaben übrig, aber nie Abgaben ohne Modul.
async function deleteModule(userId, id) {
	pruefeUserId(userId);
	const oid = alsObjectId(id);
	if (!oid) return null;
	const modulSammlung = await modules();
	const modul = await modulSammlung.findOne(
		{ _id: oid, userId, ...OHNE_NACHTRAG },
		{ projection: { _id: 1 } }
	);
	if (!modul) return null;
	const lernSammlung = await lernzeiten();
	await lernSammlung.deleteMany({ userId, moduleId: id });
	await aendereKonto(userId, { 'timer.moduleId': id }, { $unset: { timer: '' } });
	const abgabenSammlung = await deadlines();
	const abgaben = await abgabenSammlung.deleteMany({ userId, moduleId: id });
	await modulSammlung.deleteOne({ _id: oid, userId });
	// Zweiter Durchgang: Ein zweiter Tab kann gestoppt oder gestartet haben, solange es das Modul
	// noch gab. Ohne Transaktion bleibt nur ein sehr kleines Fenster.
	await lernSammlung.deleteMany({ userId, moduleId: id });
	await aendereKonto(userId, { 'timer.moduleId': id }, { $unset: { timer: '' } });
	return abgaben.deletedCount;
}

// ---------------------------------------------------------------------------
// Noten (US-31, US-32)
// ---------------------------------------------------------------------------

// Setzt oder löscht (note: '') die Endnote eines normalen Moduls. Nachgetragene ändert nur
// updateNotenModul, dort ist die Note Pflicht. Schreibt nur dieses eine Feld. Gibt das Modul zurück; null bei fremder oder ungültiger ID.
async function setzeModulNote(userId, id, note) {
	pruefeUserId(userId);
	const oid = alsObjectId(id);
	if (!oid) return null;
	const sammlung = await modules();
	const geaendert = await sammlung.findOneAndUpdate(
		{ _id: oid, userId, ...OHNE_NACHTRAG },
		{ $set: { note } },
		{ returnDocument: 'after' }
	);
	return alsText(geaendert);
}

// Note oder Ergebnis eines Leistungsnachweises (D68). Der Filter verlangt Position UND Name: Wurde
// die Liste inzwischen geändert, landet nichts bei der falschen Zeile. Gibt das Modul zurück; null bei
// fremder ID oder wenn der Nachweis nicht mehr an dieser Stelle steht.
async function setzeNachweisNote(userId, id, index, name, werte) {
	pruefeUserId(userId);
	const oid = alsObjectId(id);
	// index wird Teil des Feldnamens, darum nur ganze Zahlen im erlaubten Bereich
	const gueltig = Number.isInteger(index) && index >= 0 && index < MAX_LEISTUNGSNACHWEISE;
	if (!oid || !gueltig || typeof name !== 'string' || name === '') return null;
	const pfad = `leistungsnachweise.${index}`;
	const felder = {};
	for (const feld of ['note', 'bestanden']) {
		if (werte[feld] !== undefined) felder[`${pfad}.${feld}`] = werte[feld];
	}
	if (Object.keys(felder).length === 0) return null;
	const sammlung = await modules();
	const geaendert = await sammlung.findOneAndUpdate(
		{
			_id: oid,
			userId,
			...OHNE_NACHTRAG,
			[`${pfad}.name`]: name,
			// Eine Note passt nur zu «Note», ein Ergebnis nur zu «Pass/Fail»
			[`${pfad}.bewertung`]: werte.note !== undefined ? 'note' : 'passfail'
		},
		{ $set: felder },
		{ returnDocument: 'after' }
	);
	return alsText(geaendert);
}

// Trägt frühere Module eines Semesters nach und gibt die Anzahl zurück
async function createNotenModule(userId, semester, liste) {
	pruefeUserId(userId);
	// insertMany mit leerer Liste wäre für MongoDB ein Fehler
	if (liste.length === 0) return 0;
	const createdAt = new Date();
	const sammlung = await modules();
	const ergebnis = await sammlung.insertMany(
		liste.map((daten) => ({
			...nurErlaubte(daten, NOTEN_FELDER),
			semester,
			nurNote: true,
			userId,
			archived: false,
			createdAt
		}))
	);
	return ergebnis.insertedCount;
}

// Ein nachgetragenes Modul oder null. Normale Module bearbeitet man im Modul-Space.
async function getNotenModul(userId, id) {
	pruefeUserId(userId);
	const oid = alsObjectId(id);
	if (!oid) return null;
	const sammlung = await modules();
	return alsText(await sammlung.findOne({ _id: oid, userId, nurNote: true }));
}

async function updateNotenModul(userId, id, daten) {
	pruefeUserId(userId);
	const oid = alsObjectId(id);
	if (!oid) return null;
	const felder = nurErlaubte(daten, NOTEN_FELDER);
	if (Object.keys(felder).length === 0) return getNotenModul(userId, id);
	const sammlung = await modules();
	const geaendert = await sammlung.findOneAndUpdate(
		{ _id: oid, userId, nurNote: true },
		{ $set: felder },
		{ returnDocument: 'after' }
	);
	return alsText(geaendert);
}

// true, wenn gelöscht. Trifft nur nachgetragene Module: Diese haben nie Termine.
async function deleteNotenModul(userId, id) {
	pruefeUserId(userId);
	const oid = alsObjectId(id);
	if (!oid) return false;
	const sammlung = await modules();
	const ergebnis = await sammlung.deleteOne({ _id: oid, userId, nurNote: true });
	return ergebnis.deletedCount === 1;
}

// Die Einstellungen am Konto, die «Noten» und «Einstellungen» brauchen, in einer Abfrage.
// assessmentBis: z. B. 'FS26', '' ohne Angabe; minusGrenzen: null = Standard der ZHAW (D60);
// icsToken: null ohne Kalender-Abo
async function getKontoEinstellungen(userId) {
	pruefeUserId(userId);
	const oid = alsObjectId(userId);
	const sammlung = await users();
	const user = oid
		? await sammlung.findOne({ _id: oid }, { projection: { passwordHash: 0 } })
		: null;
	return {
		assessmentBis: user?.assessmentBis ?? '',
		minusGrenzen: {
			assessment: user?.minusGrenzen?.assessment ?? null,
			hauptstudium: user?.minusGrenzen?.hauptstudium ?? null
		},
		icsToken: user?.icsToken ?? null,
		wochenzielStunden: user?.wochenzielStunden ?? null
	};
}

// «Assessment bis und mit», eine Angabe pro User
async function getAssessmentBis(userId) {
	const { assessmentBis } = await getKontoEinstellungen(userId);
	return assessmentBis;
}

async function setzeMinusGrenzen(userId, { assessment, hauptstudium }) {
	pruefeUserId(userId);
	const oid = alsObjectId(userId);
	if (!oid) return;
	const sammlung = await users();
	await sammlung.updateOne({ _id: oid }, { $set: { minusGrenzen: { assessment, hauptstudium } } });
}

// Wochenziel der Lernzeit in Stunden; null = keines (D64)
async function setzeWochenziel(userId, wochenzielStunden) {
	pruefeUserId(userId);
	const oid = alsObjectId(userId);
	if (!oid) return;
	const sammlung = await users();
	await sammlung.updateOne({ _id: oid }, { $set: { wochenzielStunden } });
}

async function setzeAssessmentBis(userId, assessmentBis) {
	pruefeUserId(userId);
	const oid = alsObjectId(userId);
	if (!oid) return;
	const sammlung = await users();
	await sammlung.updateOne({ _id: oid }, { $set: { assessmentBis } });
}

// ---------------------------------------------------------------------------
// Kalender-Abo (D60)
// ---------------------------------------------------------------------------

// Der Token steht im Klartext am Konto, damit «Einstellungen» den Link wieder anzeigen kann. Ein
// Hash brächte nichts: Wer die Datenbank lesen kann, sieht die Termine ohnehin.

// Ändert das Konto des Users, aber nur, wenn `bedingung` zutrifft
async function aendereKonto(userId, bedingung, aenderung) {
	pruefeUserId(userId);
	const oid = alsObjectId(userId);
	if (!oid) return;
	const sammlung = await users();
	await sammlung.updateOne({ _id: oid, ...bedingung }, aenderung);
}

// Legt nur an, wenn noch keiner da ist: So ersetzt ein zweiter Tab keinen schon abonnierten Link
async function erstelleIcsToken(userId, token) {
	await aendereKonto(userId, { icsToken: { $exists: false } }, { $set: { icsToken: token } });
}

// Ersetzt nur einen vorhandenen: So belebt ein veralteter Tab kein beendetes Abo
async function erneuereIcsToken(userId, token) {
	await aendereKonto(userId, { icsToken: { $exists: true } }, { $set: { icsToken: token } });
}

async function loescheIcsToken(userId) {
	await aendereKonto(userId, {}, { $unset: { icsToken: '' } });
}

// Zu welchem Konto gehört der Link? Liefert nur die userId oder null. Wie die Anmeldung eine
// Ausnahme von «erster Parameter ist die userId»: Der Token IST hier der Ausweis.
async function getUserIdByIcsToken(token) {
	// Nur echte Token (32 Bytes in base64url) kommen in die Abfrage, nie Objekte oder leere Werte
	if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
	const sammlung = await users();
	const user = await sammlung.findOne({ icsToken: token }, { projection: { _id: 1 } });
	return user ? user._id.toString() : null;
}

// ---------------------------------------------------------------------------
// Abgaben (Collection «deadlines»)
// ---------------------------------------------------------------------------

// Abgaben des Users, nach Datum und Uhrzeit sortiert, ohne Termin am Ende.
// Sortiert wird in JavaScript, weil MongoDB den leeren Text vor jedes Datum stellt.
// Optionaler Filter: { moduleId, status }
async function getDeadlines(userId, filter = {}) {
	pruefeUserId(userId);
	const abfrage = { userId };
	if (filter.moduleId) abfrage.moduleId = String(filter.moduleId);
	if (filter.status) abfrage.status = String(filter.status);
	const sammlung = await deadlines();
	const liste = await sammlung.find(abfrage).toArray();
	return liste.sort(vergleicheNachFrist).map(alsText);
}

// Eine Abgabe oder null (ungültige oder fremde ID)
async function getDeadline(userId, id) {
	pruefeUserId(userId);
	const oid = alsObjectId(id);
	if (!oid) return null;
	const sammlung = await deadlines();
	return alsText(await sammlung.findOne({ _id: oid, userId }));
}

// Baut das Dokument einer neuen Abgabe: Standardwerte, erlaubte Felder, Besitzer und Zeitstempel
function neueAbgabe(userId, daten) {
	const jetzt = new Date();
	return {
		zeit: STANDARD_ZEIT,
		prioritaet: STANDARD_PRIORITAET,
		status: STANDARD_STATUS,
		notiz: '',
		...nurErlaubte(daten, ABGABE_FELDER),
		userId,
		createdAt: jetzt,
		updatedAt: jetzt
	};
}

// Legt eine Abgabe an und gibt sie zurück; null, wenn das Modul nicht dem User gehört.
async function createDeadline(userId, daten) {
	pruefeUserId(userId);
	if (!(await modulGehoertUser(userId, daten.moduleId))) return null;
	const dokument = neueAbgabe(userId, daten);
	const sammlung = await deadlines();
	const ergebnis = await sammlung.insertOne(dokument);
	return alsText({ ...dokument, _id: ergebnis.insertedId });
}

// Legt mehrere Abgaben im selben Modul an (PDF-Import) und gibt die Anzahl zurück;
// null, wenn das Modul nicht dem User gehört. Die moduleId gilt für alle, auch wenn in der Liste
// eine andere steht: So kommt keine Abgabe in ein ungeprüftes Modul.
async function createDeadlines(userId, moduleId, liste) {
	pruefeUserId(userId);
	if (!(await modulGehoertUser(userId, moduleId))) return null;
	// insertMany mit leerer Liste wäre für MongoDB ein Fehler
	if (liste.length === 0) return 0;
	const sammlung = await deadlines();
	const ergebnis = await sammlung.insertMany(
		liste.map((daten) => neueAbgabe(userId, { ...daten, moduleId }))
	);
	return ergebnis.insertedCount;
}

// Ändert eine Abgabe (auch nur einzelne Felder, z. B. { status: 'erledigt' }).
// Gibt die Abgabe zurück; null bei fremder ID oder fremdem Modul.
async function updateDeadline(userId, id, daten) {
	pruefeUserId(userId);
	const oid = alsObjectId(id);
	if (!oid) return null;
	const felder = nurErlaubte(daten, ABGABE_FELDER);
	if (felder.moduleId !== undefined && !(await modulGehoertUser(userId, felder.moduleId))) {
		return null;
	}
	const sammlung = await deadlines();
	const geaendert = await sammlung.findOneAndUpdate(
		{ _id: oid, userId },
		{ $set: { ...felder, updatedAt: new Date() } },
		{ returnDocument: 'after' }
	);
	return alsText(geaendert);
}

// Löscht eine Abgabe; true, wenn sie gelöscht wurde, false bei ungültiger oder fremder ID
async function deleteDeadline(userId, id) {
	pruefeUserId(userId);
	const oid = alsObjectId(id);
	if (!oid) return false;
	const sammlung = await deadlines();
	const ergebnis = await sammlung.deleteOne({ _id: oid, userId });
	return ergebnis.deletedCount === 1;
}

// ---------------------------------------------------------------------------
// Lernzeiten (Collection «lernzeiten», US-34, D64)
// ---------------------------------------------------------------------------

// Alle Sessions des Users; sortiert werden sie in lernzeit.js
async function getLernzeiten(userId) {
	pruefeUserId(userId);
	const sammlung = await lernzeiten();
	return (await sammlung.find({ userId }).toArray()).map(alsText);
}

async function getLernzeit(userId, id) {
	pruefeUserId(userId);
	const oid = alsObjectId(id);
	if (!oid) return null;
	const sammlung = await lernzeiten();
	return alsText(await sammlung.findOne({ _id: oid, userId }));
}

// Legt eine Session an und gibt sie zurück; null, wenn das Modul nicht dem User gehört
async function createLernzeit(userId, daten) {
	pruefeUserId(userId);
	if (!(await modulGehoertUser(userId, daten.moduleId))) return null;
	const dokument = {
		notiz: '',
		...nurErlaubte(daten, LERNZEIT_FELDER),
		art: daten.art === 'timer' ? 'timer' : 'manuell',
		userId,
		createdAt: new Date()
	};
	const sammlung = await lernzeiten();
	const ergebnis = await sammlung.insertOne(dokument);
	return alsText({ ...dokument, _id: ergebnis.insertedId });
}

// Gibt die geänderte Session zurück; null bei fremder ID oder fremdem Modul
async function updateLernzeit(userId, id, daten) {
	pruefeUserId(userId);
	const oid = alsObjectId(id);
	if (!oid) return null;
	const felder = nurErlaubte(daten, LERNZEIT_FELDER);
	if (felder.moduleId !== undefined && !(await modulGehoertUser(userId, felder.moduleId))) {
		return null;
	}
	if (Object.keys(felder).length === 0) return getLernzeit(userId, id);
	const sammlung = await lernzeiten();
	const geaendert = await sammlung.findOneAndUpdate(
		{ _id: oid, userId },
		{ $set: felder },
		{ returnDocument: 'after' }
	);
	return alsText(geaendert);
}

async function deleteLernzeit(userId, id) {
	pruefeUserId(userId);
	const oid = alsObjectId(id);
	if (!oid) return false;
	const sammlung = await lernzeiten();
	const ergebnis = await sammlung.deleteOne({ _id: oid, userId });
	return ergebnis.deletedCount === 1;
}

// Für die Rückfrage vor dem Löschen eines Moduls
async function countLernzeitenOfModule(userId, moduleId) {
	pruefeUserId(userId);
	if (!alsObjectId(moduleId)) return 0;
	const sammlung = await lernzeiten();
	return sammlung.countDocuments({ userId, moduleId });
}

// ---------------------------------------------------------------------------
// Lern-Timer (US-33, D64)
// ---------------------------------------------------------------------------

// Der laufende Timer steht als Feld `timer` am Konto, so kann es nur einen geben:
// { id, moduleId, gestartetAm, laeuftSeit (null = pausiert), bisherMs }
// Jede Änderung nennt die `id`: Ein alter Tab trifft keinen später gestarteten Timer.

async function getTimer(userId) {
	pruefeUserId(userId);
	const oid = alsObjectId(userId);
	if (!oid) return null;
	const sammlung = await users();
	const user = await sammlung.findOne({ _id: oid }, { projection: { timer: 1 } });
	return user?.timer ?? null;
}

// false, wenn schon einer läuft oder das Modul nicht dem User gehört. Prüfen und Anlegen passieren
// in EINEM Befehl, zwei gleichzeitige Klicks starten also nur einen.
async function starteTimer(userId, moduleId, jetzt = new Date()) {
	pruefeUserId(userId);
	const oid = alsObjectId(userId);
	if (!oid || !(await modulGehoertUser(userId, moduleId))) return false;
	const id = new ObjectId().toString();
	const timer = { id, moduleId, gestartetAm: jetzt, laeuftSeit: jetzt, bisherMs: 0 };
	const sammlung = await users();
	const vorher = await sammlung.findOneAndUpdate(
		{ _id: oid, timer: { $exists: false } },
		{ $set: { timer } }
	);
	return vorher !== null;
}

// Ohne echte id würde der Filter 'timer.id': null auch Konten OHNE Timer treffen
function istTimerId(timerId) {
	return typeof timerId === 'string' && timerId !== '';
}

async function pausiereTimer(userId, timerId, jetzt = new Date()) {
	if (!istTimerId(timerId)) return;
	const timer = await getTimer(userId);
	if (timer?.id !== timerId || !timer.laeuftSeit) return;
	// `laeuftSeit` in der Bedingung: Dieselbe Strecke wird nie zweimal gezählt
	await aendereKonto(
		userId,
		{ 'timer.id': timerId, 'timer.laeuftSeit': timer.laeuftSeit },
		{
			$set: {
				'timer.bisherMs': timerDauerMs(timer, jetzt),
				'timer.laeuftSeit': null
			}
		}
	);
}

async function setzeTimerFort(userId, timerId, jetzt = new Date()) {
	pruefeUserId(userId);
	if (!istTimerId(timerId)) return;
	await aendereKonto(
		userId,
		{ 'timer.id': timerId, 'timer.laeuftSeit': null },
		{ $set: { 'timer.laeuftSeit': jetzt } }
	);
}

// Entfernt den Timer und gibt ihn zurück; null, wenn er schon weg ist. So bekommt ihn bei einem
// Doppelklick nur eine Anfrage.
async function nimmTimer(userId, timerId) {
	pruefeUserId(userId);
	const oid = alsObjectId(userId);
	if (!oid || typeof timerId !== 'string') return null;
	const sammlung = await users();
	const vorher = await sammlung.findOneAndUpdate(
		{ _id: oid, 'timer.id': timerId },
		{ $unset: { timer: '' } },
		{ returnDocument: 'before' }
	);
	return vorher?.timer ?? null;
}

// Legt einen genommenen Timer zurück, falls inzwischen kein neuer läuft
async function setzeTimerZurueck(userId, timer) {
	await aendereKonto(userId, { timer: { $exists: false } }, { $set: { timer } });
}

// ---------------------------------------------------------------------------
// Zähler für den PDF-Import (Collection «importe», D47)
// ---------------------------------------------------------------------------

// Pro Konto und Monat gibt es ein Dokument mit `anzahl`, dazu eines pro Monat über alle Konten.
// (Bis D67 zählte das Konto pro Semester; diese alten Dokumente bleiben unbenutzt liegen.)
// Das Monatsdokument ist die einzige Ausnahme von «jede Abfrage filtert nach userId»: Es gehört
// niemandem und enthält nur eine Zahl.
function kontoZaehlerId(userId, monat) {
	return `konto:${userId}:${monat}`;
}

function monatsZaehlerId(monat) {
	return `monat:${monat}`;
}

// Zählt um eins hoch, aber nur unter dem Limit; true, wenn es geklappt hat.
// Prüfen und Hochzählen passieren in EINEM Befehl (findOneAndUpdate). Mit «zuerst lesen, dann
// schreiben» könnten zwei gleichzeitige Klicks beide «19 von 20» lesen und das Limit umgehen.
async function zaehleHoch(id, felder, limit) {
	const sammlung = await importe();
	try {
		// Beim ersten Mal den Zähler anlegen; gibt es ihn schon, ändert sich nichts
		await sammlung.updateOne(
			{ _id: id },
			{ $setOnInsert: { ...felder, anzahl: 0 } },
			{ upsert: true }
		);
	} catch (fehler) {
		// 11000: Eine gleichzeitige Anfrage hat den Zähler eben angelegt – das ist in Ordnung
		if (fehler?.code !== 11000) throw fehler;
	}
	const treffer = await sammlung.findOneAndUpdate(
		{ _id: id, anzahl: { $lt: limit } },
		{ $inc: { anzahl: 1 } }
	);
	return treffer !== null;
}

async function zaehleZurueck(id) {
	const sammlung = await importe();
	await sammlung.updateOne({ _id: id, anzahl: { $gt: 0 } }, { $inc: { anzahl: -1 } });
}

// Reserviert einen Import, BEVOR die KI aufgerufen wird. Gibt null zurück, wenn es geklappt hat,
// sonst den Grund: 'limit-konto' oder 'limit-monat'.
async function reserviereImport(userId, { monat, limitKonto, limitMonat }) {
	pruefeUserId(userId);
	const kontoId = kontoZaehlerId(userId, monat);
	if (!(await zaehleHoch(kontoId, { userId, monat }, limitKonto))) return 'limit-konto';
	if (!(await zaehleHoch(monatsZaehlerId(monat), { monat }, limitMonat))) {
		await zaehleZurueck(kontoId);
		return 'limit-monat';
	}
	return null;
}

// Macht eine Reservierung rückgängig, wenn der Versuch nichts gekostet hat
async function gibImportZurueck(userId, { monat }) {
	pruefeUserId(userId);
	await zaehleZurueck(kontoZaehlerId(userId, monat));
	await zaehleZurueck(monatsZaehlerId(monat));
}

// Wie viele Importe hat der User in diesem Monat schon gebraucht?
async function countImporte(userId, monat) {
	pruefeUserId(userId);
	const sammlung = await importe();
	const zaehler = await sammlung.findOne({ _id: kontoZaehlerId(userId, monat), userId });
	return zaehler?.anzahl ?? 0;
}

export default {
	createUser,
	getUserByEmail,
	getUserById,
	createSession,
	getSession,
	deleteSession,
	updateUserName,
	updatePasswordHash,
	deleteOtherSessions,
	deleteUser,
	getModules,
	getModule,
	createModule,
	updateModule,
	deleteModule,
	countDeadlinesOfModule,
	getAlleModule,
	setzeModulNote,
	setzeNachweisNote,
	createNotenModule,
	getNotenModul,
	updateNotenModul,
	deleteNotenModul,
	getAssessmentBis,
	setzeAssessmentBis,
	getKontoEinstellungen,
	setzeMinusGrenzen,
	setzeWochenziel,
	erstelleIcsToken,
	erneuereIcsToken,
	loescheIcsToken,
	getUserIdByIcsToken,
	getDeadlines,
	getDeadline,
	createDeadline,
	createDeadlines,
	updateDeadline,
	deleteDeadline,
	getLernzeiten,
	getLernzeit,
	createLernzeit,
	updateLernzeit,
	deleteLernzeit,
	countLernzeitenOfModule,
	getTimer,
	starteTimer,
	pausiereTimer,
	setzeTimerFort,
	nimmTimer,
	setzeTimerZurueck,
	reserviereImport,
	gibImportZurueck,
	countImporte
};
