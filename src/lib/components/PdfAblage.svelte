<!--
	Ablagefläche für ein PDF (D51): hineinziehen oder «Datei auswählen», dann startet das Lesen sofort.
	Muss in einem <form> stehen. Im Kern ist es ein normales Dateifeld; ohne JavaScript sieht man genau
	das, dazu den Knopf. Name, Grösse und Anzahl prüft der Browser sofort, den Inhalt nur der Server.
	Mit `sofort={false}` wird nur ausgewählt; gesendet wird dann mit einem Knopf der Seite («Modul aus PDFs»
	hat zwei solche Flächen).
-->
<script>
	import Button from '#lib/components/Button.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { pruefeDateiAngaben } from '#lib/import.js';

	// onauswahl(dateiname): gültige Datei, das Formular wird gleich gesendet
	// onfehler(grund): abgelehnt, nichts wird gesendet
	// beschreibung: ID des Texts, der sagt, was mit der Datei passiert
	// name: Name des Dateifelds; titel: Überschrift, wenn es mehrere Flächen gibt
	let { onauswahl, onfehler, beschreibung, name = 'pdf', titel = '', sofort = true } = $props();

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
		if (!sofort && feld.files.length === 0) return;
		const { grund, datei } = pruefeDateiAngaben([...feld.files]);
		if (grund) {
			feld.value = '';
			onfehler(grund);
			return;
		}
		onauswahl?.(datei.name);
		if (sofort) feld.form.requestSubmit();
		else gewaehlt = datei.name;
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
/>

<!-- Ziehen ist ein Zusatz: Mit Tastatur und Screenreader bedient man das Dateifeld darin -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="ablage"
	class:zieht
	ondragover={darueber}
	ondragleave={() => (zieht = false)}
	ondrop={abgelegt}
>
	{#if titel}
		<p class="titel">{titel}</p>
	{/if}
	<span class="symbol"><Icon name="upload" groesse={sofort ? 32 : 24} /></span>
	{#if mitJs}
		<p class="datei" aria-live="polite">{gewaehlt || 'PDF hierher ziehen'}</p>
	{/if}
	<label class:knopf={mitJs}>
		<span class={mitJs ? '' : 'nur-screenreader'}
			>{#if titel}<span class="nur-screenreader">{titel}: </span>{/if}Datei auswählen</span
		>
		<input
			bind:this={feld}
			{name}
			type="file"
			accept="application/pdf,.pdf"
			required={sofort}
			aria-describedby={beschreibung}
			class:unsichtbar={mitJs}
			onchange={mitJs ? uebernimm : undefined}
		/>
	</label>
	{#if !mitJs && sofort}
		<Button>PDF lesen</Button>
	{/if}
</div>

<style>
	.ablage {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--abstand-3);
		padding: var(--abstand-8) var(--abstand-4);
		border: 2px dashed var(--farbe-rand);
		border-radius: var(--radius-gross);
		text-align: center;
	}

	.zieht {
		border-color: var(--farbe-akzent);
		background: color-mix(in srgb, var(--farbe-akzent) 8%, white);
	}

	.titel {
		font-weight: 500;
	}

	.datei {
		max-width: 100%;
		overflow-wrap: anywhere;
	}

	.symbol {
		color: var(--farbe-akzent);
	}

	label {
		position: relative;
		max-width: 100%;
	}

	.knopf {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: var(--abstand-2) var(--abstand-4);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-klein);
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

	/* Liegt unsichtbar über dem Knopf: klickbar und mit der Tastatur erreichbar */
	.unsichtbar {
		position: absolute;
		inset: 0;
		width: 100%;
		opacity: 0;
		cursor: pointer;
	}
</style>
