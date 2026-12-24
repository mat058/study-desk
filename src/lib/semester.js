// Semester wie 'HS26' oder 'FS27' in die richtige zeitliche Reihenfolge bringen.
// Als Text sortiert stünde HS26 vor FS27 ('H' kommt nach 'F'), obwohl FS27 später ist.
// Zeitlich gilt: FS = Frühling (Feb–Jun), HS = Herbst (Sep–Jan) desselben Jahres,
// also FS26 < HS26 < FS27.

// Macht aus einem Semester eine Zahl, die sich zeitlich vergleichen lässt:
// 'FS26' → 2026, 'HS26' → 2026.5. Ungültige Werte ergeben 0.
export function semesterWert(semester) {
	const treffer = /^(FS|HS)(\d{2})$/.exec(semester ?? '');
	if (!treffer) return 0;
	const jahr = 2000 + Number(treffer[2]);
	return treffer[1] === 'HS' ? jahr + 0.5 : jahr;
}

// Vergleichsfunktion für Array.sort(): neuestes Semester zuerst
export function vergleicheSemesterNeuesteZuerst(a, b) {
	return semesterWert(b) - semesterWert(a);
}

// Baut aus Art und Jahr wieder ein Semester: ('HS', 2026) → 'HS26'
function baueSemester(art, jahr) {
	return `${art}${String(jahr % 100).padStart(2, '0')}`;
}

// Welches Semester läuft an diesem Tag? Datum als 'YYYY-MM-DD' (z. B. aus heuteZuerich()).
// Annahme wie an der ZHAW: HS = August bis Januar, FS = Februar bis Juli.
// Der Januar gehört noch zum HS des Vorjahres: 2027-01-15 → 'HS26'.
export function aktuellesSemester(datum) {
	const [jahr, monat] = datum.split('-').map(Number);
	if (monat >= 2 && monat <= 7) return baueSemester('FS', jahr);
	return baueSemester('HS', monat === 1 ? jahr - 1 : jahr);
}

// Das Semester direkt danach: FS26 → HS26 → FS27
export function naechstesSemester(semester) {
	const art = semester.slice(0, 2);
	const jahr = 2000 + Number(semester.slice(2));
	return art === 'FS' ? baueSemester('HS', jahr) : baueSemester('FS', jahr + 1);
}

// Das Semester direkt davor: FS27 → HS26 → FS26
export function vorigesSemester(semester) {
	const art = semester.slice(0, 2);
	const jahr = 2000 + Number(semester.slice(2));
	return art === 'HS' ? baueSemester('FS', jahr) : baueSemester('HS', jahr - 1);
}

// Auswahlliste für das Modul-Formular: voriges, aktuelles und die zwei nächsten Semester.
// `zusaetzlich` ist ein bereits gespeichertes Semester (beim Bearbeiten), das ausserhalb
// dieser Spanne liegen kann und trotzdem wählbar bleiben muss. Neuestes zuerst.
export function semesterOptionen(aktuell, zusaetzlich = null) {
	const naechstes = naechstesSemester(aktuell);
	const liste = [vorigesSemester(aktuell), aktuell, naechstes, naechstesSemester(naechstes)];
	if (zusaetzlich && semesterWert(zusaetzlich) > 0 && !liste.includes(zusaetzlich)) {
		liste.push(zusaetzlich);
	}
	return liste.sort(vergleicheSemesterNeuesteZuerst);
}

// So viele Semester stehen bei den Noten zur Auswahl (6 Jahre, reicht auch für ein Teilzeitstudium)
export const SEMESTER_AUSWAHL = 12;

// Das laufende Semester und die davor, neuestes zuerst (zum Nachtragen früherer Module).
// `zusaetzlich` ist ein gespeichertes Semester ausserhalb der Spanne, das wählbar bleiben muss.
export function vergangeneSemester(aktuell, anzahl, zusaetzlich = null) {
	const liste = [aktuell];
	while (liste.length < anzahl) liste.push(vorigesSemester(liste.at(-1)));
	if (zusaetzlich && semesterWert(zusaetzlich) > 0 && !liste.includes(zusaetzlich)) {
		liste.push(zusaetzlich);
	}
	return liste.sort(vergleicheSemesterNeuesteZuerst);
}
