// Misst das Tempo direkt im Browser (#78), für Previews, die Netlify nur angemeldet öffnet:
// Dort kommt scripts/messe-tempo.js nicht hinein, der Browser schon.
//
// Benutzen: StudyDesk öffnen, Konsole der DevTools öffnen, alles einfügen, Enter.
// Einmal abgemeldet auf /login und einmal angemeldet auf dem Dashboard.
// Der Status eines Termins wechselt 10-mal hin und her und ist am Schluss wieder wie vorher.
(async () => {
	const ANZAHL = 10;
	// accept text/html: Sonst antwortet SvelteKit auf das Formular mit JSON und leitet nicht weiter
	const html = { headers: { accept: 'text/html' }, cache: 'no-store' };
	const hole = async (pfad, optionen = {}) => {
		const antwort = await fetch(pfad, { ...html, ...optionen });
		return { status: antwort.status, adresse: antwort.url, text: await antwort.text() };
	};
	const seite = async (pfad, optionen) => {
		const antwort = await hole(pfad, optionen);
		if (antwort.status !== 200) throw new Error(`${pfad}: Antwort ${antwort.status}`);
		return antwort;
	};
	const zeilen = [];
	const messe = async (name, aktion) => {
		const zeiten = [];
		for (let i = 0; i < ANZAHL; i++) {
			const start = performance.now();
			await aktion();
			zeiten.push(performance.now() - start);
		}
		zeiten.sort((a, b) => a - b);
		const median = (zeiten[ANZAHL / 2 - 1] + zeiten[ANZAHL / 2]) / 2;
		zeilen.push(
			`${name}: ${median.toFixed(0)} ms (${zeiten[0].toFixed(0)}–${zeiten[ANZAHL - 1].toFixed(0)})`
		);
	};

	// Ein Aufruf vorweg, damit Funktion und Datenbank-Verbindung schon laufen
	// Abgemeldet leitet «/» auf die Landingpage weiter, angemeldet bleibt man auf «/»
	const angemeldet = new URL((await seite('/')).adresse).pathname === '/';
	zeilen.push(
		`${location.host} · ${angemeldet ? 'angemeldet' : 'abgemeldet'} · Median aus ${ANZAHL}`
	);

	if (angemeldet) {
		const liste = new DOMParser().parseFromString(
			(await seite('/abgaben?status=alle')).text,
			'text/html'
		);
		const formular = liste.querySelector('form[action="/abgaben?/status"]');
		const modul = liste.querySelector('table a[href^="/module/"]')?.getAttribute('href');
		if (!formular || !modul) throw new Error('Das Konto braucht mindestens ein Modul mit Termin');
		const id = formular.querySelector('[name="id"]').value;
		const anfang = formular.querySelector('[name="von"]').value;
		const andere = anfang === 'erledigt' ? 'offen' : 'erledigt';
		let status = anfang;

		await messe('Dashboard', () => seite('/'));
		await messe('Termine', () => seite('/abgaben'));
		await messe('Modul', () => seite(modul));
		await messe('Statuswechsel (POST + Seite)', async () => {
			const ziel = status === anfang ? andere : anfang;
			const body = new URLSearchParams({ id, von: status, ziel });
			await seite('/abgaben?/status', { method: 'POST', body });
			status = ziel;
		});
	}
	// GET /abmelden gibt es nicht (405) und meldet nicht ab: Es läuft nur die Anmeldeprüfung
	await messe(`/abmelden ${angemeldet ? 'mit' : 'ohne'} Session`, () => hole('/abmelden'));
	console.log(zeilen.join('\n'));
})();
