<!--
	«Aus PDF ausfüllen» (Mockup M09, US-17): zwei freiwillige Dateien in einer Zeile, gelesen wird mit einem
	Knopf.
	Steht INNERHALB des Modul-Formulars, so schickt der Knopf die schon getippten Werte mit.
-->
<script>
	import Button from '#lib/components/Button.svelte';
	import Meldung from '#lib/components/Meldung.svelte';
	import PdfAblage from '#lib/components/PdfAblage.svelte';
	import { MODUL_MELDUNGEN } from '#lib/modul-import.js';

	// pdf: { verfuegbar, uebrig } vom Server; grund: Schlüssel in MODUL_MELDUNGEN;
	// gelesen: Die Felder wurden eben ausgefüllt; ersetztTermine: Es steht schon eine Terminliste da
	let { pdf, grund = '', gelesen = false, ersetztTermine = false, onfehler, onauswahl } = $props();

	let gesperrt = $derived(!pdf.verfuegbar || pdf.uebrig === 0);
	let anzeige = $derived(
		grund || (!pdf.verfuegbar ? 'nicht-verfuegbar' : pdf.uebrig === 0 ? 'limit-konto' : '')
	);
</script>

<fieldset class="kasten">
	<legend>Aus PDF ausfüllen</legend>

	{#if anzeige}
		<Meldung>{MODUL_MELDUNGEN[anzeige]}</Meldung>
	{/if}
	<p class="status" role="status">
		{gelesen
			? 'PDFs gelesen. Leere Felder sind ausgefüllt, bitte prüfen. Noch nichts gespeichert.'
			: ''}
	</p>

	{#if !gesperrt}
		<div class="dateien">
			<PdfAblage
				name="beschreibung"
				titel="Modulbeschreibung"
				kompakt
				beschreibung="pdf-hinweis"
				{onauswahl}
				{onfehler}
			/>
			<PdfAblage
				name="programm"
				titel="Semesterprogramm"
				kompakt
				beschreibung="pdf-hinweis"
				{onauswahl}
				{onfehler}
			/>
			<div class="knopf">
				<Button formaction="?/lesen">PDFs lesen</Button>
			</div>
		</div>
		<p class="hinweis" id="pdf-hinweis">
			Ein PDF genügt · Wird an Claude gesendet, nicht gespeichert · noch {pdf.uebrig}
			{pdf.uebrig === 1 ? 'Import' : 'Importe'}
		</p>
		{#if ersetztTermine}
			<p class="hinweis">Erneutes Lesen ersetzt die Terminliste.</p>
		{/if}
	{/if}
</fieldset>

<style>
	/* Kein Kasten: nur eine Linie zum Formular darunter */
	.kasten {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-2);
		min-width: 0;
		margin: 0;
		padding: 0 0 var(--abstand-4);
		border: none;
		border-bottom: 1px solid var(--farbe-rand);
	}

	legend {
		margin-bottom: var(--abstand-2);
		padding: 0;
		font-weight: 500;
	}

	/* Eine Zeile; wird es eng, rutschen die Felder und der Knopf untereinander */
	.dateien {
		display: flex;
		flex-wrap: wrap;
		gap: var(--abstand-3);
	}

	.dateien > :global(.kompakt) {
		flex: 1 1 220px;
	}

	.status:empty {
		display: none;
	}

	.status {
		color: var(--farbe-erfolg);
	}

	.hinweis {
		color: var(--farbe-text-gedaempft);
		font-size: 13px;
	}

	.knopf {
		display: flex;
		justify-content: flex-end;
		margin-left: auto;
	}

	.knopf > :global(button) {
		min-height: 44px;
	}
</style>
