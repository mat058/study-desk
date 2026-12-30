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
	import KalenderAbo from '#lib/components/KalenderAbo.svelte';
	import { onMount } from 'svelte';
	import { WOCHENTAGE, istEchtesDatum } from '#lib/datum.js';
	import { gruppenText } from '#lib/kalender.js';
	import { filterParameter } from '#lib/abgaben.js';

	let {
		kalender,
		filter,
		navigation,
		gefiltert = false,
		aboLink = null,
		aboOffen = false,
		ohneDatumOffen = false
	} = $props();

	let abo;

	// Nach «Link erstellen» oder «erneuern» ist das Fenster wieder offen
	onMount(() => {
		if (aboOffen) abo.showModal();
	});

	// Ohne JavaScript führt der Link zur Karte in den Einstellungen
	function oeffneAbo(event) {
		event.preventDefault();
		abo.showModal();
	}

	// Sofort speichern, aber erst bei einem vollständigen Datum: Beim Tippen des Jahres meldet der
	// Browser schon Zwischenstände wie 0002
	function speichere({ currentTarget }) {
		if (istEchtesDatum(currentTarget.value)) currentTarget.form.requestSubmit();
	}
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
	<a class="abonnieren" href="/einstellungen#kalender-abo" onclick={oeffneAbo}>
		Kalender abonnieren
	</a>
	<nav aria-label="Monat wählen">
		<a href={navigation.zurueck} aria-label="Voriger Monat">‹</a>
		<a href={navigation.heute}>Heute</a>
		<a href={navigation.weiter} aria-label="Nächster Monat">›</a>
	</nav>
</div>

{#if kalender.anzahl === 0}
	<p class="nur-screenreader">
		Keine Termine {gefiltert ? 'für diesen Filter ' : ''}im {kalender.titel}.
	</p>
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

<!-- Termine ohne Datum: Das Datumsfeld daneben setzt es direkt, der Termin wandert dann ins Raster -->
{#if kalender.offen.length > 0}
	<details class="ohne-datum" id="ohne-datum" open={ohneDatumOffen}>
		<summary>Ohne Datum · {kalender.offen.length}</summary>
		<ul class="offen">
			{#each kalender.offen as abgabe (abgabe._id)}
				<li>
					<KalenderEintrag {abgabe} {filter} />
					<form method="POST" action="/abgaben?/datum">
						<input type="hidden" name="id" value={abgabe._id} />
						{#each [...filterParameter( { ...filter, monat: kalender.monat } )] as [name, wert] (name)}
							<input type="hidden" {name} value={wert} />
						{/each}
						<input
							type="date"
							name="datum"
							aria-label="Datum für «{abgabe.titel}» ({abgabe.modul.kuerzel})"
							min="2000-01-01"
							max="2099-12-31"
							onchange={speichere}
						/>
						<noscript><button class="speichern">Speichern</button></noscript>
					</form>
				</li>
			{/each}
		</ul>
	</details>
{/if}

<dialog bind:this={abo} aria-labelledby="abo-titel">
	<div class="dialogkopf">
		<h2 id="abo-titel">Kalender abonnieren</h2>
		<form method="dialog">
			<button class="schliessen" aria-label="Schliessen"><Icon name="x" groesse={16} /></button>
		</form>
	</div>
	<KalenderAbo {aboLink} basis="/einstellungen" zurueck={kalender.monat} />
</dialog>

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
		border: 1px solid var(--farbe-feldrand);
		border-radius: var(--radius-knopf);
		background: var(--farbe-karte);
		color: var(--farbe-text);
		font-weight: 500;
		text-decoration: none;
	}

	nav a:hover {
		background: var(--farbe-flaeche);
	}

	.ohne-datum {
		margin-bottom: var(--abstand-4);
		padding: var(--abstand-3);
		border: 1px solid transparent;
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
		box-shadow: var(--schatten-karte);
	}

	.ohne-datum > summary {
		min-height: 44px;
		padding-block: var(--abstand-3);
		color: var(--farbe-text);
		font-size: 14px;
		font-weight: 600;
	}

	.offen {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-2);
	}

	.offen li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--abstand-2);
	}

	/* Der Termin links nimmt den Platz, Datumsfeld daneben, auf dem Handy darunter */
	.offen li > :global(.eintrag) {
		flex: 1 1 14rem;
		width: auto;
		min-width: 0;
	}

	.offen form {
		display: flex;
		gap: var(--abstand-2);
	}

	.offen input[type='date'],
	.speichern {
		min-height: 44px;
		padding: 0 var(--abstand-3);
		border: 1px solid var(--farbe-feldrand);
		border-radius: var(--radius-feld);
		background: var(--farbe-karte);
		color: var(--farbe-text);
		font: inherit;
	}

	.abonnieren {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		margin-left: auto;
		color: var(--farbe-link);
		font-weight: 500;
	}

	dialog {
		width: min(480px, calc(100vw - 2 * var(--abstand-4)));
		padding: var(--abstand-6);
		border: none;
		border-radius: var(--radius-karte);
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
		color: var(--farbe-text);
	}

	dialog::backdrop {
		background: rgba(0, 0, 0, 0.45);
	}

	.dialogkopf {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--abstand-3);
	}

	.schliessen {
		display: inline-grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border: none;
		background: transparent;
		color: var(--farbe-text-gedaempft);
		cursor: pointer;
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

	/* fixed: alle Spalten gleich breit, lange Titel werden gekürzt statt die Tabelle zu verbreitern */
	table {
		width: 100%;
		table-layout: fixed;
		border-collapse: separate;
		border-spacing: 0;
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
		box-shadow: var(--schatten-karte);
		overflow: hidden;
	}

	th {
		padding: var(--abstand-2);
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
		border-top: 1px solid var(--farbe-rand);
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
			box-shadow: none;
			overflow: visible;
		}

		thead {
			display: none;
		}

		td {
			height: auto;
			margin-bottom: var(--abstand-3);
			padding: var(--abstand-3);
			border-top: none;
			border-radius: var(--radius-karte);
			background: var(--farbe-karte);
			box-shadow: var(--schatten-karte);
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
