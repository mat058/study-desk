// Ersatz für `$app/env/private`, nur für scripts/pruefe-db.js.
// In der App liefert SvelteKit diese Werte (src/env.js). Ausserhalb von SvelteKit
// kommen sie aus den Umgebungsvariablen, die `node --env-file=.env` aus .env lädt.
export const DB_URI = process.env.DB_URI;
export const DB_NAME = process.env.DB_NAME || 'studydesk';
