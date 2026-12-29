// Schutz vor Doppelklick (H1): Ein POST-Formular lässt sich nur einmal abschicken, sonst entsteht z. B.
// ein Termin doppelt. An einer Stelle für alle Formulare, eingehängt im Root-Layout. Ohne JavaScript
// bleibt alles wie vorher.
// Kein `disabled` auf dem Knopf: Sein name/value (Status-Auswahl) würde dann nicht mitgeschickt.

// Beim Ereignis «submit». Läuft nach den Handlern des Formulars: Hat einer das Senden angehalten
// (halbes Datum, PDF zu gross), bleibt das Formular frei.
export function sperreDoppelt(ereignis) {
	const formular = ereignis.target;
	if (ereignis.defaultPrevented || formular.method !== 'post') return;
	if (formular.hasAttribute('aria-busy')) {
		ereignis.preventDefault();
		return;
	}
	// Zeigt den Zustand auch an (app.css)
	formular.setAttribute('aria-busy', 'true');
}

// «Zurück» im Browser zeigt die Seite samt gesperrtem Formular aus dem Zwischenspeicher (bfcache)
export function entsperre(dokument) {
	for (const formular of dokument.querySelectorAll('form[aria-busy]')) {
		formular.removeAttribute('aria-busy');
	}
}
