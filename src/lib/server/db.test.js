import { describe, it, expect, beforeEach, vi } from 'vitest';

// Diese Tests laufen OHNE echte Datenbank: MongoClient wird durch eine kleine
// Fake-Datenbank im Speicher ersetzt. Geprüft wird die Logik von db.js
// (userId-Filter, ungültige IDs, Löschen mit Abgaben), nicht MongoDB selbst.
//
// So funktioniert der Trick:
//  - vi.mock('mongodb', ...) ersetzt das Paket «mongodb», BEVOR db.js es importiert.
//    Darum wird db.js weiter unten erst mit `await import(...)` geladen (nicht oben
//    mit `import`, das würde zuerst ausgeführt).
//  - vi.hoisted(...) legt die gemeinsamen Daten (fake) so früh an, dass die
//    Mock-Funktionen sie benutzen können.
//  - Die FakeCollection kann nur, was db.js braucht (gleiche Felder vergleichen,
//    einfügen, ändern, löschen, zählen, sortieren).

const fake = vi.hoisted(() => ({
	speicher: {}, // Collection-Name → Liste von Dokumenten
	verbindungen: 0 // wie oft ein MongoClient erzeugt wurde
}));

vi.mock('$app/env/private', () => ({ DB_URI: 'mongodb://fake', DB_NAME: 'test' }));

vi.mock('mongodb', async (importOriginal) => {
	const echt = await importOriginal();

	// Gleichheit wie bei MongoDB-Filtern; ObjectId und Text werden gleich behandelt.
	// Dazu «kleiner als» und «grösser als» für die Import-Zähler.
	const lies = (dokument, pfad) => pfad.split('.').reduce((teil, name) => teil?.[name], dokument);

	const passt = (dokument, filter) =>
		Object.entries(filter).every(([feld, wert]) => {
			if (feld.includes('.')) {
				// Wie MongoDB: null und undefined im Filter treffen auch ein fehlendes Feld
				if (wert == null) return lies(dokument, feld) == null;
				return String(lies(dokument, feld)) === String(wert);
			}
			if (wert?.$lt !== undefined) return dokument[feld] < wert.$lt;
			if (wert?.$gt !== undefined) return dokument[feld] > wert.$gt;
			if (wert?.$ne !== undefined) return dokument[feld] !== wert.$ne;
			if (wert?.$exists !== undefined) return (dokument[feld] !== undefined) === wert.$exists;
			return String(dokument[feld]) === String(wert);
		});

	const aendere = (dokument, { $set = {}, $inc = {}, $unset = {} }) => {
		for (const [pfad, wert] of Object.entries($set)) {
			const namen = pfad.split('.');
			const letzter = namen.pop();
			// Verschachtelte Objekte kopieren, damit früher gelesene Dokumente unverändert bleiben
			let ziel = dokument;
			for (const name of namen) {
				// Listen bleiben Listen (leistungsnachweise.0.note)
				ziel = ziel[name] = Array.isArray(ziel[name]) ? [...ziel[name]] : { ...ziel[name] };
			}
			ziel[letzter] = wert;
		}
		for (const feld of Object.keys($unset)) delete dokument[feld];
		for (const [feld, wert] of Object.entries($inc)) dokument[feld] = (dokument[feld] ?? 0) + wert;
	};

	class FakeCollection {
		constructor(name) {
			this.name = name;
			fake.speicher[name] ??= [];
		}
		get liste() {
			return fake.speicher[this.name];
		}
		async createIndex() {}
		async findOne(filter, optionen = {}) {
			const treffer = this.liste.find((d) => passt(d, filter));
			if (!treffer) return null;
			const kopie = { ...treffer };
			// Nur der Ausschluss { feld: 0 } wird nachgebaut (db.js braucht ihn für passwordHash)
			for (const [feld, wert] of Object.entries(optionen.projection ?? {})) {
				if (wert === 0) delete kopie[feld];
			}
			return kopie;
		}
		find(filter) {
			let treffer = this.liste.filter((d) => passt(d, filter)).map((d) => ({ ...d }));
			return {
				sort(sortierung) {
					treffer.sort((a, b) => {
						for (const [feld, richtung] of Object.entries(sortierung)) {
							if (a[feld] < b[feld]) return -richtung;
							if (a[feld] > b[feld]) return richtung;
						}
						return 0;
					});
					return this;
				},
				async toArray() {
					return treffer;
				}
			};
		}
		async insertOne(dokument) {
			// Wie der Unique-Index auf users.email: doppelte E-Mail → Fehler 11000
			if (this.name === 'users' && this.liste.some((d) => d.email === dokument.email)) {
				throw Object.assign(new Error('E11000 duplicate key'), { code: 11000 });
			}
			// Sessions bringen ihre _id (den Hash) selbst mit, alle anderen bekommen eine neue
			const _id = dokument._id ?? new echt.ObjectId();
			this.liste.push({ ...dokument, _id });
			return { insertedId: _id };
		}
		async findOneAndUpdate(filter, aenderung, optionen = {}) {
			const treffer = this.liste.find((d) => passt(d, filter));
			if (!treffer) return null;
			const vorher = { ...treffer };
			aendere(treffer, aenderung);
			return optionen.returnDocument === 'before' ? vorher : { ...treffer };
		}
		async updateOne(filter, aenderung, { upsert = false } = {}) {
			const treffer = this.liste.find((d) => passt(d, filter));
			if (treffer) aendere(treffer, aenderung);
			else if (upsert) this.liste.push({ ...filter, ...aenderung.$setOnInsert });
		}
		async insertMany(dokumente) {
			if (dokumente.length === 0) throw new Error('Invalid BulkOperation, Batch cannot be empty');
			for (const dokument of dokumente) await this.insertOne(dokument);
			return { insertedCount: dokumente.length };
		}
		async deleteOne(filter) {
			const index = this.liste.findIndex((d) => passt(d, filter));
			if (index >= 0) this.liste.splice(index, 1);
			return { deletedCount: index >= 0 ? 1 : 0 };
		}
		async deleteMany(filter) {
			const vorher = this.liste.length;
			fake.speicher[this.name] = this.liste.filter((d) => !passt(d, filter));
			return { deletedCount: vorher - fake.speicher[this.name].length };
		}
		async countDocuments(filter) {
			return this.liste.filter((d) => passt(d, filter)).length;
		}
	}

	class FakeClient {
		constructor() {
			fake.verbindungen += 1;
		}
		db() {
			return { collection: (name) => new FakeCollection(name) };
		}
		async close() {}
	}

	return { ...echt, MongoClient: FakeClient };
});

const { default: db } = await import('./db.js');

const modulDaten = {
	name: 'Prototyping',
	kuerzel: 'PT',
	semester: 'HS26',
	ects: 6,
	farbe: '#3b82f6'
};

// Legt für einen User ein Modul an und gibt es zurück
const neuesModul = (userId, daten = {}) => db.createModule(userId, { ...modulDaten, ...daten });

describe('db.js', () => {
	beforeEach(() => {
		fake.speicher = {};
	});

	it('baut beim Import noch keine Verbindung auf', () => {
		// (Der Zähler wird in diesem Testfile erst durch spätere Tests erhöht.)
		expect(fake.verbindungen).toBe(0);
	});

	describe('userId', () => {
		it('wird verlangt: ohne gültige userId bricht jede Funktion ab', async () => {
			await expect(db.getModules(undefined)).rejects.toThrow('userId');
			await expect(db.getModules('')).rejects.toThrow('userId');
			await expect(db.getDeadlines(null)).rejects.toThrow('userId');
			// Ein Objekt als userId wäre eine Einschleusung wie { $ne: '' } → wird abgelehnt
			await expect(db.getModules({ $ne: '' })).rejects.toThrow('userId');
		});
	});

	describe('Module', () => {
		it('createModule gibt das Modul mit _id als Text zurück und setzt userId', async () => {
			const modul = await neuesModul('anna');
			expect(typeof modul._id).toBe('string');
			expect(modul).toMatchObject({ ...modulDaten, userId: 'anna', archived: false });
		});

		it('createModule ignoriert eine mitgeschickte userId', async () => {
			const modul = await neuesModul('anna', { userId: 'hacker', archived: true });
			expect(modul.userId).toBe('anna');
			expect(modul.archived).toBe(false);
		});

		it('getModules liefert nur die Module des Users', async () => {
			await neuesModul('anna', { name: 'A' });
			await neuesModul('ben', { name: 'B' });
			const liste = await db.getModules('anna');
			expect(liste.map((m) => m.name)).toEqual(['A']);
		});

		it('getModules sortiert nach Semester (neuestes zuerst), dann nach Name', async () => {
			await neuesModul('anna', { name: 'Datenbanken', semester: 'HS26' });
			await neuesModul('anna', { name: 'Analysis', semester: 'FS26' });
			await neuesModul('anna', { name: 'Webentwicklung', semester: 'FS27' });
			await neuesModul('anna', { name: 'Ökonomie', semester: 'HS26' });
			await neuesModul('anna', { name: 'Algorithmen', semester: 'HS26' });

			const liste = await db.getModules('anna');
			expect(liste.map((m) => `${m.semester} ${m.name}`)).toEqual([
				'FS27 Webentwicklung',
				'HS26 Algorithmen',
				'HS26 Datenbanken',
				'HS26 Ökonomie',
				'FS26 Analysis'
			]);
		});

		it('getModule gibt null bei fremdem Modul zurück', async () => {
			const modul = await neuesModul('anna');
			expect(await db.getModule('anna', modul._id)).not.toBeNull();
			expect(await db.getModule('ben', modul._id)).toBeNull();
		});

		it('gibt bei ungültigen IDs null zurück statt abzustürzen', async () => {
			expect(await db.getModule('anna', 'abc')).toBeNull();
			expect(await db.getModule('anna', '')).toBeNull();
			expect(await db.getModule('anna', undefined)).toBeNull();
			expect(await db.getModule('anna', { $ne: null })).toBeNull();
			// Genau 12 Zeichen: wäre als ObjectId «gültig», ist aber keine echte ID
			expect(await db.getModule('anna', 'aaaaaaaaaaaa')).toBeNull();
			expect(await db.updateModule('anna', 'abc', { name: 'x' })).toBeNull();
			expect(await db.deleteModule('anna', 'abc')).toBeNull();
		});

		it('updateModule ändert das eigene Modul, ein fremdes nicht', async () => {
			const modul = await neuesModul('anna');
			const geaendert = await db.updateModule('anna', modul._id, { name: 'Neu' });
			expect(geaendert.name).toBe('Neu');

			expect(await db.updateModule('ben', modul._id, { name: 'Gehackt' })).toBeNull();
			expect((await db.getModule('anna', modul._id)).name).toBe('Neu');
		});

		it('updateModule ohne erlaubte Felder ändert nichts und gibt das Modul zurück', async () => {
			const modul = await neuesModul('anna');
			expect(await db.updateModule('anna', modul._id, {})).toMatchObject({ name: 'Prototyping' });
			expect(await db.updateModule('ben', modul._id, {})).toBeNull();
		});

		it('updateModule kann userId nicht überschreiben', async () => {
			const modul = await neuesModul('anna');
			const geaendert = await db.updateModule('anna', modul._id, { userId: 'ben' });
			expect(geaendert.userId).toBe('anna');
		});
	});

	describe('Abgaben', () => {
		const abgabeDaten = (moduleId, daten = {}) => ({
			moduleId,
			titel: 'Zwischenabgabe',
			typ: 'abgabe',
			datum: '2026-12-13',
			...daten
		});

		it('createDeadline setzt Standardwerte und gibt _id als Text zurück', async () => {
			const modul = await neuesModul('anna');
			const abgabe = await db.createDeadline('anna', abgabeDaten(modul._id));
			expect(typeof abgabe._id).toBe('string');
			expect(abgabe).toMatchObject({
				userId: 'anna',
				zeit: '23:59',
				prioritaet: 'mittel',
				status: 'offen',
				notiz: ''
			});
		});

		it('createDeadline gibt null zurück, wenn das Modul einem anderen User gehört', async () => {
			const fremdesModul = await neuesModul('ben');
			expect(await db.createDeadline('anna', abgabeDaten(fremdesModul._id))).toBeNull();
			expect(await db.createDeadline('anna', abgabeDaten('abc'))).toBeNull();
			expect(await db.getDeadlines('anna')).toEqual([]);
		});

		it('getDeadlines sortiert nach Datum und Uhrzeit und filtert nach User', async () => {
			const modul = await neuesModul('anna');
			const fremd = await neuesModul('ben');
			await db.createDeadline('anna', abgabeDaten(modul._id, { titel: 'C', datum: '2026-12-14' }));
			await db.createDeadline(
				'anna',
				abgabeDaten(modul._id, { titel: 'B', datum: '2026-12-13', zeit: '18:00' })
			);
			await db.createDeadline(
				'anna',
				abgabeDaten(modul._id, { titel: 'A', datum: '2026-12-13', zeit: '09:00' })
			);
			await db.createDeadline('ben', abgabeDaten(fremd._id, { titel: 'X' }));

			const liste = await db.getDeadlines('anna');
			expect(liste.map((a) => a.titel)).toEqual(['A', 'B', 'C']);
		});

		it('getDeadlines stellt Abgaben ohne Termin ans Ende', async () => {
			const modul = await neuesModul('anna');
			await db.createDeadline(
				'anna',
				abgabeDaten(modul._id, { titel: 'offen', datum: '', zeit: '' })
			);
			await db.createDeadline('anna', abgabeDaten(modul._id, { titel: 'datiert' }));

			const liste = await db.getDeadlines('anna');
			expect(liste.map((a) => a.titel)).toEqual(['datiert', 'offen']);
			expect(liste[1]).toMatchObject({ datum: '', zeit: '' });
		});

		it('getDeadlines filtert nach Status und Modul', async () => {
			const m1 = await neuesModul('anna');
			const m2 = await neuesModul('anna', { kuerzel: 'DB' });
			await db.createDeadline('anna', abgabeDaten(m1._id, { titel: 'eins' }));
			await db.createDeadline('anna', abgabeDaten(m2._id, { titel: 'zwei', status: 'erledigt' }));

			expect((await db.getDeadlines('anna', { status: 'erledigt' })).map((a) => a.titel)).toEqual([
				'zwei'
			]);
			expect((await db.getDeadlines('anna', { moduleId: m1._id })).map((a) => a.titel)).toEqual([
				'eins'
			]);
		});

		it('getDeadline gibt null bei fremder oder ungültiger ID zurück', async () => {
			const modul = await neuesModul('anna');
			const abgabe = await db.createDeadline('anna', abgabeDaten(modul._id));
			expect(await db.getDeadline('anna', abgabe._id)).not.toBeNull();
			expect(await db.getDeadline('ben', abgabe._id)).toBeNull();
			expect(await db.getDeadline('anna', 'abc')).toBeNull();
		});

		it('updateDeadline ändert nur einzelne Felder (z. B. den Status)', async () => {
			const modul = await neuesModul('anna');
			const abgabe = await db.createDeadline('anna', abgabeDaten(modul._id));
			const geaendert = await db.updateDeadline('anna', abgabe._id, { status: 'erledigt' });
			expect(geaendert).toMatchObject({
				status: 'erledigt',
				titel: 'Zwischenabgabe',
				userId: 'anna'
			});
		});

		it('updateDeadline ändert keine fremde Abgabe und hängt sie nicht an ein fremdes Modul', async () => {
			const modul = await neuesModul('anna');
			const fremdesModul = await neuesModul('ben');
			const abgabe = await db.createDeadline('anna', abgabeDaten(modul._id));

			expect(await db.updateDeadline('ben', abgabe._id, { titel: 'Gehackt' })).toBeNull();
			expect(
				await db.updateDeadline('anna', abgabe._id, { moduleId: fremdesModul._id })
			).toBeNull();
			expect(await db.updateDeadline('anna', abgabe._id, { userId: 'ben' })).toMatchObject({
				userId: 'anna'
			});
			expect((await db.getDeadline('anna', abgabe._id)).moduleId).toBe(modul._id);
		});

		it('deleteDeadline: true bei Erfolg, false bei fremder oder ungültiger ID', async () => {
			const modul = await neuesModul('anna');
			const abgabe = await db.createDeadline('anna', abgabeDaten(modul._id));
			expect(await db.deleteDeadline('ben', abgabe._id)).toBe(false);
			expect(await db.deleteDeadline('anna', 'abc')).toBe(false);
			expect(await db.deleteDeadline('anna', abgabe._id)).toBe(true);
			expect(await db.getDeadlines('anna')).toEqual([]);
		});
	});

	describe('IDs in Grossbuchstaben', () => {
		// MongoDB-IDs sind kleingeschriebener Hex-Text. Eine grossgeschriebene ID ist
		// ungültig (null); sonst fände ObjectId das Modul, der Textvergleich bei den
		// Abgaben aber nicht → Abgaben ohne Modul blieben übrig.
		it('werden wie ungültige IDs behandelt', async () => {
			const modul = await neuesModul('anna');
			const gross = modul._id.toUpperCase();
			await db.createDeadline('anna', {
				moduleId: modul._id,
				titel: 'T',
				typ: 'abgabe',
				datum: '2026-12-13'
			});

			expect(await db.getModule('anna', gross)).toBeNull();
			expect(await db.deleteModule('anna', gross)).toBeNull();
			expect(await db.countDeadlinesOfModule('anna', gross)).toBe(0);
			expect(
				await db.createDeadline('anna', {
					moduleId: gross,
					titel: 'T',
					typ: 'abgabe',
					datum: '2026-12-13'
				})
			).toBeNull();
			// Modul und Abgabe sind unverändert da
			expect(await db.getModule('anna', modul._id)).not.toBeNull();
			expect(await db.getDeadlines('anna')).toHaveLength(1);
		});
	});

	describe('Modul löschen', () => {
		it('löscht das Modul mit seinen Abgaben und gibt deren Anzahl zurück', async () => {
			const m1 = await neuesModul('anna');
			const m2 = await neuesModul('anna', { kuerzel: 'DB' });
			const abgabe = (moduleId) => ({ moduleId, titel: 'T', typ: 'abgabe', datum: '2026-12-13' });
			await db.createDeadline('anna', abgabe(m1._id));
			await db.createDeadline('anna', abgabe(m1._id));
			await db.createDeadline('anna', abgabe(m2._id));

			expect(await db.countDeadlinesOfModule('anna', m1._id)).toBe(2);
			expect(await db.deleteModule('anna', m1._id)).toBe(2);

			expect(await db.getModule('anna', m1._id)).toBeNull();
			expect(await db.getDeadlines('anna')).toHaveLength(1); // die Abgabe des anderen Moduls bleibt
		});

		it('ein Modul ohne Abgaben ergibt 0 (nicht null)', async () => {
			const modul = await neuesModul('anna');
			expect(await db.deleteModule('anna', modul._id)).toBe(0);
		});

		it('ein fremdes Modul wird nicht gelöscht (null), die Abgaben bleiben', async () => {
			const modul = await neuesModul('anna');
			await db.createDeadline('anna', {
				moduleId: modul._id,
				titel: 'T',
				typ: 'abgabe',
				datum: '2026-12-13'
			});

			expect(await db.deleteModule('ben', modul._id)).toBeNull();
			expect(await db.getModule('anna', modul._id)).not.toBeNull();
			expect(await db.getDeadlines('anna')).toHaveLength(1);
		});

		it('countDeadlinesOfModule zählt nur Abgaben des Users und gibt bei ungültiger ID 0', async () => {
			const modul = await neuesModul('anna');
			await db.createDeadline('anna', {
				moduleId: modul._id,
				titel: 'T',
				typ: 'abgabe',
				datum: '2026-12-13'
			});
			expect(await db.countDeadlinesOfModule('ben', modul._id)).toBe(0);
			expect(await db.countDeadlinesOfModule('anna', 'abc')).toBe(0);
		});
	});

	describe('Users', () => {
		const userDaten = { name: 'Anna Muster', email: 'anna@zhaw.ch', passwordHash: 'salt:hash' };

		it('createUser gibt den User ohne Hash zurück und speichert die E-Mail klein geschrieben', async () => {
			const user = await db.createUser({ ...userDaten, email: '  Anna@ZHAW.ch ' });
			expect(typeof user._id).toBe('string');
			expect(user).toEqual({ _id: user._id, name: 'Anna Muster', email: 'anna@zhaw.ch' });
		});

		it('createUser gibt bei doppelter E-Mail null zurück, auch wenn die Schreibweise anders ist', async () => {
			await db.createUser(userDaten);
			expect(await db.createUser(userDaten)).toBeNull();
			expect(await db.createUser({ ...userDaten, email: 'ANNA@zhaw.ch' })).toBeNull();
			expect(fake.speicher.users).toHaveLength(1);
		});

		it('getUserByEmail findet den User unabhängig von der Schreibweise und liefert den Hash', async () => {
			await db.createUser(userDaten);
			const user = await db.getUserByEmail('ANNA@zhaw.ch');
			expect(user).toMatchObject({ name: 'Anna Muster', passwordHash: 'salt:hash' });
			expect(await db.getUserByEmail('ben@zhaw.ch')).toBeNull();
		});

		it('getUserByEmail findet nichts bei leerem Text oder Nicht-Text (z. B. Objekt)', async () => {
			await db.createUser(userDaten);
			expect(await db.getUserByEmail('')).toBeNull();
			expect(await db.getUserByEmail(undefined)).toBeNull();
			expect(await db.getUserByEmail({ $ne: '' })).toBeNull();
		});

		it('getUserById liefert den User ohne passwordHash; ungültige ID ergibt null', async () => {
			const angelegt = await db.createUser(userDaten);
			const user = await db.getUserById(angelegt._id);
			expect(user).toMatchObject({ _id: angelegt._id, name: 'Anna Muster', email: 'anna@zhaw.ch' });
			expect(user).not.toHaveProperty('passwordHash');
			expect(await db.getUserById('abc')).toBeNull();
			expect(await db.getUserById('674a1b2c3d4e5f6a7b8c9d0e')).toBeNull();
		});
	});

	describe('Sessions', () => {
		const ablauf = new Date('2026-12-29T12:00:00Z');

		it('legt eine Session an und findet sie über den Hash wieder', async () => {
			await db.createSession('hash-1', 'anna', ablauf);
			expect(await db.getSession('hash-1')).toEqual({
				_id: 'hash-1',
				userId: 'anna',
				expiresAt: ablauf
			});
		});

		it('findet nichts für einen unbekannten Hash oder Nicht-Text', async () => {
			await db.createSession('hash-1', 'anna', ablauf);
			expect(await db.getSession('hash-2')).toBeNull();
			expect(await db.getSession('')).toBeNull();
			expect(await db.getSession({ $ne: '' })).toBeNull();
		});

		it('deleteSession löscht nur die genannte Session', async () => {
			await db.createSession('hash-1', 'anna', ablauf);
			await db.createSession('hash-2', 'ben', ablauf);
			await db.deleteSession('hash-1');
			expect(await db.getSession('hash-1')).toBeNull();
			expect(await db.getSession('hash-2')).not.toBeNull();
			// Unbekannte oder leere Hashes sind kein Fehler
			await expect(db.deleteSession('gibts-nicht')).resolves.toBeUndefined();
			await expect(db.deleteSession(undefined)).resolves.toBeUndefined();
		});

		it('createSession verlangt eine gültige userId', async () => {
			await expect(db.createSession('hash-1', '', ablauf)).rejects.toThrow('userId');
		});
	});

	describe('setzeNachweisNote (D68)', () => {
		const nachweise = [
			{ name: 'Prüfung', bewertung: 'note' },
			{ name: 'Übungen', bewertung: 'passfail' }
		];
		const neu = () => db.createModule('anna', { name: 'PT', leistungsnachweise: nachweise });

		it('schreibt Note und Ergebnis in die richtige Zeile', async () => {
			const { _id } = await neu();
			await db.setzeNachweisNote('anna', _id, 0, 'Prüfung', { note: 5 });
			await db.setzeNachweisNote('anna', _id, 1, 'Übungen', { bestanden: 'ja' });
			const { leistungsnachweise } = await db.getModule('anna', _id);
			expect(leistungsnachweise[0]).toMatchObject({ name: 'Prüfung', note: 5 });
			expect(leistungsnachweise[1]).toMatchObject({ name: 'Übungen', bestanden: 'ja' });
		});

		it('ändert nichts bei fremdem User, falschem Namen oder ungültiger Position', async () => {
			const { _id } = await neu();
			const fremd = await db.setzeNachweisNote('ben', _id, 0, 'Prüfung', { note: 1 });
			expect(fremd).toBeNull();
			expect(await db.setzeNachweisNote('anna', _id, 1, 'Prüfung', { note: 1 })).toBeNull();
			for (const index of [-1, 10, 1.5, '0']) {
				expect(await db.setzeNachweisNote('anna', _id, index, 'Prüfung', { note: 1 })).toBeNull();
			}
			const { leistungsnachweise } = await db.getModule('anna', _id);
			expect(leistungsnachweise[0].note).toBeUndefined();
		});
	});

	describe('Bewertung und Hinweis (D51)', () => {
		it('speichert beides und lässt den Hinweis beim Bearbeiten stehen', async () => {
			const modul = await db.createModule('anna', { name: 'PT' });
			const neu = await db.createDeadline('anna', {
				moduleId: modul._id,
				titel: 'Test',
				bewertung: 'note',
				gewichtung: 60,
				note: 5.5,
				bestanden: '',
				hinweis: 'aus dem PDF'
			});
			const geaendert = await db.updateDeadline('anna', neu._id, { titel: 'Neu' });
			expect(geaendert).toMatchObject({
				titel: 'Neu',
				bewertung: 'note',
				gewichtung: 60,
				note: 5.5,
				hinweis: 'aus dem PDF'
			});
		});
	});

	describe('createDeadlines (PDF-Import)', () => {
		const liste = [
			{ titel: 'Übung 1', typ: 'uebung', datum: '2027-03-01', zeit: '12:00' },
			{ titel: 'Prüfung', typ: 'pruefung', datum: '2027-06-01', zeit: '08:15' }
		];

		it('legt alle Einträge im Modul an, mit Standardwerten', async () => {
			const modul = await neuesModul('anna');
			expect(await db.createDeadlines('anna', modul._id, liste)).toBe(2);
			const abgaben = await db.getDeadlines('anna', { moduleId: modul._id });
			expect(abgaben.map((a) => a.titel)).toEqual(['Übung 1', 'Prüfung']);
			expect(abgaben[0]).toMatchObject({ userId: 'anna', status: 'offen', prioritaet: 'mittel' });
		});

		it('speichert nichts in ein fremdes oder ungültiges Modul', async () => {
			const modul = await neuesModul('anna');
			expect(await db.createDeadlines('ben', modul._id, liste)).toBeNull();
			expect(await db.createDeadlines('anna', 'abc', liste)).toBeNull();
			expect(await db.getDeadlines('anna')).toEqual([]);
			expect(await db.getDeadlines('ben')).toEqual([]);
		});

		it('nimmt immer das geprüfte Modul, auch wenn ein Eintrag ein anderes nennt', async () => {
			const modul = await neuesModul('anna');
			const fremd = await neuesModul('ben');
			await db.createDeadlines('anna', modul._id, [
				{ ...liste[0], moduleId: fremd._id, userId: 'ben' }
			]);
			const [abgabe] = await db.getDeadlines('anna');
			expect(abgabe).toMatchObject({ moduleId: modul._id, userId: 'anna' });
		});

		it('eine leere Liste ist kein Fehler', async () => {
			const modul = await neuesModul('anna');
			expect(await db.createDeadlines('anna', modul._id, [])).toBe(0);
		});
	});

	describe('Import-Zähler', () => {
		const zeitraum = { monat: '2026-12' };
		const grenzen = { ...zeitraum, limitKonto: 20, limitMonat: 300 };

		it('erlaubt genau 20 Importe, auch bei gleichzeitigen Anfragen', async () => {
			const ergebnisse = await Promise.all(
				Array.from({ length: 25 }, () => db.reserviereImport('anna', grenzen))
			);
			expect(ergebnisse.filter((grund) => grund === null)).toHaveLength(20);
			expect(ergebnisse.filter((grund) => grund === 'limit-konto')).toHaveLength(5);
			expect(await db.countImporte('anna', '2026-12')).toBe(20);
		});

		it('zählt pro Konto und Monat getrennt', async () => {
			await db.reserviereImport('anna', grenzen);
			expect(await db.countImporte('ben', '2026-12')).toBe(0);
			expect(await db.countImporte('anna', '2027-01')).toBe(0);
		});

		it('fängt im neuen Monat bei null an; alte Semester-Zähler stören nicht (D67)', async () => {
			fake.speicher.importe = [{ _id: 'konto:anna:HS26', userId: 'anna', anzahl: 20 }];
			expect(await db.countImporte('anna', '2026-12')).toBe(0);
			for (let i = 0; i < 20; i++) await db.reserviereImport('anna', grenzen);
			expect(await db.reserviereImport('anna', grenzen)).toBe('limit-konto');
			expect(await db.reserviereImport('anna', { ...grenzen, monat: '2027-01' })).toBeNull();
		});

		it('Monatslimit gilt über alle Konten und kostet dem Konto keinen Import', async () => {
			const knapp = { ...grenzen, limitMonat: 1 };
			expect(await db.reserviereImport('anna', knapp)).toBeNull();
			expect(await db.reserviereImport('ben', knapp)).toBe('limit-monat');
			expect(await db.countImporte('ben', '2026-12')).toBe(0);
		});

		it('gibImportZurueck gibt Konto und Monat frei, aber nie unter null', async () => {
			const knapp = { ...grenzen, limitMonat: 1 };
			await db.reserviereImport('anna', knapp);
			await db.gibImportZurueck('anna', zeitraum);
			await db.gibImportZurueck('anna', zeitraum);
			expect(await db.countImporte('anna', '2026-12')).toBe(0);
			expect(await db.reserviereImport('ben', knapp)).toBeNull();
		});

		it('verlangt eine userId', async () => {
			await expect(db.reserviereImport('', grenzen)).rejects.toThrow('userId');
			await expect(db.countImporte(undefined, '2026-12')).rejects.toThrow('userId');
		});
	});

	it('verbindet nur einmal, egal wie viele Funktionen aufgerufen werden', async () => {
		await db.getModules('anna');
		await db.getDeadlines('anna');
		expect(fake.verbindungen).toBe(1);
	});
});

describe('Infos zum Modul (US-17)', () => {
	it('speichert die neuen Felder und liest sie wieder', async () => {
		const infos = {
			sprache: 'Deutsch',
			praesenz: 'Woche 8',
			notizen: 'Zusammenfassung schreiben',
			leistungsnachweise: [{ name: 'Projekt', gewichtung: 50 }]
		};
		const modul = await neuesModul('anna', infos);
		expect(await db.getModule('anna', modul._id)).toMatchObject(infos);
	});
});

describe('Noten (US-31)', () => {
	beforeEach(() => {
		fake.speicher = {};
	});

	const nachtrag = [{ name: 'Recht', ects: 6, note: 3.5 }];

	async function nachgetragenes(userId = 'anna') {
		await db.createNotenModule(userId, 'FS26', nachtrag);
		const alle = await db.getAlleModule(userId);
		return alle.find((m) => m.nurNote);
	}

	it('createNotenModule setzt userId und nurNote und nimmt nur erlaubte Felder', async () => {
		await db.createNotenModule('anna', 'FS26', [
			{ ...nachtrag[0], userId: 'hacker', kuerzel: 'X', semester: 'HS99' }
		]);
		const [modul] = await db.getAlleModule('anna');
		expect(modul).toMatchObject({ userId: 'anna', nurNote: true, semester: 'FS26', note: 3.5 });
		expect(modul.kuerzel).toBeUndefined();
	});

	it('nachgetragene Module sind für die übrigen Modul-Funktionen unsichtbar', async () => {
		const alt = await neuesModul('anna');
		const modul = await nachgetragenes();

		expect((await db.getModules('anna')).map((m) => m._id)).toEqual([alt._id]);
		expect(await db.getAlleModule('anna')).toHaveLength(2);
		expect(await db.getModule('anna', modul._id)).toBeNull();
		expect(await db.updateModule('anna', modul._id, { name: 'Neu' })).toBeNull();
		expect(await db.deleteModule('anna', modul._id)).toBeNull();
		expect(await db.getNotenModul('anna', modul._id)).toMatchObject({ name: 'Recht' });
	});

	it('an ein nachgetragenes Modul lässt sich kein Termin hängen', async () => {
		const modul = await nachgetragenes();
		const termin = { moduleId: modul._id, titel: 'X', datum: '2026-12-01' };
		expect(await db.createDeadline('anna', termin)).toBeNull();
		expect(await db.createDeadlines('anna', modul._id, [termin])).toBeNull();
	});

	it('setzeModulNote ändert nur die Note, auch löschen; fremde ID ändert nichts', async () => {
		const modul = await neuesModul('anna');
		expect(await db.setzeModulNote('anna', modul._id, 5)).toMatchObject({
			note: 5,
			name: 'Prototyping'
		});
		expect(await db.setzeModulNote('ben', modul._id, 1)).toBeNull();
		expect(await db.setzeModulNote('anna', 'quatsch', 1)).toBeNull();
		expect((await db.getModule('anna', modul._id)).note).toBe(5);
		expect((await db.setzeModulNote('anna', modul._id, '')).note).toBe('');
	});

	it('setzeModulNote lässt nachgetragene Module unverändert (ihre Note ist Pflicht)', async () => {
		const modul = await nachgetragenes();
		expect(await db.setzeModulNote('anna', modul._id, '')).toBeNull();
		expect((await db.getNotenModul('anna', modul._id)).note).toBe(3.5);
	});

	it('das Modul-Formular kann Note und nurNote nicht setzen', async () => {
		const modul = await neuesModul('anna', { note: 6, nurNote: true });
		expect(modul.note).toBeUndefined();
		const geaendert = await db.updateModule('anna', modul._id, { note: 6, nurNote: true, ects: 3 });
		expect(geaendert.note).toBeUndefined();
		expect(geaendert.nurNote).toBeUndefined();
	});

	it('bearbeiten und löschen nur beim eigenen, nachgetragenen Modul', async () => {
		const normal = await neuesModul('anna');
		const modul = await nachgetragenes();
		expect(await db.updateNotenModul('ben', modul._id, { note: 6 })).toBeNull();
		expect(await db.updateNotenModul('anna', normal._id, { name: 'X' })).toBeNull();
		expect(await db.updateNotenModul('anna', modul._id, { note: 4 })).toMatchObject({ note: 4 });
		expect(await db.deleteNotenModul('ben', modul._id)).toBe(false);
		expect(await db.deleteNotenModul('anna', normal._id)).toBe(false);
		expect(await db.deleteNotenModul('anna', modul._id)).toBe(true);
		expect(await db.getAlleModule('anna')).toHaveLength(1);
	});

	it('speichert «Assessment bis» pro User, ohne Angabe leer', async () => {
		const user = await db.createUser({ name: 'A', email: 'a@example.com', passwordHash: 'x' });
		expect(await db.getAssessmentBis(user._id)).toBe('');
		await db.setzeAssessmentBis(user._id, 'FS26');
		expect(await db.getAssessmentBis(user._id)).toBe('FS26');
	});
});

describe('Einstellungen (D59)', () => {
	let anna;
	let ben;

	beforeEach(async () => {
		fake.speicher = {};
		anna = await db.createUser({ name: 'Anna', email: 'anna@example.com', passwordHash: 'h1' });
		ben = await db.createUser({ name: 'Ben', email: 'ben@example.com', passwordHash: 'h2' });
	});

	it('updateUserName und updatePasswordHash ändern nur das eigene Konto', async () => {
		await db.updateUserName(anna._id, 'Anna Neu');
		expect(await db.updatePasswordHash(anna._id, 'h1', 'h1-neu')).toBe(1);

		expect(await db.getUserByEmail('anna@example.com')).toMatchObject({
			name: 'Anna Neu',
			passwordHash: 'h1-neu'
		});
		expect(await db.getUserByEmail('ben@example.com')).toMatchObject({
			name: 'Ben',
			passwordHash: 'h2'
		});
	});

	it('updatePasswordHash ändert nichts, wenn der alte Hash nicht mehr stimmt', async () => {
		await db.updatePasswordHash(anna._id, 'h1', 'h1-neu');

		expect(await db.updatePasswordHash(anna._id, 'h1', 'h1-zweiter')).toBeNull();
		expect((await db.getUserByEmail('anna@example.com')).passwordHash).toBe('h1-neu');
		expect((await db.getUserById(anna._id)).passwortVersion).toBe(1);
	});

	it('deleteOtherSessions behält genau die genannte Session und die fremden', async () => {
		const ablauf = new Date(Date.now() + 1000);
		await db.createSession('aktuell', anna._id, ablauf);
		await db.createSession('handy', anna._id, ablauf);
		await db.createSession('ben', ben._id, ablauf);

		await db.deleteOtherSessions(anna._id, 'aktuell');

		expect(await db.getSession('aktuell')).not.toBeNull();
		expect(await db.getSession('handy')).toBeNull();
		expect(await db.getSession('ben')).not.toBeNull();
	});

	it('deleteUser löscht alle Daten des Kontos und lässt das zweite unverändert', async () => {
		for (const user of [anna, ben]) {
			const modul = await neuesModul(user._id);
			await db.createDeadline(user._id, {
				moduleId: modul._id,
				titel: 'T',
				typ: 'abgabe',
				datum: '2027-01-10'
			});
			await db.createNotenModule(user._id, 'FS26', [{ name: 'Alt', ects: 6, note: 5 }]);
			await db.createSession(`s-${user._id}`, user._id, new Date(Date.now() + 1000));
			await db.reserviereImport(user._id, {
				monat: '2026-12',
				limitKonto: 10,
				limitMonat: 100
			});
		}

		await db.deleteUser(anna._id);

		expect(await db.getUserByEmail('anna@example.com')).toBeNull();
		for (const sammlung of ['modules', 'deadlines', 'sessions', 'importe']) {
			expect(fake.speicher[sammlung].filter((d) => d.userId === anna._id)).toEqual([]);
			expect(fake.speicher[sammlung].some((d) => d.userId === ben._id)).toBe(true);
		}
		expect(await db.getUserByEmail('ben@example.com')).not.toBeNull();
		// Der Monatszähler gehört niemandem und bleibt
		expect(fake.speicher.importe.some((d) => d._id === 'monat:2026-12')).toBe(true);
	});

	it('die neuen Funktionen verlangen eine userId', async () => {
		await expect(db.updateUserName('', 'x')).rejects.toThrow('userId');
		await expect(db.updatePasswordHash(undefined, 'x', 'y')).rejects.toThrow('userId');
		await expect(db.deleteOtherSessions(null, 'x')).rejects.toThrow('userId');
		await expect(db.deleteUser({ $ne: '' })).rejects.toThrow('userId');
	});
});

describe('Minuscredit-Grenzen (D60)', () => {
	let anna;
	let ben;

	beforeEach(async () => {
		fake.speicher = {};
		anna = await db.createUser({ name: 'Anna', email: 'anna@example.com', passwordHash: 'h1' });
		ben = await db.createUser({ name: 'Ben', email: 'ben@example.com', passwordHash: 'h2' });
	});

	it('sind ohne Eintrag leer (Standard)', async () => {
		expect(await db.getKontoEinstellungen(anna._id)).toEqual({
			assessmentBis: '',
			minusGrenzen: { assessment: null, hauptstudium: null },
			icsToken: null,
			wochenzielStunden: null
		});
	});

	it('gelten nur für das eigene Konto und lassen sich leeren', async () => {
		await db.setzeMinusGrenzen(anna._id, { assessment: 0, hauptstudium: 15.5 });
		expect((await db.getKontoEinstellungen(anna._id)).minusGrenzen).toEqual({
			assessment: 0,
			hauptstudium: 15.5
		});
		expect((await db.getKontoEinstellungen(ben._id)).minusGrenzen.assessment).toBeNull();

		await db.setzeMinusGrenzen(anna._id, { assessment: null, hauptstudium: null });
		expect((await db.getKontoEinstellungen(anna._id)).minusGrenzen.assessment).toBeNull();
	});

	it('verlangen eine userId', async () => {
		await expect(db.getKontoEinstellungen('')).rejects.toThrow('userId');
		await expect(db.setzeMinusGrenzen(undefined, {})).rejects.toThrow('userId');
	});
});

describe('Kalender-Abo (D60)', () => {
	const EINS = 'a'.repeat(43);
	const ZWEI = 'b'.repeat(43);
	let anna;
	let ben;
	const tokenVon = async (user) => (await db.getKontoEinstellungen(user._id)).icsToken;

	beforeEach(async () => {
		fake.speicher = {};
		anna = await db.createUser({ name: 'Anna', email: 'anna@example.com', passwordHash: 'h1' });
		ben = await db.createUser({ name: 'Ben', email: 'ben@example.com', passwordHash: 'h2' });
	});

	it('findet über den Token nur die userId des Besitzers', async () => {
		await db.erstelleIcsToken(anna._id, EINS);
		expect(await db.getUserIdByIcsToken(EINS)).toBe(anna._id);
		expect(await db.getUserIdByIcsToken(ZWEI)).toBeNull();
	});

	it('gibt den Token nicht mit dem User-Objekt heraus', async () => {
		await db.erstelleIcsToken(anna._id, EINS);
		expect(await db.getUserById(anna._id)).not.toHaveProperty('icsToken');
		expect(await tokenVon(anna)).toBe(EINS);
	});

	it('erstellen ersetzt keinen vorhandenen Link', async () => {
		await db.erstelleIcsToken(anna._id, EINS);
		await db.erstelleIcsToken(anna._id, ZWEI);
		expect(await tokenVon(anna)).toBe(EINS);
	});

	it('erneuern macht den alten Link ungültig, legt aber keinen neuen an', async () => {
		await db.erneuereIcsToken(ben._id, ZWEI);
		expect(await tokenVon(ben)).toBeNull();

		await db.erstelleIcsToken(anna._id, EINS);
		await db.erneuereIcsToken(anna._id, ZWEI);
		expect(await db.getUserIdByIcsToken(EINS)).toBeNull();
		expect(await db.getUserIdByIcsToken(ZWEI)).toBe(anna._id);
	});

	it('beenden und Konto löschen machen den Link ungültig', async () => {
		await db.erstelleIcsToken(anna._id, EINS);
		await db.erstelleIcsToken(ben._id, ZWEI);
		await db.loescheIcsToken(anna._id);
		expect(await db.getUserIdByIcsToken(EINS)).toBeNull();
		await db.deleteUser(ben._id);
		expect(await db.getUserIdByIcsToken(ZWEI)).toBeNull();
	});

	it('sucht nie mit Werten, die keine Token sind', async () => {
		for (const wert of [
			undefined,
			null,
			'',
			'kurz',
			{ $ne: '' },
			EINS + 'x',
			'a'.repeat(42) + '.'
		]) {
			expect(await db.getUserIdByIcsToken(wert)).toBeNull();
		}
	});

	it('verlangt für Änderungen eine userId', async () => {
		await expect(db.erstelleIcsToken('', EINS)).rejects.toThrow('userId');
		await expect(db.erneuereIcsToken(undefined, EINS)).rejects.toThrow('userId');
		await expect(db.loescheIcsToken(null)).rejects.toThrow('userId');
	});
});

describe('Lernzeiten (US-34, D64)', () => {
	let modul;
	let session;

	beforeEach(async () => {
		fake.speicher = {};
		modul = await neuesModul('anna');
		session = await db.createLernzeit('anna', {
			moduleId: modul._id,
			datum: '2026-12-28',
			minuten: 70,
			notiz: 'Skizzen',
			art: 'manuell',
			userId: 'hacker'
		});
	});

	it('speichert nur erlaubte Felder beim eigenen Konto', async () => {
		expect(session).toMatchObject({ userId: 'anna', minuten: 70, art: 'manuell' });
		expect(await db.getLernzeiten('anna')).toHaveLength(1);
		expect(await db.getLernzeit('anna', session._id)).toMatchObject({ notiz: 'Skizzen' });
	});

	it('fremde Konten sehen, ändern und löschen nichts', async () => {
		expect(await db.getLernzeiten('ben')).toEqual([]);
		expect(await db.getLernzeit('ben', session._id)).toBeNull();
		expect(await db.updateLernzeit('ben', session._id, { minuten: 1 })).toBeNull();
		expect(await db.deleteLernzeit('ben', session._id)).toBe(false);
		expect((await db.getLernzeit('anna', session._id)).minuten).toBe(70);
	});

	it('keine Session an einem fremden oder ungültigen Modul', async () => {
		const fremd = await neuesModul('ben');
		for (const moduleId of [fremd._id, 'abc']) {
			const daten = { moduleId, datum: '2026-12-28', minuten: 5, art: 'manuell' };
			expect(await db.createLernzeit('anna', daten)).toBeNull();
			expect(await db.updateLernzeit('anna', session._id, { moduleId })).toBeNull();
		}
		expect(await db.getLernzeiten('anna')).toHaveLength(1);
	});

	it('ändert Felder, aber nie die Art', async () => {
		const neu = await db.updateLernzeit('anna', session._id, { minuten: 30, art: 'timer' });
		expect(neu).toMatchObject({ minuten: 30, art: 'manuell' });
		expect(await db.deleteLernzeit('anna', session._id)).toBe(true);
		expect(await db.getLernzeiten('anna')).toEqual([]);
	});

	it('wird mit dem Modul gelöscht, andere Module bleiben', async () => {
		const zweites = await neuesModul('anna', { kuerzel: 'MA' });
		await db.createLernzeit('anna', { moduleId: zweites._id, datum: '2026-12-28', minuten: 5 });
		expect(await db.countLernzeitenOfModule('anna', modul._id)).toBe(1);
		expect(await db.countLernzeitenOfModule('ben', modul._id)).toBe(0);
		await db.deleteModule('anna', modul._id);
		expect((await db.getLernzeiten('anna')).map((s) => s.moduleId)).toEqual([zweites._id]);
	});

	it('verlangt eine userId', async () => {
		await expect(db.getLernzeiten('')).rejects.toThrow('userId');
		await expect(db.createLernzeit(undefined, {})).rejects.toThrow('userId');
		await expect(db.updateLernzeit(null, session._id, {})).rejects.toThrow('userId');
		await expect(db.deleteLernzeit({ $ne: '' }, session._id)).rejects.toThrow('userId');
	});
});

describe('Wochenziel (US-35)', () => {
	it('gilt nur für das eigene Konto und lässt sich leeren', async () => {
		fake.speicher = {};
		const anna = await db.createUser({ name: 'A', email: 'a@example.com', passwordHash: 'h' });
		const ben = await db.createUser({ name: 'B', email: 'b@example.com', passwordHash: 'h' });
		await db.setzeWochenziel(anna._id, 7.5);
		expect((await db.getKontoEinstellungen(anna._id)).wochenzielStunden).toBe(7.5);
		expect((await db.getKontoEinstellungen(ben._id)).wochenzielStunden).toBeNull();
		await db.setzeWochenziel(anna._id, null);
		expect((await db.getKontoEinstellungen(anna._id)).wochenzielStunden).toBeNull();
		await expect(db.setzeWochenziel('', 1)).rejects.toThrow('userId');
	});
});

describe('Lern-Timer (US-33, D64)', () => {
	let anna;
	let ben;
	let modul;
	const t0 = new Date('2026-12-30T13:00:00Z');
	const spaeter = (sekunden) => new Date(t0.getTime() + sekunden * 1000);

	beforeEach(async () => {
		fake.speicher = {};
		anna = await db.createUser({ name: 'Anna', email: 'anna@example.com', passwordHash: 'h' });
		ben = await db.createUser({ name: 'Ben', email: 'ben@example.com', passwordHash: 'h' });
		modul = await neuesModul(anna._id);
	});

	it('pro Konto läuft nur einer, nur am eigenen Modul', async () => {
		expect(await db.starteTimer(ben._id, modul._id, t0)).toBe(false);
		expect(await db.starteTimer(anna._id, modul._id, t0)).toBe(true);
		const ersterId = (await db.getTimer(anna._id)).id;
		expect(await db.starteTimer(anna._id, modul._id, spaeter(60))).toBe(false);
		expect((await db.getTimer(anna._id)).id).toBe(ersterId);
		expect(await db.getTimer(ben._id)).toBeNull();
	});

	it('Pause hält die Zeit an, Weiter zählt wieder', async () => {
		await db.starteTimer(anna._id, modul._id, t0);
		const { id } = await db.getTimer(anna._id);
		await db.pausiereTimer(anna._id, id, spaeter(60));
		await db.pausiereTimer(anna._id, id, spaeter(500));
		expect(await db.getTimer(anna._id)).toMatchObject({ bisherMs: 60000, laeuftSeit: null });
		await db.setzeTimerFort(anna._id, id, spaeter(600));
		await db.setzeTimerFort(anna._id, id, spaeter(900));
		expect((await db.getTimer(anna._id)).laeuftSeit).toEqual(spaeter(600));
	});

	it('Stoppen gibt den Timer nur einmal her', async () => {
		await db.starteTimer(anna._id, modul._id, t0);
		const { id } = await db.getTimer(anna._id);
		expect(await db.nimmTimer(ben._id, id)).toBeNull();
		expect(await db.nimmTimer(anna._id, 'falsch')).toBeNull();
		expect(await db.nimmTimer(anna._id, id)).toMatchObject({ moduleId: modul._id });
		expect(await db.nimmTimer(anna._id, id)).toBeNull();
		expect(await db.getTimer(anna._id)).toBeNull();
	});

	it('lässt sich nach einem Fehler zurücksetzen, aber nie über einen neuen', async () => {
		await db.starteTimer(anna._id, modul._id, t0);
		const alt = await db.nimmTimer(anna._id, (await db.getTimer(anna._id)).id);
		await db.setzeTimerZurueck(anna._id, alt);
		expect((await db.getTimer(anna._id)).id).toBe(alt.id);
		await db.nimmTimer(anna._id, alt.id);
		await db.starteTimer(anna._id, modul._id, spaeter(5));
		await db.setzeTimerZurueck(anna._id, alt);
		expect((await db.getTimer(anna._id)).id).not.toBe(alt.id);
	});

	it('Pause und Weiter ohne timerId ändern nichts, auch ohne laufenden Timer', async () => {
		await db.setzeTimerFort(anna._id, undefined, t0);
		await db.pausiereTimer(anna._id, undefined, t0);
		expect(await db.getTimer(anna._id)).toBeNull();
		expect(await db.starteTimer(anna._id, modul._id, t0)).toBe(true);
	});

	it('verschwindet mit seinem Modul', async () => {
		await db.starteTimer(anna._id, modul._id, t0);
		await db.deleteModule(anna._id, modul._id);
		expect(await db.getTimer(anna._id)).toBeNull();
	});

	it('steht nicht im angemeldeten User und verlangt eine userId', async () => {
		await db.starteTimer(anna._id, modul._id, t0);
		expect(await db.getUserById(anna._id)).not.toHaveProperty('timer');
		await expect(db.getTimer('')).rejects.toThrow('userId');
		await expect(db.starteTimer(undefined, modul._id, t0)).rejects.toThrow('userId');
		await expect(db.nimmTimer({ $ne: '' }, 'x')).rejects.toThrow('userId');
	});
});
