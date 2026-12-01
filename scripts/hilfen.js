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

// Entfernt Zugangsdaten aus Fehlermeldungen, damit DB_URI nie im Terminal erscheint
export function ohneGeheimnisse(text) {
	let sauber = String(text);
	if (process.env.DB_URI) sauber = sauber.split(process.env.DB_URI).join('***');
	return sauber.replace(/(mongodb(\+srv)?:\/\/)[^@\s]+@/g, '$1***@');
}
