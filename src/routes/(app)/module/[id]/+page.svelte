<!-- Modul-Space (Mockup M08), vorerst minimal: Moduldaten und «Bearbeiten». Abgaben folgen. -->
<script>
	let { data } = $props();

	// Die Farbe kommt aus der Datenbank; nur ein echter Hex-Wert wird in den Style übernommen
	// «PT · 6 ECTS · HS26 · Dozierende»; leere Teile fallen weg
	let unterzeile = $derived(
		[data.modul.kuerzel, `${data.modul.ects} ECTS`, data.modul.semester, data.modul.dozierende]
			.filter(Boolean)
			.join(' · ')
	);

	let farbe = $derived(/^#[0-9a-f]{6}$/i.test(data.modul.farbe) ? data.modul.farbe : '#64748b');
</script>

<svelte:head>
	<title>{data.modul.name} · StudyDesk</title>
</svelte:head>

<a class="zurueck" href="/module">← Alle Module</a>

<header style:--modul-farbe={farbe}>
	<div>
		<h1>{data.modul.name}</h1>
		<p class="unterzeile">{unterzeile}</p>
	</div>
	<a class="button" href="/module/{data.modul._id}/bearbeiten">Bearbeiten</a>
</header>

<p class="hinweis">Abgaben folgen.</p>

<style>
	.zurueck {
		display: inline-block;
		margin-bottom: var(--abstand-4);
		color: var(--farbe-text-gedaempft);
		text-decoration: none;
	}

	header {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: flex-start;
		gap: var(--abstand-4);
		padding-left: var(--abstand-4);
		border-left: 6px solid var(--modul-farbe);
	}

	.unterzeile {
		margin: var(--abstand-1) 0 0;
		color: var(--farbe-text-gedaempft);
	}

	.button {
		padding: var(--abstand-2) var(--abstand-4);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-klein);
		background: var(--farbe-karte);
		color: var(--farbe-text);
		font-weight: 500;
		text-decoration: none;
	}

	.button:hover {
		background: var(--farbe-flaeche);
	}

	.hinweis {
		margin-top: var(--abstand-6);
		color: var(--farbe-text-gedaempft);
	}
</style>
