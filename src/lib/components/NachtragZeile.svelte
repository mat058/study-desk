<!--
	Eine Zeile beim Nachtragen früherer Module (Mockup M21): Modul, ECTS, Note.
	index: bestimmt die Feldnamen (name-0, ects-0, note-0 …); zeile: { name, ects, note } (gebunden)
	entfernbar/onentfernen: der «×»-Knopf, nur mit JavaScript.
-->
<script>
	let { index, zeile = $bindable(), entfernbar = false, onentfernen } = $props();

	const FELDER = [
		{ name: 'name', label: 'Modul', platzhalter: 'Modulname', art: undefined, max: 100 },
		{ name: 'ects', label: 'ECTS', platzhalter: '6', art: 'numeric', max: 2 },
		{ name: 'note', label: 'Note', platzhalter: 'z. B. 4.5', art: 'decimal', max: 4 }
	];
</script>

<div class="zeile">
	{#each FELDER as feld (feld.name)}
		{@const schluessel = `${feld.name}-${index}`}
		<div class="feld {feld.name}">
			<!-- Die Spaltenüberschriften stehen oben; auf dem Handy wird das Label sichtbar -->
			<label for={schluessel}>{feld.label}<span class="nur-screenreader"> {index + 1}</span></label>
			<input
				id={schluessel}
				name={schluessel}
				maxlength={feld.max}
				inputmode={feld.art}
				placeholder={feld.platzhalter}
				bind:value={zeile[feld.name]}
				aria-invalid={zeile.fehler[feld.name] ? 'true' : undefined}
				aria-describedby={zeile.fehler[feld.name] ? `${schluessel}-fehler` : undefined}
			/>
		</div>
	{/each}
	<div class="weg">
		{#if entfernbar}
			<button type="button" aria-label="Zeile {index + 1} entfernen" onclick={onentfernen}>×</button
			>
		{/if}
	</div>
	<!-- Fehler über die ganze Breite: In den schmalen Spalten brächen sie Wort für Wort um -->
	{#each FELDER as feld (feld.name)}
		{@const schluessel = `${feld.name}-${index}`}
		{#if zeile.fehler[feld.name]}
			{@const text = zeile.fehler[feld.name]}
			<p class="fehler" id="{schluessel}-fehler">
				{text.startsWith(feld.label) ? text : `${feld.label}: ${text}`}
			</p>
		{/if}
	{/each}
</div>

<style>
	.zeile {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 80px 90px 44px;
		column-gap: var(--abstand-3);
		row-gap: var(--abstand-1);
		align-items: start;
	}

	.feld {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-1);
		min-width: 0;
	}

	/* Am Desktop nur für Screenreader, die Überschrift steht in der Kopfzeile darüber */
	label {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	input {
		width: 100%;
		min-width: 0;
		padding: var(--abstand-2) var(--abstand-3);
		border: 1px solid var(--farbe-feldrand);
		border-radius: var(--radius-feld);
		background: var(--farbe-karte);
		color: var(--farbe-text);
	}

	input::placeholder {
		color: var(--farbe-text-gedaempft);
		opacity: 0.7;
	}

	input[aria-invalid='true'] {
		border-color: var(--farbe-fehler);
	}

	.fehler {
		grid-column: 1 / -1;
		color: var(--farbe-fehler);
		font-size: 12px;
	}

	.weg button {
		width: 44px;
		height: 40px;
		border: none;
		border-radius: var(--radius-knopf);
		background: none;
		font-size: 20px;
		cursor: pointer;
	}

	.weg button:hover {
		background: var(--farbe-flaeche);
	}

	@media (max-width: 559px) {
		.zeile {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 44px;
			padding-bottom: var(--abstand-3);
			border-bottom: 1px solid var(--farbe-rand);
		}

		.feld.name {
			grid-column: 1 / -1;
		}

		label {
			position: static;
			width: auto;
			height: auto;
			clip-path: none;
			font-size: 12px;
		}

		.weg {
			align-self: end;
		}
	}
</style>
