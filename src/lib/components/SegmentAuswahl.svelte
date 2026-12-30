<!--
	Auswahl als Segment-Buttons (Mockup M06: Priorität «Tief | Mittel | Hoch», Status).
	Technisch sind es Radio-Buttons in einem <fieldset>: Tab springt in die Gruppe,
	Pfeiltasten wechseln die Auswahl, ein Screenreader liest Legende und Option vor.
	optionen: Liste von { wert, label }; wert: die gewählte Option.
-->
<script>
	let {
		name,
		legende,
		optionen,
		wert = '',
		fehler = '',
		onchange = undefined,
		raster = false
	} = $props();

	let fehlerId = $derived(`${name}-fehler`);
</script>

<fieldset aria-describedby={fehler ? fehlerId : undefined}>
	<legend>{legende}</legend>
	<div class="segmente" class:raster>
		{#each optionen as option (option.wert)}
			<label>
				<input type="radio" {name} value={option.wert} checked={option.wert === wert} {onchange} />
				<span>{option.label}</span>
			</label>
		{/each}
	</div>
	{#if fehler}
		<p class="fehler" id={fehlerId}>{fehler}</p>
	{/if}
</fieldset>

<style>
	fieldset {
		min-width: 0;
		margin: 0;
		padding: 0;
		border: none;
	}

	legend {
		margin-bottom: var(--abstand-1);
		padding: 0;
		font-weight: 500;
	}

	.segmente {
		display: inline-flex;
		flex-wrap: wrap;
		max-width: 100%;
		gap: 2px;
		padding: 3px;
		border-radius: var(--radius-knopf);
		background: var(--farbe-neutral-bg);
	}

	/* raster: auf dem Handy zwei Spalten statt gequetscht oder unregelmässig umbrochen */
	@media (max-width: 479px) {
		.segmente.raster {
			display: grid;
			grid-template-columns: 1fr 1fr;
			text-align: center;
			/* Mehrere Reihen: Pillenform würde einen runden Klumpen ergeben */
			border-radius: var(--radius-karte);
		}
	}

	label {
		position: relative;
		cursor: pointer;
	}

	/* Radio unsichtbar, aber bedienbar; sichtbar ist das Segment */
	input {
		position: absolute;
		/* Ohne inset verschiebt text-align: center (Handy) den unsichtbaren Radio-Button nach rechts */
		inset: 0;
		opacity: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		cursor: pointer;
	}

	span {
		display: block;
		padding: var(--segment-polster) var(--abstand-3);
		border-radius: var(--radius-knopf);
		color: var(--farbe-text-gedaempft);
	}

	/* Gewählt: weisser Hintergrund und fett, nicht nur über die Farbe erkennbar */
	input:checked + span {
		background: var(--farbe-karte);
		color: var(--farbe-text);
		font-weight: 600;
		box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
	}

	input:focus-visible + span {
		outline: 2px solid var(--farbe-akzent);
		outline-offset: 2px;
	}

	/* Handy: drei Optionen bleiben in einer Zeile, ein langer Text bricht im Segment um */
	@media (max-width: 479px) {
		.segmente:not(.raster) {
			flex-wrap: nowrap;
		}

		.segmente:not(.raster) span {
			height: 100%;
			padding-inline: var(--abstand-2);
			text-align: center;
		}
	}

	.fehler {
		margin: var(--abstand-1) 0 0;
		color: var(--farbe-fehler);
		font-size: 12px;
	}
</style>
