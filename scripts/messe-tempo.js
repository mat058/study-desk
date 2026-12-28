// Misst, wie lange die Seiten brauchen (#78). Ruft die laufende App über HTTP auf, wie ein Browser.
//
// Ausführen (die App läuft schon, z. B. `npx vite preview --host 127.0.0.1 --port 5174`):
//   node scripts/messe-tempo.js einrichten <zustand.json>   Test-Konto mit Modulen und Terminen anlegen
//   node scripts/messe-tempo.js messen <zustand.json>       je 10 Aufrufe, Median
//   node scripts/messe-tempo.js kalt <zustand.json>         ein Aufruf, direkt nach einem Server-Neustart
//   node scripts/messe-tempo.js zaehlen <zustand.json>      je ein Aufruf mit Pause (für das Server-Log)
//
// Andere Adresse: BASIS=https://… davor setzen. <zustand.json> enthält Passwort und Session des
// Test-Kontos und gehört darum NICHT ins Repo.

import { readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';

const BASIS = (process.env.BASIS ?? 'http://127.0.0.1:5174').replace(/\/$/, '');
const EMAIL = 'ap10n-test@example.com';
const ANZAHL_AUFRUFE = 10;
const MODULE = 5;
const TERMINE_PRO_MODUL = 8;

const [befehl, zustandsDatei] = process.argv.slice(2);
if (!['einrichten', 'messen', 'kalt', 'zaehlen'].includes(befehl) || !zustandsDatei) {
	console.error(
		'Aufruf: node scripts/messe-tempo.js einrichten|messen|kalt|zaehlen <zustand.json>'
	);
	process.exit(1);
}

const cookies = new Map();

// Eine Anfrage ohne automatisches Weiterleiten; merkt sich Cookies wie ein Browser
async function anfrage(pfad, { formular, ohneCookies = false } = {}) {
	const headers = { accept: 'text/html' };
	if (!ohneCookies) {
		headers.cookie = [...cookies].map(([name, wert]) => `${name}=${wert}`).join('; ');
	}
	// SvelteKit lehnt Formulare von fremden Adressen ab, darum der passende Origin
	if (formular) headers.origin = BASIS;

	const antwort = await fetch(BASIS + pfad, {
		method: formular ? 'POST' : 'GET',
		headers,
		body: formular ? new URLSearchParams(formular) : undefined,
		redirect: 'manual'
	});
	const text = await antwort.text();
	for (const zeile of antwort.headers.getSetCookie()) {
		const [name, wert] = zeile.split(';')[0].split('=');
		if (wert) cookies.set(name, wert);
		else cookies.delete(name);
	}
	return { status: antwort.status, ziel: antwort.headers.get('location'), text };
}

function erwarte(antwort, status, was) {
	if (antwort.status !== status) {
		throw new Error(`${was}: Antwort ${antwort.status} statt ${status}`);
	}
	return antwort;
}

async function seite(pfad) {
	return erwarte(await anfrage(pfad), 200, pfad).text;
}

async function sende(pfad, formular) {
	return erwarte(await anfrage(pfad, { formular }), 303, `POST ${pfad}`).ziel;
}

function idsAus(html, bereich) {
	const treffer = html.matchAll(new RegExp(`/${bereich}/([0-9a-f]{24})`, 'g'));
	return [...new Set([...treffer].map((t) => t[1]))];
}

async function einrichten() {
	const passwort = randomBytes(12).toString('base64url');
	await sende('/registrieren', {
		name: 'Tempo Test',
		email: EMAIL,
		passwort,
		passwortWiederholung: passwort
	});

	const moduleIds = [];
	for (let m = 1; m <= MODULE; m++) {
		const ziel = await sende('/module/neu?/speichern', {
			name: `Messmodul ${m}`,
			kuerzel: `M${m}`,
			semester: 'HS26',
			ects: '6',
			farbe: '#3b82f6'
		});
		moduleIds.push(ziel.split('/').pop());
	}

	for (const [m, moduleId] of moduleIds.entries()) {
		for (let t = 1; t <= TERMINE_PRO_MODUL; t++) {
			await sende('/abgaben/neu', {
				moduleId,
				titel: `Messtermin ${m + 1}.${t}`,
				typ: 'abgabe',
				terminArt: 'datum',
				datum: `2027-01-${String(t * 3).padStart(2, '0')}`,
				zeit: '12:00'
			});
		}
	}

	const terminId = idsAus(await seite(`/module/${moduleIds[0]}`), 'abgaben')[0];
	return { passwort, moduleId: moduleIds[0], terminId, status: 'offen' };
}

async function stoppe(aktion) {
	const start = performance.now();
	await aktion();
	return performance.now() - start;
}

function median(werte) {
	const sortiert = [...werte].sort((a, b) => a - b);
	const mitte = Math.floor(sortiert.length / 2);
	return sortiert.length % 2 ? sortiert[mitte] : (sortiert[mitte - 1] + sortiert[mitte]) / 2;
}

// Statuswechsel wie im Browser: Formular senden, dann die Zielseite neu laden
async function statuswechsel(zustand) {
	const neu = zustand.status === 'offen' ? 'erledigt' : 'offen';
	const ziel = await sende('/abgaben?/status', {
		id: zustand.terminId,
		von: zustand.status,
		ziel: neu
	});
	zustand.status = neu;
	await seite(ziel);
}

function seiten(zustand) {
	return [
		['Dashboard', () => seite('/')],
		['Termine', () => seite('/abgaben')],
		['Modul', () => seite(`/module/${zustand.moduleId}`)],
		['Statuswechsel', () => statuswechsel(zustand)]
	];
}

async function messen(zustand) {
	console.log(`${BASIS} · je ${ANZAHL_AUFRUFE} Aufrufe, Median in ms\n`);
	// Ein Aufruf vorweg, damit die Verbindung zur Datenbank steht (Kaltstart wird getrennt gemessen)
	await seite('/');

	for (const [name, aktion] of seiten(zustand)) {
		const zeiten = [];
		for (let i = 0; i < ANZAHL_AUFRUFE; i++) zeiten.push(await stoppe(aktion));
		const bereich = `${Math.min(...zeiten).toFixed(0)}–${Math.max(...zeiten).toFixed(0)}`;
		console.log(`${name.padEnd(14)} ${median(zeiten).toFixed(0).padStart(5)}   (${bereich})`);
	}

	// GET /abmelden gibt es nicht (nur POST) und baut darum keine Seite. Mit Cookie prüft der Hook
	// vorher die Session: Der Unterschied ist die Zeit für die Anmeldeprüfung allein.
	const mit = [];
	const ohne = [];
	for (let i = 0; i < ANZAHL_AUFRUFE; i++) {
		mit.push(await stoppe(() => anfrage('/abmelden')));
		ohne.push(await stoppe(() => anfrage('/abmelden', { ohneCookies: true })));
	}
	console.log(`\nAnmeldeprüfung allein: ${(median(mit) - median(ohne)).toFixed(1)} ms`);
}

async function zaehlen(zustand) {
	await seite('/');
	for (const [name, aktion] of seiten(zustand)) {
		console.log(name);
		await new Promise((weiter) => setTimeout(weiter, 500));
		await aktion();
		await new Promise((weiter) => setTimeout(weiter, 500));
	}
}

let zustand;
if (befehl === 'einrichten') {
	zustand = await einrichten();
	console.log(`Eingerichtet: ${EMAIL}, ${MODULE} Module, ${MODULE * TERMINE_PRO_MODUL} Termine`);
} else {
	zustand = JSON.parse(readFileSync(zustandsDatei, 'utf8'));
	cookies.set('session', zustand.session);
	if (befehl === 'messen') await messen(zustand);
	if (befehl === 'zaehlen') await zaehlen(zustand);
	if (befehl === 'kalt') {
		const dauer = await stoppe(() => seite('/abgaben'));
		console.log(`Kaltstart Termine: ${dauer.toFixed(0)} ms`);
	}
}
zustand.session = cookies.get('session');
writeFileSync(zustandsDatei, JSON.stringify(zustand), { mode: 0o600 });
