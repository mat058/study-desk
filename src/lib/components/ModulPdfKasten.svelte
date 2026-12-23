<!--
	Kasten «Aus PDF ausfüllen» (Mockup M09, US-17): zwei freiwillige Dateien, gelesen wird mit einem Knopf.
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
				sofort={false}
				beschreibung="pdf-hinweis"
				{onauswahl}
				{onfehler}
			/>
			<PdfAblage
				name="programm"
				titel="Semesterprogramm"
				sofort={false}
				beschreibung="pdf-hinweis"
				{onauswahl}
				{onfehler}
			/>
		</div>
		<p class="hinweis" id="pdf-hinweis">
			Eine Datei genügt, am besten beide zusammen. Die PDFs werden zur Erkennung an Claude gesendet,
			nicht gespeichert · noch
			{pdf.uebrig}
			{pdf.uebrig === 1 ? 'Import' : 'Importe'}
		</p>
		{#if ersetztTermine}
			<p class="hinweis">Erneutes Lesen ersetzt die Terminliste.</p>
		{/if}
		<div class="knopf">
			<Button formaction="?/lesen">PDFs lesen</Button>
		</div>
	{/if}
</fieldset>

<style>
	.kasten {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-3);
		min-width: 0;
		margin: 0;
		padding: var(--abstand-4);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-gross);
		background: var(--farbe-flaeche);
	}

	legend {
		padding: 0 var(--abstand-1);
		font-weight: 500;
	}

	.dateien {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: var(--abstand-3);
	}

	@media (max-width: 479px) {
		.dateien {
			grid-template-columns: minmax(0, 1fr);
		}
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
	}
</style>
