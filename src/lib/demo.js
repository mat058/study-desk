// Das Demo-Konto der Dozierenden (AP 9, #38). Eine Quelle für die App (Sperre unter «Einstellungen»,
// D59) und für scripts/seed.js. Die Adresse endet auf .example (reserviert, keine echte Mailbox).
export const DEMO_EMAIL = 'demo@studydesk.example';

export function istDemoKonto(email) {
	return typeof email === 'string' && email.trim().toLowerCase() === DEMO_EMAIL;
}
