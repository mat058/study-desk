// Kleine Hilfen für den Namen des angemeldeten Users. Reine Funktionen, mit Vitest getestet.

// «Max Muster» → «MM» für den Kreis unten in der Sidebar (höchstens zwei Buchstaben)
export function initialen(name) {
	const teile = (name ?? '').trim().split(/\s+/).filter(Boolean);
	if (teile.length === 0) return '?';
	if (teile.length === 1) return teile[0][0].toUpperCase();
	return (teile[0][0] + teile[teile.length - 1][0]).toUpperCase();
}

// «Anna Maria Keller» → «Anna» für die Begrüssung auf dem Dashboard
export function vorname(name) {
	return (name ?? '').trim().split(/\s+/)[0] ?? '';
}
