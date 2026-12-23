import { defineEnvVars } from '@sveltejs/kit/env';

// Umgebungsvariablen (Werte stehen in .env bzw. in den Netlify-Settings)
export const variables = defineEnvVars({
	DB_URI: {},
	// Name der Datenbank; ohne Angabe gilt 'studydesk'.
	// Die getestete Version (AP 11) bekommt über diese Variable eine eigene DB.
	DB_NAME: {
		schema: (wert) => wert || 'studydesk'
	},
	// Schlüssel für die Claude-API (PDF-Import, D47). Freiwillig: Ohne Schlüssel laufen Build, CI und App,
	// nur der Import ist mit einer Meldung ausgeschaltet.
	ANTHROPIC_API_KEY: {
		schema: (wert) => wert || ''
	}
});
