<!-- Abgaben (Mockup M04 Liste, M05 Kanban, US-09–US-13, D43): Umschalter, Filter, Status per Klick -->
<script>
	import AbgabenTabelle from '#lib/components/AbgabenTabelle.svelte';
	import AbgabenKanban from '#lib/components/AbgabenKanban.svelte';
	import AuswahlFeld from '#lib/components/AuswahlFeld.svelte';
	import LeerZustand from '#lib/components/LeerZustand.svelte';

	let { data } = $props();

	let kanban = $derived(data.filter.ansicht === 'kanban');
</script>

<svelte:head>
	<title>Abgaben · StudyDesk</title>
</svelte:head>

<header>
	<div>
		<h1>Abgaben</h1>
		{#if data.hatAbgaben}
			<p class="unterzeile">{data.kopfzeile}</p>
		{/if}
	</div>
	<div class="knoepfe">
		{#if data.hatAbgaben}
			<!-- Umschalter als zwei Links: Ansicht steht in der Adresse, geht ohne JavaScript (D43) -->
			<nav class="umschalter" aria-label="Ansicht">
				{#each data.ansichten as ansicht (ansicht.wert)}
					<a
						href={ansicht.adresse}
						aria-current={data.filter.ansicht === ansicht.wert ? 'page' : undefined}
						>{ansicht.label}</a
					>
				{/each}
			</nav>
		{/if}
		<a class="button" href="/abgaben/neu">+ Abgabe</a>
	</div>
</header>

{#if !data.hatAbgaben}
	{#if data.hatModule}
		<LeerZustand
			titel="Noch keine Abgaben"
			text="Erfasse deine erste Abgabe, Prüfung oder Übung – sie erscheint dann hier und auf dem Dashboard."
		>
			{#snippet aktion()}
				<a class="button" href="/abgaben/neu">+ Abgabe</a>
			{/snippet}
		</LeerZustand>
	{:else}
		<LeerZustand
			titel="Noch keine Abgaben"
			text="Abgaben gehören immer zu einem Modul. Lege zuerst ein Modul an."
		>
			{#snippet aktion()}
				<a class="button" href="/module/neu">Zuerst ein Modul anlegen</a>
			{/snippet}
		</LeerZustand>
	{/if}
{:else}
	<!-- GET-Formular: die Filter stehen in der Adresse, funktioniert ohne JavaScript -->
	<form method="GET" class="filter">
		<AuswahlFeld
			name="modul"
			label="Modul"
			optionen={data.modulFilterOptionen}
			wert={data.filter.modulId}
		/>
		{#if kanban}
			<!-- Im Kanban sind die Spalten der Status: kein Status-Filter, aber die Ansicht bleibt -->
			<input type="hidden" name="ansicht" value="kanban" />
		{:else}
			<AuswahlFeld
				name="status"
				label="Status"
				optionen={data.statusOptionen}
				wert={data.filter.status}
			/>
		{/if}
		<button type="submit" class="zweitrangig">Anzeigen</button>
	</form>

	{#if data.abgaben.length === 0}
		<div class="filter-leer">
			<p>Keine Einträge für diesen Filter.</p>
			<a href={data.zuruecksetzen}>Filter zurücksetzen (alle anzeigen)</a>
		</div>
	{:else if kanban}
		<AbgabenKanban spalten={data.spalten} filter={data.filter} />
	{:else}
		<AbgabenTabelle abgaben={data.abgaben} filter={data.filter} />
	{/if}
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

	.knoepfe {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--abstand-3);
	}

	/* Umschalter im Look der Segment-Auswahl (M04/M05): aktive Ansicht weiss und fett */
	.umschalter {
		display: inline-flex;
		gap: 2px;
		padding: 3px;
		border-radius: var(--radius-gross);
		background: var(--farbe-neutral-bg);
	}

	.umschalter a {
		padding: var(--abstand-1) var(--abstand-3);
		border-radius: var(--radius-klein);
		color: var(--farbe-text-gedaempft);
		text-decoration: none;
	}

	.umschalter a:hover {
		color: var(--farbe-text);
	}

	/* Aktiv: nicht nur über die Farbe erkennbar (fett + Schatten), aria-current für Screenreader */
	.umschalter a[aria-current='page'] {
		background: var(--farbe-karte);
		color: var(--farbe-text);
		font-weight: 600;
		box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
	}

	.unterzeile {
		margin: var(--abstand-1) 0 0;
		color: var(--farbe-text-gedaempft);
	}

	.button {
		padding: var(--abstand-2) var(--abstand-4);
		border-radius: var(--radius-klein);
		background: var(--farbe-akzent);
		color: var(--farbe-text-auf-akzent);
		font-weight: 500;
		text-decoration: none;
	}

	.button:hover {
		background: var(--farbe-akzent-dunkel);
	}

	.filter {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: var(--abstand-4);
		margin-bottom: var(--abstand-4);
	}

	.zweitrangig {
		padding: var(--abstand-2) var(--abstand-4);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-klein);
		background: var(--farbe-karte);
		color: var(--farbe-text);
		font: inherit;
		font-weight: 500;
		cursor: pointer;
	}

	.zweitrangig:hover {
		background: var(--farbe-flaeche);
	}

	.filter-leer {
		padding: var(--abstand-6);
		border: 2px dashed var(--farbe-rand);
		border-radius: var(--radius-gross);
		text-align: center;
	}

	.filter-leer p {
		margin: 0 0 var(--abstand-2);
		color: var(--farbe-text-gedaempft);
	}

	.filter-leer a {
		color: var(--farbe-akzent);
		font-weight: 500;
	}
</style>
