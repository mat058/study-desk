<!--
	Die Vorschau der gefundenen Termine (D51): Zahl, «Alle / Keine» und eine Zeile pro Termin.
	Ohne eigenes <form> und ohne Knöpfe, damit auch «Modul aus PDFs» (10g Teil B) sie einbetten kann.
-->
<script>
	import ImportZeile from '#lib/components/ImportZeile.svelte';
	import { MAX_ZEILEN, angekreuztNachSammelKnopf } from '#lib/import.js';

	// anzahl: angekreuzte Zeilen, für den Knopf der Seite (bind:)
	let { zeilen, gekuerzt = false, anzahl = $bindable(0) } = $props();

	// svelte-ignore state_referenced_locally
	let angekreuzt = $state(zeilen.map((zeile) => zeile.uebernehmen));
	$effect(() => {
		anzahl = angekreuzt.filter(Boolean).length;
	});

	// «Alle / Keine» brauchen JavaScript, darum erscheinen die Knöpfe erst damit
	let mitJs = $state(false);
	$effect(() => {
		mitJs = true;
	});

	function waehleAlle(wert) {
		angekreuzt = zeilen.map((zeile, i) => angekreuztNachSammelKnopf(zeile, wert, angekreuzt[i]));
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
			<button type="button" onclick={() => waehleAlle(true)}>Alle</button>
			<span aria-hidden="true">/</span>
			<button type="button" onclick={() => waehleAlle(false)}>Keine</button>
		</div>
	{/if}
</div>
{#if gekuerzt}
	<p class="gekuerzt">Angezeigt werden nur die ersten {MAX_ZEILEN}.</p>
{/if}

<input type="hidden" name="anzahl" value={zeilen.length} />
<ul {@attach fokussiereFehler}>
	{#each zeilen as zeile, nummer (nummer)}
		<li><ImportZeile {zeile} {nummer} bind:angekreuzt={angekreuzt[nummer]} /></li>
	{/each}
</ul>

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
</style>
