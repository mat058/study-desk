<!--
	Die Vorschau der gefundenen Termine (D51, D67): Zahl und ein getönter Block pro Termin.
	Ohne eigenes <form> und ohne Knöpfe, damit auch «Modul aus PDFs» (10g Teil B) sie einbetten kann.
	Ab drei Übungen stehen sie in einem eigenen Block mit gemeinsamer Checkbox und Frist (10l).
-->
<script>
	import ImportZeile from '#lib/components/ImportZeile.svelte';
	import UebungenFrist from '#lib/components/UebungenFrist.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import {
		MAX_ZEILEN,
		STANDARD_FRIST,
		gruppenStand,
		klickeGruppe,
		folgtDerFrist
	} from '#lib/import.js';
	import { teileUebungen } from '#lib/abgaben.js';
	import { fristAusWoche } from '#lib/datum.js';

	// anzahl: angekreuzte Zeilen, für den Knopf der Seite (bind:)
	// frist: Einstellung der Leiste nach einer Fehlermeldung (leseFrist)
	let { zeilen, gekuerzt = false, anzahl = $bindable(0), frist = undefined } = $props();

	// Geteilt wird einmal nach dem gelesenen Typ: Wer den Typ einer Zeile ändert, soll sie nicht
	// unter den Fingern verlieren. Die Nummer der Zeile bleibt in den Feldnamen erhalten.
	// svelte-ignore state_referenced_locally
	const teile = teileUebungen(zeilen.map(({ typ }, nummer) => ({ typ, nummer })));
	const uebungen = teile.uebungen.map((eintrag) => eintrag.nummer);
	const rest = teile.rest.map((eintrag) => eintrag.nummer);
	// svelte-ignore state_referenced_locally
	const mitLeiste = uebungen.some((nummer) => zeilen[nummer].wochenDatum);

	// svelte-ignore state_referenced_locally
	let einstellung = $state({ ...STANDARD_FRIST, ...frist });
	// Offen nur, wenn darin etwas zu korrigieren ist
	// svelte-ignore state_referenced_locally
	let gruppeOffen = $state(
		uebungen.some((nummer) => Object.keys(zeilen[nummer].fehler ?? {}).length > 0)
	);
	let behaelter;
	// svelte-ignore state_referenced_locally
	let angekreuzt = $state(zeilen.map((zeile) => zeile.uebernehmen));
	$effect(() => {
		anzahl = angekreuzt.filter(Boolean).length;
	});

	// Die Gruppen-Checkbox braucht JavaScript, darum erscheint sie erst damit
	let gruppe = $derived(gruppenStand(zeilen, uebungen, angekreuzt));
	let mitJs = $state(false);
	$effect(() => {
		mitJs = true;
	});

	function klickeAlle(ereignis) {
		angekreuzt = klickeGruppe(zeilen, uebungen, angekreuzt);
		// Der Browser hat die Checkbox schon umgestellt; bleiben Duplikate frei, stimmt das nicht
		const stand = gruppenStand(zeilen, uebungen, angekreuzt);
		ereignis.currentTarget.checked = stand.alle;
		ereignis.currentTarget.indeterminate = stand.teilweise;
	}

	const feld = (name) => behaelter.querySelector(`[name="${name}"]`);

	// Schreibt die gemeinsame Frist in die Felder der Übungen und meldet es wie eine Eingabe, damit die
	// Zeile folgt. Gerechnet wird immer ab `wochenDatum`, nie ab dem schon verschobenen Datum.
	// Tag und Woche ändern nur das Datum, die Uhrzeit nur die Uhrzeit.
	// Einzeln geänderte Übungen bleiben, wie sie sind (D67).
	function uebernimmFrist(geaendert, wert) {
		einstellung[geaendert] = wert;
		zeilen.forEach((zeile, nummer) => {
			const einzeln = feld(`einzeln-${nummer}`).value === 'true';
			const typ = feld(`typ-${nummer}`).value;
			if (!folgtDerFrist({ wochenDatum: zeile.wochenDatum, einzeln }, typ)) return;
			const { wochentag, zeit, wochenSpaeter } = einstellung;
			const ziel = feld(geaendert === 'zeit' ? `zeit-${nummer}` : `datum-${nummer}`);
			ziel.value =
				geaendert === 'zeit' ? zeit : fristAusWoche(zeile.wochenDatum, wochentag, wochenSpaeter);
			// Mit Markierung, damit die Zeile das nicht für eine eigene Eingabe hält
			ziel.dispatchEvent(new CustomEvent('input', { bubbles: true }));
		});
	}

	// Nach einer Ablehnung steht der Fokus beim ersten fehlerhaften Feld
	function fokussiereFehler(element) {
		element.querySelector('[aria-invalid="true"]')?.focus();
	}
</script>

<h2>{zeilen.length === 1 ? '1 Termin' : `${zeilen.length} Termine`} gefunden</h2>
{#if gekuerzt}
	<p class="gekuerzt">Angezeigt werden nur die ersten {MAX_ZEILEN}.</p>
{/if}

<input type="hidden" name="anzahl" value={zeilen.length} />

{#snippet eintrag(nummer)}
	<ImportZeile
		zeile={zeilen[nummer]}
		{nummer}
		bind:angekreuzt={angekreuzt[nummer]}
		onunvollstaendig={() => {
			if (uebungen.includes(nummer)) gruppeOffen = true;
		}}
	/>
{/snippet}

<div bind:this={behaelter} {@attach fokussiereFehler}>
	<ul class="termine">
		{#each rest as nummer (nummer)}
			<li class="block">{@render eintrag(nummer)}</li>
		{/each}

		{#if uebungen.length > 0}
			<li class="block">
				<div class="gruppenkopf">
					{#if mitJs}
						<label class="haken">
							<input
								type="checkbox"
								checked={gruppe.alle}
								indeterminate={gruppe.teilweise}
								disabled={gruppe.gesperrt}
								aria-describedby={gruppe.teilweise ? 'gruppenstand' : undefined}
								onchange={klickeAlle}
							/>
							<span class="nur-screenreader">Alle Übungen übernehmen</span>
						</label>
					{/if}
					<span class="symbol"><Icon name="pencil" groesse={18} /></span>
					<span class="titel">{uebungen.length} Übungen</span>
					{#if mitJs && gruppe.teilweise}
						<span class="stand" id="gruppenstand"
							>{gruppe.gewaehlt} von {uebungen.length} gewählt</span
						>
					{/if}
				</div>
				<div class="gruppeninhalt">
					{#if mitJs && mitLeiste}
						<UebungenFrist frist={einstellung} onaendern={uebernimmFrist} />
					{/if}
					<!-- Ohne JavaScript offen, sonst zu, ausser es gibt etwas zu korrigieren -->
					<details
						open={!mitJs || gruppeOffen}
						ontoggle={(ereignis) => {
							if (mitJs) gruppeOffen = ereignis.currentTarget.open;
						}}
					>
						<summary>Einzelne Übungen ansehen und ändern</summary>
						<ul>
							{#each uebungen as nummer (nummer)}
								<li class="uebung">{@render eintrag(nummer)}</li>
							{/each}
						</ul>
					</details>
				</div>
			</li>
		{/if}
	</ul>
</div>

<style>
	.gekuerzt {
		color: var(--farbe-text-gedaempft);
		font-size: 13px;
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.termine {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-2);
		margin-top: var(--abstand-4);
	}

	.block {
		padding: 0 var(--abstand-2);
		border-radius: var(--radius-feld);
		background: var(--farbe-block-ruhig);
	}

	.gruppenkopf {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--abstand-1) var(--abstand-3);
		min-height: 56px;
	}

	.haken {
		display: flex;
		justify-content: center;
		align-items: center;
		width: 44px;
		height: 56px;
		margin-right: calc(-1 * var(--abstand-1));
		cursor: pointer;
	}

	.haken input {
		width: 18px;
		height: 18px;
		margin: 0;
		accent-color: var(--farbe-akzent);
	}

	.symbol {
		display: flex;
		color: var(--farbe-text-gedaempft);
	}

	.titel {
		font-weight: 500;
	}

	.stand {
		color: var(--farbe-text-gedaempft);
		font-size: 13px;
	}

	.gruppeninhalt {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-3);
		padding: 0 var(--abstand-2) var(--abstand-3);
	}

	details {
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-feld);
		background: var(--farbe-karte);
	}

	summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--abstand-2);
		min-height: 48px;
		padding: var(--abstand-2) var(--abstand-4);
		font-weight: 500;
		list-style: none;
		cursor: pointer;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	summary::after {
		content: '▾';
		color: var(--farbe-text-gedaempft);
	}

	details[open] > summary::after {
		content: '▴';
	}

	.uebung {
		padding-right: var(--abstand-3);
		border-top: 1px solid var(--farbe-rand);
	}

	/* Der Stift steht schon über dem Block */
	.uebung :global(.symbol) {
		display: none;
	}
</style>
