import { error } from '@sveltejs/kit';

// Fängt alle Adressen ab, die es nicht gibt (z. B. /gibtsnicht). Ohne diese Route würde SvelteKit
// dafür die äusserste Fehlerseite zeigen, ohne Sidebar. Die Gruppe (app) schützt hooks.server.js:
// Wer nicht angemeldet ist, wird vorher zum Login geleitet.
export function load() {
	error(404, 'Seite nicht gefunden');
}
