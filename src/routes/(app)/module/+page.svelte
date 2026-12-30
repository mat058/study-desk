<!-- Modulübersicht (Mockup M07, US-04): Karten pro Modul, Semester-Auswahl, «+ Modul» -->
<script>
	import ModulKarte from '#lib/components/ModulKarte.svelte';
	import LeerZustand from '#lib/components/LeerZustand.svelte';
	import { gruppiereNachSemester } from '#lib/module.js';

	let { data } = $props();

	// Bei «Alle» nach Semester gruppiert, sonst eine Gruppe ohne eigene Überschrift
	let gruppen = $derived(
		data.gewaehlt === 'alle'
			? gruppiereNachSemester(data.module)
			: [{ semester: '', module: data.module }]
	);
</script>

<svelte:head>
	<title>Module · StudyDesk</title>
</svelte:head>

<header>
	<div>
		<h1>Module</h1>
	</div>

	<div class="aktionen">
		{#if data.hatModule}
			<!-- GET-Formular: mit JavaScript schickt die Auswahl sich selbst ab, ohne den Button «Anzeigen» -->
			<form method="GET" class="semester-auswahl">
				<label for="semester">Semester</label>
				<select
					id="semester"
					name="semester"
					onchange={(ereignis) => ereignis.currentTarget.form.requestSubmit()}
				>
					<option value="alle" selected={data.gewaehlt === 'alle'}>Alle</option>
					{#each data.semesterListe as semester (semester)}
						<option value={semester} selected={semester === data.gewaehlt}>{semester}</option>
					{/each}
				</select>
				<noscript><button type="submit">Anzeigen</button></noscript>
			</form>
		{/if}
		<a class="button" href="/module/neu">+ Modul</a>
	</div>
</header>

{#snippet raster(gruppe, mitNeu)}
	<div class="raster">
		{#each gruppe.module as modul (modul._id)}
			<ModulKarte {modul} zeile={modul.zeile} ebene={gruppe.semester ? 3 : 2} />
		{/each}
		{#if mitNeu}
			<a class="neue-karte" href="/module/neu">+ Modul hinzufügen</a>
		{/if}
	</div>
{/snippet}

{#if data.hatModule}
	{#each gruppen as gruppe, i (gruppe.semester)}
		{#if gruppe.semester}
			<!-- Nur das neuste Semester ist offen (D66); <details> geht ohne JavaScript. Darin steht auch
			     «+ Modul hinzufügen», sonst wäre es in einer zugeklappten Gruppe unsichtbar -->
			<details open={i === 0}>
				<summary>
					<span class="pfeil" aria-hidden="true"></span>
					<h2 class="semester">
						{gruppe.semester}
						<span class="anzahl">· {gruppe.anzahl} {gruppe.anzahl === 1 ? 'Modul' : 'Module'}</span>
					</h2>
				</summary>
				{@render raster(gruppe, i === 0)}
			</details>
		{:else}
			{@render raster(gruppe, true)}
		{/if}
	{/each}
{:else}
	<LeerZustand
		titel="Noch keine Module"
		text="Lege dein erstes Modul an, dann kannst du dazu Termine erfassen."
	>
		{#snippet aktion()}
			<a class="button" href="/module/neu">+ Modul hinzufügen</a>
		{/snippet}
	</LeerZustand>
{/if}

<style>
	header {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: flex-start;
		gap: var(--abstand-4);
		margin-bottom: var(--abstand-6);
	}

	.aktionen {
		display: flex;
		align-items: center;
		gap: var(--abstand-4);
	}

	.semester-auswahl {
		display: flex;
		align-items: center;
		gap: var(--abstand-2);
	}

	select {
		padding: var(--abstand-2) var(--abstand-3);
		border: 1px solid var(--farbe-feldrand);
		border-radius: var(--radius-feld);
		background: var(--farbe-karte);
		color: var(--farbe-text);
		font: inherit;
	}

	.button {
		padding: var(--knopf-polster) var(--abstand-4);
		border-radius: var(--radius-knopf);
		background: var(--farbe-akzent);
		color: var(--farbe-text-auf-akzent);
		font-weight: 500;
		text-decoration: none;
	}

	.button:hover {
		background: var(--farbe-akzent-dunkel);
	}

	details {
		margin-bottom: var(--abstand-4);
	}

	summary {
		display: flex;
		align-items: center;
		gap: var(--abstand-3);
		min-height: 44px;
		margin-bottom: var(--abstand-2);
		list-style: none;
		cursor: pointer;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	/* Winkel: zeigt nach rechts, offen nach unten */
	.pfeil {
		width: 8px;
		height: 8px;
		border-right: 2px solid currentColor;
		border-bottom: 2px solid currentColor;
		transform: rotate(-45deg);
	}

	details[open] .pfeil {
		transform: rotate(45deg);
	}

	.semester {
		font-size: 18px;
	}

	.anzahl {
		color: var(--farbe-text-gedaempft);
		font-weight: 400;
	}

	/* Offen sieht man die Module, die Anzahl braucht es nur zugeklappt */
	details[open] .anzahl {
		display: none;
	}

	/* Karten brechen von selbst um: auf dem Handy eine Spalte, auf dem Desktop drei */
	.raster {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: var(--abstand-4);
	}

	.neue-karte {
		display: grid;
		place-items: center;
		min-height: 120px;
		border: 2px dashed var(--farbe-feldrand);
		border-radius: var(--radius-karte);
		color: var(--farbe-text-gedaempft);
		font-weight: 500;
		text-decoration: none;
	}

	.neue-karte:hover {
		border-color: var(--farbe-akzent);
		color: var(--farbe-link);
	}
</style>
