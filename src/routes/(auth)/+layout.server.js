import { redirect } from '@sveltejs/kit';

// Wer schon angemeldet ist, braucht weder Login noch Registrieren
export function load({ locals }) {
	if (locals.user) redirect(303, '/');
}
