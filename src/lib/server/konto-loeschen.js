// Löscht alle Daten EINES Kontos (#117). Eine Regel für die App (db.deleteUser) und für
// scripts/loesche-test-user.js, ohne echte Datenbank testbar.
//
// Gelöscht wird nach der userId des Kontos (in den Daten immer als Text gespeichert). Der Monatszähler
// der Importe bleibt: Er gehört niemandem und enthält nur eine Zahl.
// Der User kommt zuletzt: Bricht das Löschen dazwischen ab, kann man sich noch anmelden und es
// nochmals versuchen.

const SAMMLUNGEN = ['deadlines', 'modules', 'importe', 'sessions'];

// userObjectId ist die _id des Users in der Datenbank.
// Gibt { deadlines, modules, importe, sessions } (Anzahl gelöschter Dokumente) zurück.
export async function loescheKonto(db, userObjectId) {
	const userId = String(userObjectId);
	const anzahl = {};
	for (const name of SAMMLUNGEN) {
		anzahl[name] = (await db.collection(name).deleteMany({ userId })).deletedCount;
	}
	await db.collection('users').deleteOne({ _id: userObjectId });
	return anzahl;
}
