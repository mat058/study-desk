<!-- Modulübersicht (Mockup M07, US-04): Karten pro Modul, Semester-Auswahl, «+ Modul» -->
<script>
	import ModulKarte from '#lib/components/ModulKarte.svelte';
	import LeerZustand from '#lib/components/LeerZustand.svelte';

	let { data } = $props();

	let semesterText = $derived(data.gewaehlt === 'alle' ? 'Alle Semester' : data.gewaehlt);
</script>

<svelte:head>
	<title>Module · StudyDesk</title>
</svelte:head>

<header>
	<div>
		<h1>Module</h1>
		{#if data.hatModule}
			<p class="unterzeile">
				{semesterText} · {data.statistik.anzahl}
				{data.statistik.anzahl === 1 ? 'Modul' : 'Module'} · {data.statistik.ects} ECTS
			</p>
		{/if}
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

{#if data.hatModule}
	<div class="raster">
		{#each data.module as modul (modul._id)}
			<ModulKarte {modul} zeile={modul.zeile} mitSemester={data.gewaehlt === 'alle'} />
		{/each}
		<a class="neue-karte" href="/module/neu">+ Modul hinzufügen</a>
	</div>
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

	.unterzeile {
		margin: var(--abstand-1) 0 0;
		color: var(--farbe-text-gedaempft);
	}

	.aktionen {
		display: flex;
		align-items: flex-end;
		gap: var(--abstand-4);
	}

	.semester-auswahl {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-1);
	}

	select {
		padding: var(--abstand-2) var(--abstand-3);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-klein);
		background: var(--farbe-karte);
		color: var(--farbe-text);
		font: inherit;
	}

	.button {
		padding: var(--knopf-polster) var(--abstand-4);
		border-radius: var(--radius-klein);
		background: var(--farbe-akzent);
		color: var(--farbe-text-auf-akzent);
		font-weight: 500;
		text-decoration: none;
	}

	.button:hover {
		background: var(--farbe-akzent-dunkel);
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
		border: 2px dashed var(--farbe-rand);
		border-radius: var(--radius-gross);
		color: var(--farbe-text-gedaempft);
		font-weight: 500;
		text-decoration: none;
	}

	.neue-karte:hover {
		border-color: var(--farbe-akzent);
		color: var(--farbe-akzent);
	}
</style>
