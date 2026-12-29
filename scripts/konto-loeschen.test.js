import { describe, it, expect, beforeEach } from 'vitest';
import { loescheKonto } from './konto-loeschen.js';

// Kleine Fake-Datenbank: nur das, was loescheKonto braucht
function fakeDb(daten) {
	// Streng vergleichen wie MongoDB: Eine ObjectId als userId fände keine Daten
	const passt = (dokument, filter) =>
		Object.entries(filter).every(([feld, wert]) => dokument[feld] === wert);

	return {
		daten,
		collection: (name) => ({
			findOne: async (filter) => daten[name].find((d) => passt(d, filter)) ?? null,
			deleteMany: async (filter) => {
				const vorher = daten[name].length;
				daten[name] = daten[name].filter((d) => !passt(d, filter));
				return { deletedCount: vorher - daten[name].length };
			},
			deleteOne: async (filter) => {
				const index = daten[name].findIndex((d) => passt(d, filter));
				if (index >= 0) daten[name].splice(index, 1);
				return { deletedCount: index >= 0 ? 1 : 0 };
			}
		})
	};
}

describe('loescheKonto (#117)', () => {
	let db;
	// Wie eine ObjectId: kein Text, ergibt aber mit String() den Text
	const annaId = { toString: () => 'anna' };

	beforeEach(() => {
		db = fakeDb({
			users: [
				{ _id: annaId, email: 'anna@example.com' },
				{ _id: 'ben', email: 'ben@example.com' }
			],
			sessions: [{ userId: 'anna' }, { userId: 'ben' }],
			modules: [{ userId: 'anna' }, { userId: 'anna', nurNote: true }, { userId: 'ben' }],
			deadlines: [{ userId: 'anna' }, { userId: 'ben' }],
			importe: [{ userId: 'anna' }, { userId: 'ben' }, { _id: 'monat:2026-12', anzahl: 3 }]
		});
	});

	it('löscht alle Daten des genannten Kontos und zählt sie', async () => {
		expect(await loescheKonto(db, 'anna@example.com')).toEqual({
			deadlines: 1,
			modules: 2,
			importe: 1,
			sessions: 1
		});
		expect(db.daten.users.map((u) => u._id)).toEqual(['ben']);
	});

	it('lässt die Daten anderer Konten und den Monatszähler stehen', async () => {
		await loescheKonto(db, 'anna@example.com');
		expect(db.daten.sessions).toEqual([{ userId: 'ben' }]);
		expect(db.daten.modules).toEqual([{ userId: 'ben' }]);
		expect(db.daten.deadlines).toEqual([{ userId: 'ben' }]);
		expect(db.daten.importe).toEqual([{ userId: 'ben' }, { _id: 'monat:2026-12', anzahl: 3 }]);
	});

	it('gibt bei unbekannter Adresse null zurück und löscht nichts', async () => {
		expect(await loescheKonto(db, 'niemand@example.com')).toBeNull();
		expect(db.daten.modules).toHaveLength(3);
	});
});
