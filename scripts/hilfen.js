// Gemeinsame Hilfen für die Skripte, die db.js gegen die echte MongoDB benutzen
// (pruefe-db.js, seed.js).

import { registerHooks } from 'node:module';

// db.js importiert `$app/env/private`. Das gibt es nur innerhalb von SvelteKit.
// Dieser Hook leitet genau diesen Import auf scripts/pruefe-db-env.js um.
// Aufrufen, BEVOR db.js geladen wird (also vor `await import('../src/lib/server/db.js')`).
export function leiteDbUmgebungUm() {
	registerHooks({
		resolve(specifier, context, nextResolve) {
			if (specifier === '$app/env/private') {
				return { url: new URL('./pruefe-db-env.js', import.meta.url).href, shortCircuit: true };
			}
			return nextResolve(specifier, context);
		}
	});
}

// Entfernt Zugangsdaten aus Fehlermeldungen, damit DB_URI und das Demo-Passwort nie im Terminal erscheinen
export function ohneGeheimnisse(text) {
	let sauber = String(text);
	for (const geheim of [process.env.DB_URI, process.env.DEMO_PASSWORT]) {
		if (geheim) sauber = sauber.split(geheim).join('***');
	}
	return sauber.replace(/(mongodb(\+srv)?:\/\/)[^@\s]+@/g, '$1***@');
}
