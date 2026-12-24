<!--
	Monatsansicht der Termine (Mockup M10 vereinfacht, US-26, 10i, D50): ab 1024 px ein Raster Montag bis
	Sonntag, darunter eine Liste der Tage mit Terminen (gleiches Markup, nur CSS). Später als sonst
	(768 px), weil neben der Sidebar sonst jede Spalte nur etwa 70 px breit wäre.
	kalender: aus baueKalender (load). navigation: Adressen { zurueck, heute, weiter }. gefiltert: Ist ein
	Filter gesetzt?
-->
<script>
	import Icon from '#lib/components/Icon.svelte';
	import KalenderEintrag from '#lib/components/KalenderEintrag.svelte';
	import { WOCHENTAGE } from '#lib/datum.js';
	import { gruppenText } from '#lib/kalender.js';

	let { kalender, filter, navigation, gefiltert = false } = $props();
</script>

<!-- Eine Zeile: ein Termin oder die Gruppe der Übungen (ab 3 am selben Tag) -->
{#snippet zeile(eintrag)}
	<li>
		{#if eintrag.art === 'termin'}
			<KalenderEintrag abgabe={eintrag.abgabe} {filter} />
		{:else}
			{@const kopf = gruppenText(eintrag.abgaben)}
			<details>
				<summary>
					{kopf.text}
					{#if kopf.ueberfaellig}
						· <span class="ueberfaellig">
							<Icon name="circle-alert" groesse={14} />
							{kopf.ueberfaellig}
						</span>
					{/if}
				</summary>
				<ul>
					{#each eintrag.abgaben as abgabe (abgabe._id)}
						<li><KalenderEintrag {abgabe} {filter} /></li>
					{/each}
				</ul>
			</details>
		{/if}
	</li>
{/snippet}

{#snippet zeilen(liste)}
	<ul>
		{#each liste as eintrag (eintrag.art === 'termin' ? eintrag.abgabe._id : 'uebungen')}
			{@render zeile(eintrag)}
		{/each}
	</ul>
{/snippet}

<!-- Blättern mit normalen Links: Der Monat steht in der Adresse, geht ohne JavaScript -->
<div class="blaettern">
	<h2>{kalender.titel}</h2>
	<nav aria-label="Monat wählen">
		<a href={navigation.zurueck} aria-label="Voriger Monat">‹</a>
		<a href={navigation.heute}>Heute</a>
		<a href={navigation.weiter} aria-label="Nächster Monat">›</a>
	</nav>
</div>

{#if kalender.anzahl === 0}
	<p class="hinweis">Keine Termine {gefiltert ? 'für diesen Filter ' : ''}im {kalender.titel}.</p>
{/if}

{#if kalender.nurMonat.anzahl > 0}
	<section class="ohne-datum">
		<h3>Im {kalender.monatsName}, Datum offen</h3>
		{@render zeilen(kalender.nurMonat.sichtbar)}
	</section>
{/if}

<table>
	<caption class="nur-screenreader">Termine im {kalender.titel}</caption>
	<thead>
		<tr>
			{#each WOCHENTAGE as tag (tag.wert)}
				<th scope="col">
					<abbr title={tag.label}>{tag.label.slice(0, 2)}</abbr>
				</th>
			{/each}
		</tr>
	</thead>
	<tbody>
		{#each kalender.wochen as woche (woche[0].datum)}
			<tr>
				{#each woche as tag (tag.datum)}
					<td
						class:fremd={!tag.imMonat}
						class:leer={tag.anzahl === 0}
						aria-current={tag.heute ? 'date' : undefined}
					>
						<time datetime={tag.datum}>
							<span class="nummer" aria-hidden="true">{tag.tag}</span>
							<span class="langform">{tag.label}{tag.heute ? ' · Heute' : ''}</span>
						</time>
						{#if tag.anzahl > 0}
							{@render zeilen(tag.sichtbar)}
						{/if}
						{#if tag.weitere.length > 0}
							<!-- <details> klappt ohne JavaScript auf und zu -->
							<details>
								<summary>+ {tag.anzahlWeitere} weitere</summary>
								{@render zeilen(tag.weitere)}
							</details>
						{/if}
					</td>
				{/each}
			</tr>
		{/each}
	</tbody>
</table>

{#if kalender.offen.anzahl > 0}
	<section class="ohne-datum">
		<h3>Termin offen</h3>
		{@render zeilen(kalender.offen.sichtbar)}
	</section>
{/if}

<style>
	.blaettern {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: var(--abstand-3);
		margin-bottom: var(--abstand-3);
	}

	nav {
		display: flex;
		gap: var(--abstand-2);
	}

	nav a {
		display: inline-grid;
		place-items: center;
		min-width: 44px;
		min-height: 44px;
		padding: 0 var(--abstand-3);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-klein);
		background: var(--farbe-karte);
		color: var(--farbe-text);
		font-weight: 500;
		text-decoration: none;
	}

	nav a:hover {
		background: var(--farbe-flaeche);
	}

	.hinweis {
		margin-bottom: var(--abstand-3);
		color: var(--farbe-text-gedaempft);
	}

	.ohne-datum {
		margin-bottom: var(--abstand-4);
		padding: var(--abstand-3);
		border: 2px dashed var(--farbe-rand);
		border-radius: var(--radius-gross);
	}

	.ohne-datum h3 {
		margin: 0 0 var(--abstand-2);
		font-size: 14px;
	}

	table + .ohne-datum {
		margin: var(--abstand-4) 0 0;
	}

	ul {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.ohne-datum > ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
		align-items: start;
	}

	/* fixed: alle Spalten gleich breit, lange Titel werden gekürzt statt die Tabelle zu verbreitern */
	table {
		width: 100%;
		table-layout: fixed;
		border-collapse: collapse;
		background: var(--farbe-karte);
	}

	th {
		padding: var(--abstand-2);
		border: 1px solid var(--farbe-rand);
		color: var(--farbe-text-gedaempft);
		font-size: 12px;
		text-align: left;
	}

	abbr {
		text-decoration: none;
	}

	td {
		height: 6.5rem;
		padding: var(--abstand-1);
		border: 1px solid var(--farbe-rand);
		vertical-align: top;
	}

	.fremd {
		background: var(--farbe-flaeche);
	}

	.nummer {
		display: inline-grid;
		place-items: center;
		min-width: 24px;
		height: 24px;
		margin-bottom: var(--abstand-1);
		font-size: 12px;
		font-weight: 600;
	}

	.fremd .nummer {
		color: var(--farbe-text-gedaempft);
		font-weight: 400;
	}

	/* Heute: gefüllter Kreis, für Screenreader «Heute» im Text und aria-current */
	td[aria-current='date'] .nummer {
		border-radius: 999px;
		background: var(--farbe-akzent);
		color: var(--farbe-text-auf-akzent);
	}

	/* Am Desktop zeigt die Zahl den Tag, der ausgeschriebene Tag ist nur für Screenreader */
	.langform {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	summary {
		padding: 2px var(--abstand-1);
		color: var(--farbe-akzent-dunkel);
		font-size: 12px;
		font-weight: 500;
		cursor: pointer;
	}

	/* Wie beim einzelnen überfälligen Eintrag: Fehlerfarbe und Warn-Icon, nicht nur die Farbe */
	.ueberfaellig {
		display: inline-flex;
		align-items: center;
		gap: 2px;
		padding: 0 var(--abstand-1);
		border: 1px solid var(--farbe-fehler);
		border-radius: var(--radius-klein);
		background: var(--farbe-fehler-bg);
		color: var(--farbe-fehler);
		font-weight: 600;
		white-space: nowrap;
	}

	details[open] > summary {
		margin-bottom: var(--abstand-1);
	}

	details > ul {
		margin-top: var(--abstand-1);
	}

	/* Schmal (Handy, halbes Fenster): Liste der Tage mit Terminen statt Raster */
	@media (max-width: 1023px) {
		table,
		tbody,
		tr,
		td {
			display: block;
		}

		table {
			background: transparent;
		}

		thead {
			display: none;
		}

		td {
			height: auto;
			margin-bottom: var(--abstand-3);
			padding: var(--abstand-3);
			border-radius: var(--radius-gross);
			background: var(--farbe-karte);
		}

		td.leer,
		td.fremd {
			display: none;
		}

		.nummer {
			display: none;
		}

		.langform {
			position: static;
			display: block;
			width: auto;
			height: auto;
			margin-bottom: var(--abstand-2);
			overflow: visible;
			clip-path: none;
			font-weight: 600;
		}

		td[aria-current='date'] {
			border: 2px solid var(--farbe-akzent);
		}

		summary {
			display: list-item;
			min-height: 44px;
			padding-block: var(--abstand-3);
			font-size: 14px;
		}
	}
</style>
