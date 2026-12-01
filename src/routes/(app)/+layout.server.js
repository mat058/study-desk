import { redirect } from '@sveltejs/kit';

// Zweites Netz hinter hooks.server.js: ohne User kommt die Seite nie bis hierher.
// Gibt den Namen an die Sidebar weiter (als data.user im Layout).
export function load({ locals }) {
	if (!locals.user) redirect(303, '/login');
	return { user: locals.user };
}
