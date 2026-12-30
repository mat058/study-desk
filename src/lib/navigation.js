// Einträge der Sidebar und die Regel, welcher Eintrag gerade aktiv ist.
// Reine Funktionen ohne Svelte, damit sie mit Vitest getestet werden können.

import { waehleAnsicht } from '#lib/abgaben.js';

// Eine Quelle für die Sidebar. Nur Bereiche, die es schon gibt (D26).
// `icon` ist der Name in Icon.svelte. «Kalender» ist keine eigene Seite, sondern eine Ansicht der
// Termine (10p, D60); «Einstellungen» steht bewusst als letzter Eintrag bei den anderen.
export const NAV_EINTRAEGE = [
	{ titel: 'Dashboard', pfad: '/', icon: 'dashboard' },
	{ titel: 'Termine', pfad: '/abgaben', icon: 'abgaben' },
	{ titel: 'Kalender', pfad: '/abgaben', ansicht: 'kalender', icon: 'calendar' },
	{ titel: 'Module', pfad: '/module', icon: 'module' },
	{ titel: 'Lernzeit', pfad: '/lernzeit', icon: 'timer' },
	{ titel: 'Noten', pfad: '/noten', icon: 'noten' },
	{ titel: 'Einstellungen', pfad: '/einstellungen', icon: 'einstellungen' }
];

// Adresse, auf die ein Eintrag zeigt
export function eintragAdresse({ pfad, ansicht }) {
	return ansicht ? `${pfad}?ansicht=${ansicht}` : pfad;
}

// Ist `eintrag` aktiv, wenn die aktuelle Seite `url` ist? Unterseiten zählen mit: /module/123
// gehört zu «Module» (Mockup-Befund 2a). Nur die Seite /abgaben selbst entscheidet nach der Ansicht,
// ob «Termine» oder «Kalender» markiert ist; ihre Unterseiten gehören immer zu «Termine».
export function istAktiv(eintrag, url) {
	const aktuellerPfad = url.pathname;
	// Das Dashboard liegt auf '/'. Jeder Pfad beginnt mit '/', darum hier nur exakt.
	if (eintrag.pfad === '/') return aktuellerPfad === '/';

	if (aktuellerPfad === '/abgaben' && eintrag.pfad === '/abgaben') {
		const imKalender = waehleAnsicht(url.searchParams.get('ansicht')) === 'kalender';
		const istKalenderEintrag = eintrag.ansicht === 'kalender';
		return imKalender === istKalenderEintrag;
	}
	// Mit '/' am Ende vergleichen, damit /modulex nicht als /module zählt
	return (
		!eintrag.ansicht &&
		(aktuellerPfad === eintrag.pfad || aktuellerPfad.startsWith(eintrag.pfad + '/'))
	);
}
