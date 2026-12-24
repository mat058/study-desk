<!--
	Die Vorschau der gefundenen Termine (D51): Zahl, «Alle / Keine» und eine Zeile pro Termin.
	Ohne eigenes <form> und ohne Knöpfe, damit auch «Modul aus PDFs» (10g Teil B) sie einbetten kann.
	Ab drei Übungen stehen sie in einer zugeklappten Gruppe mit gemeinsamer Frist (10l).
-->
<script>
	import ImportZeile from '#lib/components/ImportZeile.svelte';
	import UebungenFrist from '#lib/components/UebungenFrist.svelte';
	import {
		MAX_ZEILEN,
		STANDARD_FRIST,
		angekreuztNachSammelKnopf,
		haekchenNachFrist
	} from '#lib/import.js';
	import { teileUebungen } from '#lib/abgaben.js';
	import { fristAusWoche, heuteZuerich } from '#lib/datum.js';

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
	// Wo jemand selbst geklickt hat, ändert die gemeinsame Frist kein Häkchen mehr
	const vonHand = new Set();

	// svelte-ignore state_referenced_locally
	let angekreuzt = $state(zeilen.map((zeile) => zeile.uebernehmen));
	$effect(() => {
		anzahl = angekreuzt.filter(Boolean).length;
	});

	// «Alle / Keine» brauchen JavaScript, darum erscheinen die Knöpfe erst damit
	let gewaehlteUebungen = $derived(uebungen.filter((nummer) => angekreuzt[nummer]).length);
	let mitJs = $state(false);
	$effect(() => {
		mitJs = true;
	});

	function waehle(nummern, wert) {
		for (const nummer of nummern) {
			vonHand.add(nummer);
			angekreuzt[nummer] = angekreuztNachSammelKnopf(zeilen[nummer], wert, angekreuzt[nummer]);
		}
	}

	const feld = (name) => behaelter.querySelector(`[name="${name}"]`);

	// Schreibt die gemeinsame Frist in die Felder der Übungen und meldet es wie eine Eingabe, damit die
	// Zeile folgt. Gerechnet wird immer ab `wochenDatum`, nie ab dem schon verschobenen Datum.
	// Tag und Woche ändern nur das Datum, die Uhrzeit nur die Uhrzeit.
	function uebernimmFrist(geaendert, wert) {
		einstellung[geaendert] = wert;
		const heute = heuteZuerich();
		zeilen.forEach((zeile, nummer) => {
			const { wochenDatum } = zeile;
			if (!wochenDatum || feld(`typ-${nummer}`).value !== 'uebung') return;
			const { wochentag, zeit, wochenSpaeter } = einstellung;
			const ziel = feld(geaendert === 'zeit' ? `zeit-${nummer}` : `datum-${nummer}`);
			const neu =
				geaendert === 'zeit' ? zeit : fristAusWoche(wochenDatum, wochentag, wochenSpaeter);
			// Bei «Nur Monat» ist das Datumsfeld gesperrt und zählt nicht
			if (geaendert !== 'zeit' && !ziel.disabled && !vonHand.has(nummer)) {
				angekreuzt[nummer] = haekchenNachFrist(zeile, angekreuzt[nummer], ziel.value, neu, heute);
			}
			ziel.value = neu;
			ziel.dispatchEvent(new Event('input', { bubbles: true }));
		});
	}

	// Nach einer Ablehnung steht der Fokus beim ersten fehlerhaften Feld
	function fokussiereFehler(element) {
		element.querySelector('[aria-invalid="true"]')?.focus();
	}
</script>

<div class="kopf">
	<h2>{zeilen.length === 1 ? '1 Termin' : `${zeilen.length} Termine`} gefunden</h2>
	{#if mitJs}
		<div class="auswahl">
			<button type="button" onclick={() => waehle(zeilen.keys(), true)}>Alle</button>
			<span aria-hidden="true">/</span>
			<button type="button" onclick={() => waehle(zeilen.keys(), false)}>Keine</button>
		</div>
	{/if}
</div>
{#if gekuerzt}
	<p class="gekuerzt">Angezeigt werden nur die ersten {MAX_ZEILEN}.</p>
{/if}

<input type="hidden" name="anzahl" value={zeilen.length} />

{#snippet liste(nummern)}
	<ul>
		{#each nummern as nummer (nummer)}
			<li>
				<ImportZeile
					zeile={zeilen[nummer]}
					{nummer}
					bind:angekreuzt={angekreuzt[nummer]}
					onunvollstaendig={() => {
						if (uebungen.includes(nummer)) gruppeOffen = true;
					}}
				/>
			</li>
		{/each}
	</ul>
{/snippet}

<div
	bind:this={behaelter}
	{@attach fokussiereFehler}
	onchange={(ereignis) => {
		const treffer = /^uebernehmen-(\d+)$/.exec(ereignis.target.name);
		if (treffer) vonHand.add(Number(treffer[1]));
	}}
>
	{#if rest.length > 0}
		{@render liste(rest)}
	{/if}

	{#if uebungen.length > 0}
		{#if mitJs && mitLeiste}
			<UebungenFrist frist={einstellung} onaendern={uebernimmFrist} />
		{/if}
		<div class="gruppe">
			<details bind:open={gruppeOffen}>
				<summary>
					<span class="pfeil" aria-hidden="true">{gruppeOffen ? '▾' : '▸'}</span>
					{uebungen.length} Übungen{mitJs ? ` · ${gewaehlteUebungen} gewählt` : ''}
				</summary>
				{@render liste(uebungen)}
			</details>
			<!-- Ausserhalb von <summary>, damit ein Klick hier die Gruppe nicht auf- oder zuklappt -->
			{#if mitJs}
				<div class="auswahl">
					<button type="button" aria-label="Alle Übungen" onclick={() => waehle(uebungen, true)}
						>Alle</button
					>
					<span aria-hidden="true">/</span>
					<button type="button" aria-label="Keine Übungen" onclick={() => waehle(uebungen, false)}
						>Keine</button
					>
				</div>
			{/if}
		</div>
	{/if}
</div>

<style>
	.kopf {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: var(--abstand-2);
	}

	.auswahl {
		display: flex;
		align-items: center;
		color: var(--farbe-text-gedaempft);
	}

	.auswahl button {
		min-width: 44px;
		min-height: 44px;
		padding: var(--abstand-1) var(--abstand-2);
		border: none;
		background: none;
		color: var(--farbe-akzent-dunkel);
		font: inherit;
		cursor: pointer;
	}

	.auswahl button:hover {
		text-decoration: underline;
	}

	.gekuerzt {
		color: var(--farbe-text-gedaempft);
		font-size: 13px;
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		border-top: 1px solid var(--farbe-rand);
	}

	li:last-child {
		border-bottom: 1px solid var(--farbe-rand);
	}

	.gruppe {
		position: relative;
		border-top: 1px solid var(--farbe-rand);
		border-bottom: 1px solid var(--farbe-rand);
	}

	.gruppe li:last-child {
		border-bottom: none;
	}

	.gruppe .auswahl {
		position: absolute;
		top: 0;
		right: 0;
		min-height: 56px;
	}

	summary {
		display: flex;
		align-items: center;
		gap: var(--abstand-2);
		/* Rechts Platz für «Alle / Keine» */
		min-height: 56px;
		padding-right: 140px;
		font-weight: 500;
		list-style: none;
		cursor: pointer;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	.pfeil {
		width: 44px;
		color: var(--farbe-text-gedaempft);
		text-align: center;
	}
</style>
