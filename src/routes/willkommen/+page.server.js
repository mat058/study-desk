import { redirect } from '@sveltejs/kit';

// Wer schon angemeldet ist, braucht die Landingpage nicht
export function load({ locals }) {
	if (locals.user) redirect(303, '/');
}
