// Löscht alle Daten EINES Kontos (#117). Eigene Datei, damit die Regel ohne echte Datenbank testbar ist.
//
// Gelöscht wird nach der userId des Kontos (in den Daten immer als Text gespeichert). Der Monatszähler
// der Importe bleibt: Er gehört niemandem und enthält nur eine Zahl.
// Der User kommt zuletzt: Bricht das Löschen dazwischen ab, findet ein zweiter Lauf das Konto noch.

const SAMMLUNGEN = ['deadlines', 'modules', 'importe', 'sessions'];

// Gibt { deadlines, modules, importe, sessions } (Anzahl gelöschter Dokumente) zurück,
// null, wenn es zu dieser E-Mail kein Konto gibt.
export async function loescheKonto(db, email) {
	const user = await db.collection('users').findOne({ email }, { projection: { _id: 1 } });
	if (!user) return null;

	const userId = String(user._id);
	const anzahl = {};
	for (const name of SAMMLUNGEN) {
		anzahl[name] = (await db.collection(name).deleteMany({ userId })).deletedCount;
	}
	await db.collection('users').deleteOne({ _id: user._id });
	return anzahl;
}
