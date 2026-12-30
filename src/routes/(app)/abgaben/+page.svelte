<!-- Abgaben (Mockup M04 Liste, M05 Kanban, M10 Kalender, D43, D44, D50, D60): Umschalter, Suche, Filter, Sortierung, Status per Klick -->
<script>
	import AbgabenTabelle from '#lib/components/AbgabenTabelle.svelte';
	import AbgabenKanban from '#lib/components/AbgabenKanban.svelte';
	import AbgabenKalender from '#lib/components/AbgabenKalender.svelte';
	import AuswahlFeld from '#lib/components/AuswahlFeld.svelte';
	import Feld from '#lib/components/Feld.svelte';
	import LeerZustand from '#lib/components/LeerZustand.svelte';
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { neuerTerminAdresse } from '#lib/abgaben.js';

	let { data } = $props();

	// Filter wirken sofort (10r): Jede Auswahl schickt das Formular ab, die Suche kurz nach dem letzten
	// Tastendruck. Ohne JavaScript gibt es dafür den Knopf «Anzeigen».
	const SUCHE_WARTEN_MS = 400;
	let wartet;

	// Der Text im Suchfeld gehört während des Tippens der Person: Der bereinigte Wert vom Server darf
	// ihn nicht überschreiben. Nach einem Link («Filter zurücksetzen») gilt wieder die Adresse.
	// svelte-ignore state_referenced_locally
	let suche = $state(data.filter.suche);
	beforeNavigate(({ type }) => {
		if (type !== 'form') clearTimeout(wartet);
	});
	afterNavigate(({ type }) => {
		if (type !== 'form') suche = data.filter.suche;
	});

	function beiEingabe({ target, currentTarget }) {
		if (target.name !== 'q') return;
		suche = target.value;
		clearTimeout(wartet);
		wartet = setTimeout(() => currentTarget.requestSubmit(), SUCHE_WARTEN_MS);
	}

	// Nur die Auswahlfelder; die Checkbox «Filter» hat keinen Namen und die Suche läuft über beiEingabe
	function beiAuswahl({ target, currentTarget }) {
		if (!target.matches('select')) return;
		// Eine neu gewählte Sortierung beginnt wieder in ihrer Standard-Richtung
		const richtung = currentTarget.querySelector('input[name="richtung"]');
		if (target.name === 'sort' && richtung) richtung.disabled = true;
		currentTarget.requestSubmit();
	}

	// «Filter zurücksetzen» bleibt immer im Layout, damit nichts springt. Bei leerem Ergebnis zeigt der
	// Leer-Zustand unten seinen eigenen Link.
	let zeigeZuruecksetzen = $derived(
		data.filterAktiv && (data.abgaben.length > 0 || Boolean(data.kalender))
	);

	let ansicht = $derived(data.filter.ansicht);
	// Der Kalender hat einen eigenen Eintrag in der Sidebar, darum auch einen eigenen Titel (D60)
	let titel = $derived(ansicht === 'kalender' ? 'Kalender' : 'Termine');
</script>

<svelte:head>
	<title>{titel} · StudyDesk</title>
</svelte:head>

<header>
	<div>
		<h1>{titel}</h1>
		<!-- Die Trefferzahl sieht man nicht, Screenreader hören sie nach jedem Filtern (D66). Das Element
		     bleibt immer da, sonst würde eine Änderung nicht gemeldet -->
		<p class="nur-screenreader" role="status">{data.hatAbgaben ? data.kopfzeile : ''}</p>
	</div>
	<div class="knoepfe">
		{#if data.hatAbgaben && ansicht !== 'kalender'}
			<!-- Umschalter als zwei Links: Ansicht steht in der Adresse, geht ohne JavaScript (D43).
			     Den Kalender erreicht man nur über die Sidebar, darum fehlt er dort ganz (D60) -->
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
		<a class="button" href={neuerTerminAdresse(data.filter)}>+ Termin</a>
	</div>
</header>

{#if !data.hatAbgaben}
	{#if data.hatModule}
		<LeerZustand
			titel="Noch keine Termine"
			text="Erfasse deinen ersten Termin, etwa eine Abgabe oder Prüfung – er erscheint dann hier und auf dem Dashboard."
		>
			{#snippet aktion()}
				<a class="button" href={neuerTerminAdresse(data.filter)}>+ Termin</a>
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
	<!-- GET-Formular: Suche, Filter und Sortierung stehen in der Adresse, geht ohne JavaScript. Mit
	     JavaScript wirkt jede Änderung sofort (10r), Fokus und Scroll-Position bleiben dabei. -->
	<form
		method="GET"
		class="filter"
		data-sveltekit-reset="false"
		data-sveltekit-replacestate
		oninput={beiEingabe}
		onchange={beiAuswahl}
		onsubmit={() => clearTimeout(wartet)}
	>
		<div class="suche">
			<Feld
				name="q"
				label="Suche"
				type="search"
				wert={suche}
				placeholder="Titel oder Notiz …"
				maxlength="100"
				autocomplete="off"
			/>
		</div>
		<!-- Handy: Ist nur gesucht, ist «Filter» zugeklappt und ohne Zahl. Darum hier ein eigener Link -->
		{#if data.filter.suche && data.anzahlFilter === 0}
			<a class="suche-zuruecksetzen" href={data.standardAdresse}>Suche zurücksetzen</a>
		{/if}

		<!-- Handy: Checkbox und Label klappen die übrigen Filter auf, nur mit CSS, geht ohne JavaScript.
		     Die Checkbox hat keinen Namen und steht darum nicht in der Adresse. Desktop: beides unsichtbar.
		     Kein <details>: Das liesse sich auf dem Desktop nicht in allen Browsern offen erzwingen. -->
		<input type="checkbox" id="filter-offen" class="nur-screenreader" />
		<label for="filter-offen" class="filter-knopf" class:aktiv={data.anzahlFilter > 0}>
			Filter{data.anzahlFilter > 0 ? ` (${data.anzahlFilter})` : ''}
			<span aria-hidden="true">▾</span>
		</label>
		<div class="weitere">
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
				<!-- In der Liste am Desktop sortieren die Spaltenköpfe, das Feld ist dort ausgeblendet -->
				<div class="sortierwahl" class:nur-schmal={ansicht === 'liste'}>
					<AuswahlFeld
						name="sort"
						label="Sortieren"
						optionen={data.sortOptionen}
						wert={data.filter.sort}
					/>
				</div>
			{/if}
			{#if data.filter.umgekehrt}
				<input type="hidden" name="richtung" value="um" />
			{/if}
			<div class="aktionen">
				<noscript><button type="submit" class="zweitrangig">Anzeigen</button></noscript>
				<a class="zuruecksetzen" class:unsichtbar={!zeigeZuruecksetzen} href={data.standardAdresse}
					>Filter zurücksetzen</a
				>
			</div>
		</div>
	</form>

	{#if data.kalender}
		<!-- Der Kalender bleibt auch ohne Treffer stehen, damit man weiterblättern kann -->
		<AbgabenKalender
			kalender={data.kalender}
			filter={data.filter}
			navigation={data.kalenderNavigation}
			gefiltert={data.filterAktiv}
			aboLink={data.aboLink}
			aboOffen={data.aboOffen}
			ohneDatumOffen={data.ohneDatumOffen}
		/>
	{:else if data.abgaben.length === 0}
		<div class="filter-leer">
			<!-- Vom Dashboard-Block mit 0 aus: «nichts überfällig» ist eine gute Nachricht, kein Fehler -->
			<p>
				{data.filter.status === 'ueberfaellig' &&
				!data.filter.modulId &&
				!data.filter.typ &&
				!data.filter.suche
					? 'Nichts überfällig.'
					: 'Keine Einträge für diesen Filter.'}
			</p>
			{#if data.erledigteTreffer}
				<p><a href={data.erledigteTreffer.adresse}>{data.erledigteTreffer.text}</a></p>
			{/if}
			<a href={data.zuruecksetzen}>Filter zurücksetzen (alle anzeigen)</a>
		</div>
	{:else if ansicht === 'kanban'}
		<AbgabenKanban abgaben={data.abgaben} filter={data.filter} />
	{:else}
		<AbgabenTabelle abgaben={data.abgaben} filter={data.filter} sortierung={data.sortierung} />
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
		border-radius: var(--radius-knopf);
		background: var(--farbe-neutral-bg);
	}

	.umschalter a {
		padding: var(--segment-polster) var(--abstand-3);
		border-radius: var(--radius-knopf);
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
		color: var(--farbe-link);
		font-weight: 500;
		white-space: nowrap;
	}

	.unsichtbar {
		visibility: hidden;
	}

	/* Ab hier zeigt die Liste ihre Spaltenköpfe (wie in AbgabenTabelle) */
	@media (min-width: 768px) {
		.sortierwahl.nur-schmal {
			display: none;
		}
	}

	/* Nur auf dem Handy sichtbar; dort gehört die Gruppe nicht zum Layout */
	#filter-offen,
	.filter-knopf,
	.suche-zuruecksetzen {
		display: none;
	}

	/* Desktop: Die Gruppe verschwindet aus dem Layout, ihre Felder stehen direkt in der Filterzeile */
	.weitere {
		display: contents;
	}

	/* Breiter Bildschirm: alles auf einer Zeile (10m). Nur Suche und Modul (lange Namen) geben nach,
	   damit in den anderen Auswahlfeldern kein Text abgeschnitten wird. Darunter bricht die Zeile um. */
	@media (min-width: 1400px) {
		.filter {
			flex-wrap: nowrap;
			gap: var(--abstand-3);
		}

		.filter :global(.feld) {
			flex-shrink: 0;
		}

		.filter :global(.feld:has(select[name='modul'])) {
			flex: 0 1 18rem;
			min-width: 0;
		}

		.suche {
			flex-basis: 9rem;
			min-width: 9rem;
		}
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

		.suche-zuruecksetzen {
			display: block;
			padding-block: var(--abstand-2);
			font-weight: 500;
		}

		#filter-offen:checked + .filter-knopf span {
			transform: rotate(180deg);
		}

		.aktionen {
			justify-content: space-between;
		}

		/* display statt none: Die Checkbox bleibt per Tastatur erreichbar (.nur-screenreader) */
		#filter-offen {
			display: block;
		}

		.filter-knopf {
			display: flex;
			justify-content: center;
			align-items: center;
			gap: var(--abstand-2);
			min-height: 44px;
			border: 1px solid var(--farbe-feldrand);
			border-radius: var(--radius-knopf);
			background: var(--farbe-karte);
			font-weight: 500;
			cursor: pointer;
		}

		/* Aktive Filter: Zahl im Text, dazu Rahmen und Schrift in der Akzentfarbe */
		.filter-knopf.aktiv {
			border-color: var(--farbe-akzent);
			color: var(--farbe-akzent-dunkel);
			font-weight: 600;
		}

		#filter-offen:focus-visible + .filter-knopf {
			outline: 2px solid var(--farbe-akzent);
			outline-offset: 2px;
		}

		.weitere {
			display: none;
		}

		#filter-offen:checked ~ .weitere {
			display: flex;
			flex-direction: column;
			gap: var(--abstand-4);
		}

		.zweitrangig {
			min-height: 44px;
		}
	}

	.zweitrangig {
		padding: var(--knopf-polster) var(--abstand-4);
		border: 1px solid var(--farbe-feldrand);
		border-radius: var(--radius-knopf);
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
		border: 2px dashed var(--farbe-feldrand);
		border-radius: var(--radius-karte);
		text-align: center;
	}

	.filter-leer p {
		margin: 0 0 var(--abstand-2);
		color: var(--farbe-text-gedaempft);
	}

	.filter-leer a {
		color: var(--farbe-link);
		font-weight: 500;
	}
</style>
