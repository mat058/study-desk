<!--
	«Mit KI aus PDF ausfüllen» (Mockup M09, US-17, D67): eine flache Karte mit zwei freiwilligen Dateien und
	einem Knopf, breit in einer Zeile.
	Steht INNERHALB des Modul-Formulars, so schickt der Knopf die schon getippten Werte mit.
-->
<script>
	import Button from '#lib/components/Button.svelte';
	import Meldung from '#lib/components/Meldung.svelte';
	import PdfAblage from '#lib/components/PdfAblage.svelte';
	import { MODUL_MELDUNGEN } from '#lib/modul-import.js';
	import { limitKontoMeldung } from '#lib/import.js';
	import { heuteZuerich } from '#lib/datum.js';

	// pdf: { verfuegbar, uebrig } vom Server; grund: Schlüssel in MODUL_MELDUNGEN;
	// gelesen: Die Felder wurden eben ausgefüllt; ersetztTermine: Es steht schon eine Terminliste da
	let { pdf, grund = '', gelesen = false, ersetztTermine = false, onfehler, onauswahl } = $props();

	let gesperrt = $derived(!pdf.verfuegbar || pdf.uebrig === 0);
	let anzeige = $derived(
		grund || (!pdf.verfuegbar ? 'nicht-verfuegbar' : pdf.uebrig === 0 ? 'limit-konto' : '')
	);
</script>

<div class="formularkarte kasten" role="group" aria-labelledby="pdf-titel">
	<h2 id="pdf-titel">Mit KI aus PDF ausfüllen</h2>

	{#if anzeige}
		<Meldung>
			{anzeige === 'limit-konto' ? limitKontoMeldung(heuteZuerich()) : MODUL_MELDUNGEN[anzeige]}
		</Meldung>
	{/if}
	<!-- Steht auch leer da, damit Screenreader die Meldung vorlesen -->
	<p class="status" role="status">
		{gelesen
			? 'PDFs gelesen. Leere Felder sind ausgefüllt, bitte prüfen. Noch nichts gespeichert.'
			: ''}
	</p>

	{#if !gesperrt}
		<div class="dateien">
			<PdfAblage name="beschreibung" titel="Modulbeschreibung" kompakt {onauswahl} {onfehler} />
			<PdfAblage name="programm" titel="Semesterprogramm" kompakt {onauswahl} {onfehler} />
			<div class="knopf">
				<Button formaction="?/lesen">PDFs lesen</Button>
			</div>
		</div>
		{#if ersetztTermine}
			<p class="hinweis">Erneutes Lesen ersetzt die Terminliste.</p>
		{/if}
	{/if}
</div>

<style>
	/* Titel, Dateifelder und Knopf in einer Zeile; wird es eng, rutschen sie untereinander */
	.kasten {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--abstand-3) var(--abstand-6);
		padding-block: var(--abstand-4);
	}

	/* Meldungen und Hinweise stehen in eigenen Zeilen darunter; im HTML bleiben sie vor bzw. nach den
	   Feldern, damit die Vorlesereihenfolge stimmt */
	.kasten > :global(:not(h2, .dateien)) {
		order: 1;
		flex-basis: 100%;
	}

	/* Passt neben dem Titel nicht alles in eine Zeile, rutschen Felder und Knopf zusammen darunter */
	.dateien {
		display: flex;
		flex: 1 1 560px;
		flex-wrap: wrap;
		gap: var(--abstand-3);
	}

	.dateien > :global(.kompakt) {
		flex: 1 1 180px;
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
		align-items: center;
		justify-content: flex-end;
		margin-left: auto;
	}

	.knopf > :global(button) {
		min-height: 44px;
	}
</style>
