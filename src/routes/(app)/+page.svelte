<!--
	Dashboard (Mockup M03): Kennzahlen, kommende Abgaben (höchstens 5), überfällige Abgaben (eigener Block, höchstens 3) und die Module des aktuellen Semesters.
	Ohne Module und Abgaben der Leer-Zustand M19 mit Willkommensbox (schliesst #16).
	Bewusst nicht: «Widgets anpassen» (Erweiterung, kein toter Link, D33/D40).
-->
<script>
	import { vorname } from '#lib/name.js';
	import KpiKarte from '#lib/components/KpiKarte.svelte';
	import ModulKarte from '#lib/components/ModulKarte.svelte';
	import Badge from '#lib/components/Badge.svelte';
	import TypMarke from '#lib/components/TypMarke.svelte';

	// data.user kommt aus (app)/+layout.server.js, der Rest aus +page.server.js
	let { data } = $props();

	let k = $derived(data.kennzahlen);
	let istLeer = $derived(!data.hatModule && !data.hatAbgaben);
</script>

{#snippet abgabeZeile(abgabe)}
	<li>
		<!-- Badge als Link in den Modul-Space (US-06); Kürzel auch im Namen (WCAG «Label in Name») -->
		<a class="modul-link" href="/module/{abgabe.modul._id}" title={abgabe.modul.name}>
			<span aria-hidden="true">
				<Badge variante="modul" farbe={abgabe.modul.farbe}>{abgabe.modul.kuerzel}</Badge>
			</span>
			<span class="nur-screenreader">Modul {abgabe.modul.kuerzel} – {abgabe.modul.name}</span>
		</a>
		<a class="titel" href="/abgaben/{abgabe._id}">{abgabe.titel}</a>
		<span class="typ"><TypMarke typ={abgabe.typ} /></span>
		<span class="relativ" class:rot={abgabe.zustand === 'ueberfaellig'}>{abgabe.relativ}</span>
	</li>
{/snippet}

<svelte:head>
	<title>Dashboard · StudyDesk</title>
</svelte:head>

<header>
	<div>
		<h1>Hallo {vorname(data.user.name)}</h1>
		<p class="unterzeile">{data.datumszeile}</p>
	</div>
	<div class="knoepfe">
		<a class="button zweitrangig" href="/module/neu">+ Modul</a>
		<a class="button" href="/abgaben/neu">+ Termin</a>
	</div>
</header>

<div class="kennzahlen">
	<KpiKarte
		titel="Überfällig"
		wert={k.ueberfaellig}
		untertitel={k.ueberfaelligZeile}
		warnung={k.ueberfaellig > 0}
	/>
	<KpiKarte
		titel="Diese Woche"
		wert="{k.dieseWoche} {k.dieseWoche === 1 ? 'Termin' : 'Termine'}"
		zusatz={k.wochenZeitraum}
		untertitel={k.wochenHinweis.text}
		warnung={k.wochenHinweis.warnung}
	/>
	<KpiKarte
		titel="Fortschritt"
		wert="{k.erledigt} / {k.gesamt}"
		untertitel="Termine erledigt"
		anteil={k.gesamt > 0 ? k.erledigt / k.gesamt : 0}
	/>
	<KpiKarte
		titel="Notenschnitt"
		wert={data.notenschnitt}
		untertitel={data.notenschnitt === '–' ? 'Note eintragen' : 'alle Semester, nach ECTS'}
		href="/noten"
	/>
</div>

{#if istLeer}
	<section class="willkommen">
		<h2>Willkommen bei StudyDesk, {vorname(data.user.name)} <span aria-hidden="true">👋</span></h2>
		<p>
			Lege zuerst deine Module an, dann erfasst du dazu Termine wie Abgaben, Prüfungen und Übungen.
		</p>
	</section>
{/if}

<section class="karte">
	<div class="kopf">
		<h2>Nächste Termine</h2>
		{#if data.hatAbgaben}
			<a href="/abgaben">Alle Termine</a>
		{/if}
	</div>
	{#if data.naechste.length > 0}
		<ul class="liste">
			{#each data.naechste as abgabe (abgabe._id)}
				{@render abgabeZeile(abgabe)}
			{/each}
		</ul>
	{:else}
		<p class="leer">
			{#if !data.hatAbgaben}
				Noch keine Termine – sie erscheinen hier, sobald du welche erfasst.
			{:else if k.ohneTermin > 0}
				Keine kommenden Termine mit Datum ({k.ohneTermin} ohne Datum).
			{:else if k.ueberfaellig > 0 || k.vorbei > 0}
				Keine kommenden Termine.
			{:else}
				Alles erledigt – keine offenen Termine.
			{/if}
		</p>
	{/if}
</section>

<!-- Überfällige getrennt von den kommenden (Kurztest P1); ohne überfällige Abgaben gibt es den Block nicht -->
{#if data.ueberfaellige.length > 0}
	<section class="karte">
		<div class="kopf">
			<h2>Überfällig</h2>
			{#if k.ueberfaellig > data.ueberfaellige.length}
				<a href="/abgaben">Alle {k.ueberfaellig} überfälligen ansehen</a>
			{/if}
		</div>
		<ul class="liste">
			{#each data.ueberfaellige as abgabe (abgabe._id)}
				{@render abgabeZeile(abgabe)}
			{/each}
		</ul>
	</section>
{/if}

<section class="module">
	<div class="kopf">
		<h2>Module</h2>
		{#if data.hatModule}
			<a href="/module">Alle Module</a>
		{/if}
	</div>
	<div class="raster">
		{#each data.module as modul (modul._id)}
			<ModulKarte {modul} zeile={modul.zeile} ebene={3} />
		{/each}
		{#if data.module.length === 0}
			<a class="neue-karte" href="/module/neu">+ Modul hinzufügen</a>
		{/if}
	</div>
	{#if data.module.length === 0 && data.hatModule}
		<!-- Module gibt es, aber keines im aktuellen Semester: Hinweis statt nur leerer Karte -->
		<p class="hinweis">
			Keine Module im {data.semester} – <a href="/module?semester=alle">alle Module ansehen</a>
		</p>
	{/if}
</section>

<style>
	header {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: flex-start;
		gap: var(--abstand-4);
		margin-bottom: var(--abstand-6);
	}

	.unterzeile {
		margin: var(--abstand-1) 0 0;
		color: var(--farbe-text-gedaempft);
	}

	.knoepfe {
		display: flex;
		gap: var(--abstand-3);
	}

	.button {
		padding: var(--knopf-polster) var(--abstand-4);
		border: 1px solid var(--farbe-akzent);
		border-radius: var(--radius-klein);
		background: var(--farbe-akzent);
		color: var(--farbe-text-auf-akzent);
		font-weight: 500;
		text-decoration: none;
	}

	.button:hover {
		background: var(--farbe-akzent-dunkel);
	}

	.button.zweitrangig {
		border-color: var(--farbe-rand);
		background: var(--farbe-karte);
		color: var(--farbe-text);
	}

	.button.zweitrangig:hover {
		background: var(--farbe-flaeche);
	}

	.kennzahlen {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: var(--abstand-4);
		margin-bottom: var(--abstand-6);
	}

	.willkommen,
	.karte {
		margin-bottom: var(--abstand-6);
		padding: var(--abstand-6);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-gross);
		background: var(--farbe-karte);
	}

	.willkommen h2 {
		font-size: 24px;
	}

	.willkommen p {
		margin: var(--abstand-2) 0 0;
		color: var(--farbe-text-gedaempft);
	}

	.kopf {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		margin-bottom: var(--abstand-3);
	}

	.kopf h2 {
		font-size: 16px;
	}

	.kopf a {
		color: var(--farbe-akzent);
		font-weight: 500;
	}

	.liste {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.liste li {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto auto;
		align-items: center;
		gap: var(--abstand-3);
		padding: var(--abstand-3) 0;
		border-bottom: 1px solid var(--farbe-rand);
	}

	.liste li:last-child {
		border-bottom: none;
	}

	.modul-link:hover {
		opacity: 0.8;
	}

	.titel {
		color: var(--farbe-text);
		font-weight: 500;
		text-decoration: none;
		overflow-wrap: anywhere;
	}

	.titel:hover {
		text-decoration: underline;
	}

	.typ {
		color: var(--farbe-text-gedaempft);
	}

	.relativ {
		min-width: 90px;
		font-weight: 600;
		text-align: right;
	}

	/* Überfällig: rot und «seit n Tagen» – nicht nur über die Farbe erkennbar */
	.relativ.rot {
		color: var(--farbe-fehler);
	}

	.leer {
		margin: 0;
		color: var(--farbe-text-gedaempft);
	}

	.raster {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
		gap: var(--abstand-4);
	}

	.neue-karte {
		display: grid;
		place-items: center;
		min-height: 100px;
		border: 2px dashed var(--farbe-rand);
		border-radius: var(--radius-gross);
		color: var(--farbe-text-gedaempft);
		font-weight: 500;
		text-decoration: none;
	}

	.hinweis {
		margin: var(--abstand-3) 0 0;
		color: var(--farbe-text-gedaempft);
	}

	.neue-karte:hover {
		border-color: var(--farbe-akzent);
		color: var(--farbe-akzent);
	}

	/* Mittlere Breite: Kennzahlen 2 × 2 */
	@media (max-width: 1100px) {
		.kennzahlen {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	/* Handy: Kennzahlen 2 × 2 kompakt, Buttons untereinander, Liste mit Typ unter dem Titel */
	@media (max-width: 767px) {
		.knoepfe {
			flex-direction: column;
			width: 100%;
		}

		.knoepfe .button {
			text-align: center;
		}

		.kennzahlen {
			gap: var(--abstand-3);
		}

		.willkommen,
		.karte {
			padding: var(--abstand-4);
		}

		.liste li {
			grid-template-columns: auto minmax(0, 1fr) auto;
		}

		/* Typ unter dem Titel, die übrigen bleiben in der ersten Zeile */
		.modul-link,
		.titel,
		.relativ {
			grid-row: 1;
		}

		.typ {
			grid-column: 2 / -1;
			grid-row: 2;
			font-size: 13px;
		}
	}
</style>
