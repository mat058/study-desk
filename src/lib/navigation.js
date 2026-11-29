// Einträge der Sidebar und die Regel, welcher Eintrag gerade aktiv ist.
// Reine Funktionen ohne Svelte, damit sie mit Vitest getestet werden können.

// Eine Quelle für die Sidebar. Nur Bereiche, die es schon gibt (D26).
// `icon` ist der Name in Icon.svelte.
export const NAV_EINTRAEGE = [
	{ titel: 'Dashboard', pfad: '/', icon: 'dashboard' },
	{ titel: 'Abgaben', pfad: '/abgaben', icon: 'abgaben' },
	{ titel: 'Module', pfad: '/module', icon: 'module' }
];

// Ist der Eintrag mit `eintragPfad` aktiv, wenn die aktuelle Seite `aktuellerPfad` ist?
// Unterseiten zählen mit: /module/123 gehört zu «Module» (Mockup-Befund 2a).
export function istAktiv(eintragPfad, aktuellerPfad) {
	// Das Dashboard liegt auf '/'. Jeder Pfad beginnt mit '/', darum hier nur exakt.
	if (eintragPfad === '/') return aktuellerPfad === '/';

	// Mit '/' am Ende vergleichen, damit /modulex nicht als /module zählt
	return aktuellerPfad === eintragPfad || aktuellerPfad.startsWith(eintragPfad + '/');
}

// «Max Muster» → «MM» für den Kreis unten in der Sidebar (höchstens zwei Buchstaben)
export function initialen(name) {
	const teile = (name ?? '').trim().split(/\s+/).filter(Boolean);
	if (teile.length === 0) return '?';
	if (teile.length === 1) return teile[0][0].toUpperCase();
	return (teile[0][0] + teile[teile.length - 1][0]).toUpperCase();
}
