import { error } from '@sveltejs/kit';
import db from '#lib/server/db.js';

// Modul-Space (Mockup M08), vorerst nur die Moduldaten. Abgaben und Notizen folgen später.
// Fremde oder ungültige IDs ergeben null → 404 (US-03): man erfährt nicht, ob die ID existiert.
export async function load({ locals, params }) {
	const modul = await db.getModule(locals.user.id, params.id);
	if (!modul) error(404, 'Modul nicht gefunden');

	const { _id, name, kuerzel, semester, ects, dozierende, farbe } = modul;
	return { modul: { _id, name, kuerzel, semester, ects, dozierende, farbe } };
}
