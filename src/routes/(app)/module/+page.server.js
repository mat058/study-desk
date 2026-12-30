import db from '#lib/server/db.js';
import { ohneNurKalender } from '#lib/abgaben.js';
import { modulStatistik, semesterAuswahl, waehleSemester } from '#lib/module.js';
import { abgabenProModul, modulZeile } from '#lib/dashboard.js';

// Modulübersicht (Mockup M07). Das Semester kommt aus der Adresse (?semester=HS26 oder ?semester=alle),
// so funktioniert die Auswahl auch ohne JavaScript (normales GET-Formular).
export async function load({ locals, url }) {
	const [alle, alleTermine] = await Promise.all([
		db.getModules(locals.user.id),
		db.getDeadlines(locals.user.id)
	]);
	// Für die Zeile «2 offen · nächste …» und den Balken auf jeder Karte (AP 7)
	// Die Präsenzpflicht steht nur im Kalender (D63)
	const zaehler = abgabenProModul(ohneNurKalender(alleTermine));
	const semesterListe = semesterAuswahl(alle);
	// Der Wert aus der Adresse ist Benutzereingabe: waehleSemester lässt nur «alle» oder ein echtes Semester zu
	const gewaehlt = waehleSemester(url.searchParams.get('semester'), semesterListe);
	const gefiltert =
		gewaehlt === 'alle' ? alle : alle.filter((modul) => modul.semester === gewaehlt);

	return {
		// Nur die Felder, die die Seite braucht (keine userId an den Browser)
		module: gefiltert.map(({ _id, name, kuerzel, semester, ects, dozierende, farbe }) => ({
			_id,
			name,
			kuerzel,
			semester,
			ects,
			dozierende,
			farbe,
			zeile: modulZeile(zaehler[_id])
		})),
		semesterListe,
		gewaehlt,
		statistik: modulStatistik(gefiltert),
		hatModule: alle.length > 0
	};
}
