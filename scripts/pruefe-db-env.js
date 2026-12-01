// Ersatz für `$app/env/private`, für die Skripte pruefe-db.js und seed.js (Hook in scripts/hilfen.js).
// In der App liefert SvelteKit diese Werte (src/env.js). Ausserhalb von SvelteKit
// kommen sie aus den Umgebungsvariablen, die `node --env-file=.env` aus .env lädt.
export const DB_URI = process.env.DB_URI;
export const DB_NAME = process.env.DB_NAME || 'studydesk';
