<!-- Abgaben (Mockup M04 Liste, M05 Kanban, M10 Kalender, D43, D44, D50): Umschalter, Suche, Filter, Sortierung, Status per Klick -->
<script>
	import AbgabenTabelle from '#lib/components/AbgabenTabelle.svelte';
	import AbgabenKanban from '#lib/components/AbgabenKanban.svelte';
	import AbgabenKalender from '#lib/components/AbgabenKalender.svelte';
	import AuswahlFeld from '#lib/components/AuswahlFeld.svelte';
	import Feld from '#lib/components/Feld.svelte';
	import LeerZustand from '#lib/components/LeerZustand.svelte';

	let { data } = $props();

	let ansicht = $derived(data.filter.ansicht);
</script>

<svelte:head>
	<title>Termine · StudyDesk</title>
</svelte:head>

<header>
	<div>
		<h1>Termine</h1>
		{#if data.hatAbgaben}
			<p class="unterzeile">
				{data.kopfzeile}
				{#if data.ausgeblendet}
					· <a class="ausgeblendet" href={data.ausgeblendet.adresse}>{data.ausgeblendet.text}</a>
				{/if}
			</p>
		{/if}
	</div>
	<div class="knoepfe">
		{#if data.hatAbgaben}
			<!-- Umschalter als drei Links: Ansicht steht in der Adresse, geht ohne JavaScript (D43) -->
			<nav class="umschalter" aria-label="Ansicht">
				{#each data.ansichten as eintrag (eintrag.wert)}
					<a
						href={eintrag.adresse}
						aria-current={data.filter.ansicht === eintrag.wert ? 'page' : undefined}
						>{eintrag.label}</a
					>
				{/each}
			</nav>
		{/if}
		<a class="button" href="/abgaben/neu">+ Termin</a>
	</div>
</header>

{#if !data.hatAbgaben}
	{#if data.hatModule}
		<LeerZustand
			titel="Noch keine Termine"
			text="Erfasse deinen ersten Termin, etwa eine Abgabe oder Prüfung – er erscheint dann hier und auf dem Dashboard."
		>
			{#snippet aktion()}
				<a class="button" href="/abgaben/neu">+ Termin</a>
			{/snippet}
		</LeerZustand>
	{:else}
		<LeerZustand
			titel="Noch keine Termine"
			text="Termine gehören immer zu einem Modul. Lege zuerst ein Modul an."
		>
			{#snippet aktion()}
				<a class="button" href="/module/neu">Zuerst ein Modul anlegen</a>
			{/snippet}
		</LeerZustand>
	{/if}
{:else}
	<!-- GET-Formular: Suche, Filter und Sortierung stehen in der Adresse, geht ohne JavaScript. Abgeschickt
	     wird nur mit dem Button (oder Enter im Suchfeld), nicht bei jeder Änderung (Lehre AP 5). -->
	<form method="GET" class="filter">
		<div class="suche">
			<Feld
				name="q"
				label="Suche"
				type="search"
				wert={data.filter.suche}
				placeholder="Titel oder Notiz …"
				maxlength="100"
				autocomplete="off"
			/>
		</div>
		<AuswahlFeld
			name="modul"
			label="Modul"
			optionen={data.modulFilterOptionen}
			wert={data.filter.modulId}
		/>
		{#if ansicht === 'liste'}
			<AuswahlFeld
				name="status"
				label="Status"
				optionen={data.statusOptionen}
				wert={data.filter.status}
			/>
		{:else}
			<!-- Ohne Status-Filter (Kanban: die Spalten sind der Status), aber die Ansicht bleibt -->
			<input type="hidden" name="ansicht" value={ansicht} />
		{/if}
		{#if data.kalender}
			<input type="hidden" name="monat" value={data.kalender.monat} />
		{/if}
		<AuswahlFeld name="typ" label="Typ" optionen={data.typOptionen} wert={data.filter.typ} />
		{#if ansicht !== 'kalender'}
			<AuswahlFeld
				name="sort"
				label="Sortieren"
				optionen={data.sortOptionen}
				wert={data.filter.sort}
			/>
		{/if}
		<div class="aktionen">
			<button type="submit" class="zweitrangig">Anzeigen</button>
			<!-- Bei leerem Ergebnis zeigt der Leer-Zustand unten seinen eigenen Link -->
			{#if data.filterAktiv && (data.abgaben.length > 0 || data.kalender)}
				<a class="zuruecksetzen" href={data.standardAdresse}>Filter zurücksetzen</a>
			{/if}
		</div>
	</form>

	{#if data.kalender}
		<!-- Der Kalender bleibt auch ohne Treffer stehen, damit man weiterblättern kann -->
		<AbgabenKalender
			kalender={data.kalender}
			filter={data.filter}
			navigation={data.kalenderNavigation}
			gefiltert={data.filterAktiv}
		/>
	{:else if data.abgaben.length === 0}
		<div class="filter-leer">
			<p>Keine Einträge für diesen Filter.</p>
			<a href={data.zuruecksetzen}>Filter zurücksetzen (alle anzeigen)</a>
		</div>
	{:else if ansicht === 'kanban'}
		<AbgabenKanban abgaben={data.abgaben} filter={data.filter} />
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
		padding: var(--segment-polster) var(--abstand-3);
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

	.filter {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: var(--abstand-4);
		margin-bottom: var(--abstand-4);
	}

	/* Das Suchfeld bekommt den freien Platz, die Auswahlfelder bleiben schmal */
	.suche {
		flex: 1 1 14rem;
		min-width: 12rem;
	}

	.suche :global(input) {
		width: 100%;
	}

	.aktionen {
		display: flex;
		align-items: center;
		gap: var(--abstand-3);
	}

	.zuruecksetzen {
		color: var(--farbe-akzent);
		font-weight: 500;
	}

	/* Handy: Felder untereinander in voller Breite, Button gut erreichbar */
	@media (max-width: 767px) {
		.filter {
			flex-direction: column;
			align-items: stretch;
		}

		.filter :global(.feld select),
		.filter :global(.feld input) {
			width: 100%;
			min-height: 44px;
		}

		.suche {
			flex: none;
			min-width: 0;
		}

		.aktionen {
			justify-content: space-between;
		}

		.zweitrangig {
			min-height: 44px;
		}
	}

	.zweitrangig {
		padding: var(--knopf-polster) var(--abstand-4);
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
