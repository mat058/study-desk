<!--
	Ablagefläche für ein PDF (D51): hineinziehen oder «Datei auswählen», dann startet das Lesen sofort.
	Muss in einem <form> stehen. Im Kern ist es ein normales Dateifeld; ohne JavaScript sieht man genau
	das, dazu den Knopf. Name, Grösse und Anzahl prüft der Browser sofort, den Inhalt nur der Server.
	Mit `kompakt` ist es ein schmales Feld (44 px) mit `titel`: Es wird nur ausgewählt, gesendet wird mit
	einem Knopf der Seite («Modul aus PDFs» hat zwei solche Felder nebeneinander).
-->
<script>
	import Button from '#lib/components/Button.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { pruefeDateiAngaben } from '#lib/import.js';

	// onauswahl(dateiname): gültige Datei, das Formular wird gleich gesendet
	// onfehler(grund): abgelehnt, nichts wird gesendet
	// beschreibung: ID des Texts, der sagt, was mit der Datei passiert
	// name: Name des Dateifelds; titel: Beschriftung des kompakten Felds
	let { onauswahl, onfehler, beschreibung, name = 'pdf', titel = '', kompakt = false } = $props();

	let gewaehlt = $state('');

	let mitJs = $state(false);
	$effect(() => {
		mitJs = true;
	});

	let zieht = $state(false);
	let feld;

	function uebernimm() {
		gewaehlt = '';
		// Auswahl abgebrochen: ohne sofortiges Senden ist das kein Fehler
		if (kompakt && feld.files.length === 0) return;
		const { grund, datei } = pruefeDateiAngaben([...feld.files]);
		if (grund) {
			feld.value = '';
			onfehler(grund);
			return;
		}
		onauswahl?.(datei.name);
		if (kompakt) gewaehlt = datei.name;
		else feld.form.requestSubmit();
	}

	function entferne() {
		feld.value = '';
		gewaehlt = '';
		feld.focus();
	}

	function abgelegt(ereignis) {
		ereignis.preventDefault();
		zieht = false;
		feld.files = ereignis.dataTransfer.files;
		uebernimm();
	}

	// Ohne preventDefault würde der Browser das PDF selbst öffnen
	function darueber(ereignis) {
		ereignis.preventDefault();
		zieht = true;
	}
</script>

<!-- Neben die Fläche gezogen, würde der Browser das PDF öffnen und die Seite verlassen -->
<svelte:window
	ondragover={(ereignis) => ereignis.preventDefault()}
	ondrop={(ereignis) => ereignis.preventDefault()}
	onpageshow={() => (gewaehlt = kompakt ? (feld.files[0]?.name ?? '') : gewaehlt)}
/>

{#snippet dateifeld()}
	<input
		bind:this={feld}
		{name}
		type="file"
		accept="application/pdf,.pdf"
		required={!kompakt}
		aria-describedby={beschreibung}
		class:unsichtbar={mitJs}
		onchange={mitJs ? uebernimm : undefined}
	/>
{/snippet}

<!-- Ziehen ist ein Zusatz: Mit Tastatur und Screenreader bedient man das Dateifeld darin -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class={kompakt ? 'kompakt' : 'ablage'}
	class:zieht
	class:gewaehlt={kompakt && gewaehlt}
	title={kompakt && gewaehlt ? gewaehlt : undefined}
	ondragover={darueber}
	ondragleave={() => (zieht = false)}
	ondrop={abgelegt}
>
	{#if kompakt}
		<!-- Das Label füllt das Feld: Ein Klick irgendwo darauf öffnet die Dateiauswahl -->
		<label class="flaeche">
			<Icon name={gewaehlt ? 'circle-check' : 'upload'} groesse={20} />
			<span class="name">{titel}</span>
			{#if gewaehlt}
				<span class="nur-screenreader">: {gewaehlt}</span>
			{/if}
			{@render dateifeld()}
		</label>
		{#if gewaehlt}
			<button type="button" class="entfernen" onclick={entferne}>
				<Icon name="x" />
				<span class="nur-screenreader">{titel} entfernen</span>
			</button>
		{/if}
		<p class="nur-screenreader" role="status">{gewaehlt ? `${titel}: ${gewaehlt} gewählt` : ''}</p>
	{:else}
		<span class="symbol"><Icon name="upload" groesse={32} /></span>
		{#if mitJs}
			<p class="datei" aria-live="polite">PDF hierher ziehen</p>
		{/if}
		<label class:knopf={mitJs}>
			<span class={mitJs ? '' : 'nur-screenreader'}>Datei auswählen</span>
			{@render dateifeld()}
		</label>
		{#if !mitJs}
			<Button>PDF lesen</Button>
		{/if}
	{/if}
</div>

<style>
	.ablage {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--abstand-3);
		padding: var(--abstand-8) var(--abstand-4);
		border: 2px dashed var(--farbe-feldrand);
		border-radius: var(--radius-karte);
		text-align: center;
	}

	.zieht {
		border-color: var(--farbe-akzent);
		background: color-mix(in srgb, var(--farbe-akzent) 8%, white);
	}

	.datei {
		max-width: 100%;
		overflow-wrap: anywhere;
	}

	.symbol {
		color: var(--farbe-link);
	}

	label {
		position: relative;
		max-width: 100%;
	}

	.knopf {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: var(--knopf-polster) var(--abstand-4);
		border: 1px solid var(--farbe-feldrand);
		border-radius: var(--radius-knopf);
		background: var(--farbe-karte);
		font-weight: 500;
		cursor: pointer;
	}

	.knopf:hover {
		background: var(--farbe-flaeche);
	}

	.knopf:focus-within {
		outline: 2px solid var(--farbe-akzent);
		outline-offset: 2px;
	}

	input {
		max-width: 100%;
	}

	/* Schmales Feld: eine Zeile, 44 px hoch */
	.kompakt {
		display: flex;
		align-items: stretch;
		min-width: 0;
		min-height: 44px;
		border: 1px dashed var(--farbe-feldrand);
		border-radius: var(--radius-feld);
	}

	.kompakt.zieht {
		border-color: var(--farbe-akzent);
	}

	.kompakt.gewaehlt {
		border-style: solid;
		border-color: var(--farbe-erfolg);
		background: var(--farbe-erfolg-bg);
		color: var(--farbe-erfolg);
	}

	/* Ohne JavaScript steht das sichtbare Dateifeld neben bzw. unter der Beschriftung */
	.flaeche {
		display: flex;
		flex: 1;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--abstand-2);
		min-width: 0;
		padding: var(--abstand-2) var(--abstand-3);
		font-weight: 500;
		cursor: pointer;
	}

	.flaeche:focus-within {
		outline: 2px solid var(--farbe-akzent);
		outline-offset: 2px;
		border-radius: var(--radius-feld);
	}

	.entfernen {
		display: flex;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
		width: 44px;
		padding: 0;
		border: none;
		background: none;
		color: inherit;
		cursor: pointer;
	}

	/* Liegt unsichtbar über dem Knopf: klickbar und mit der Tastatur erreichbar */
	.unsichtbar {
		position: absolute;
		inset: 0;
		width: 100%;
		opacity: 0;
		cursor: pointer;
	}
</style>
