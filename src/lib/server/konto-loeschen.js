// Löscht alle Daten EINES Kontos (#117). Eine Regel für die App (db.deleteUser) und für
// scripts/loesche-test-user.js, ohne echte Datenbank testbar.
//
// Gelöscht wird nach der userId des Kontos (in den Daten immer als Text gespeichert). Der Monatszähler
// der Importe bleibt: Er gehört niemandem und enthält nur eine Zahl.
// Ohne Transaktion, darum die Reihenfolge: zuerst die Anmeldungen (ein zweiter Tab kann dann nichts
// mehr schreiben), dann die Daten, dann nochmals alles für Anfragen, die schon unterwegs waren.
// Der User kommt zuletzt: Bricht das Löschen dazwischen ab, kann man sich neu anmelden und es
// nochmals versuchen.

const SAMMLUNGEN = ['sessions', 'deadlines', 'lernzeiten', 'modules', 'importe'];

// userObjectId ist die _id des Users in der Datenbank.
// Gibt { deadlines, lernzeiten, modules, importe, sessions } (Anzahl gelöschter Dokumente) zurück.
export async function loescheKonto(db, userObjectId) {
	const userId = String(userObjectId);
	const anzahl = {};
	for (const durchgang of [1, 2]) {
		for (const name of SAMMLUNGEN) {
			const { deletedCount } = await db.collection(name).deleteMany({ userId });
			anzahl[name] = durchgang === 1 ? deletedCount : anzahl[name] + deletedCount;
		}
	}
	await db.collection('users').deleteOne({ _id: userObjectId });
	return anzahl;
}
