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
