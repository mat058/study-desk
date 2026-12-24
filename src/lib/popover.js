// Ein natives popover unter den Knopf setzen, der es öffnet (Status-Auswahl und Termine im Kalender).
// Ohne JavaScript steht es in der Bildschirmmitte (Standard des Browsers).

// Bei «beforetoggle»: unter den Knopf, noch bevor es sichtbar ist
export function setzeUnterKnopf(knopf, popover) {
	const stelle = knopf.getBoundingClientRect();
	popover.style.inset = 'auto';
	popover.style.margin = '0';
	popover.style.top = `${stelle.bottom + 4}px`;
	popover.style.left = `${stelle.left}px`;
}

// Bei «toggle»: Erst jetzt ist die Grösse bekannt. Am unteren oder rechten Rand zurück ins Fenster
export function haltImFenster(knopf, popover) {
	const stelle = knopf.getBoundingClientRect();
	const { offsetWidth: breite, offsetHeight: hoehe } = popover;
	if (stelle.bottom + 4 + hoehe > window.innerHeight) {
		popover.style.top = `${Math.max(8, stelle.top - 4 - hoehe)}px`;
	}
	const maxLinks = document.documentElement.clientWidth - breite - 8;
	popover.style.left = `${Math.max(8, Math.min(stelle.left, maxLinks))}px`;
}

// Das popover hängt am Fenster, nicht an seiner Zeile: beim Scrollen schliessen statt stehen lassen
export function schliessePopover(popover) {
	if (popover?.matches(':popover-open')) popover.hidePopover();
}
