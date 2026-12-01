<!--
	Formular für ein Modul (Mockup M09), gemeinsam für «Neues Modul» und «Modul bearbeiten».
	Die Seite liefert die Werte (leer oder vom Server zurück nach einem Fehler) und die Fehler;
	die Action steht auf der Seite (action).
	novalidate: Der Server prüft (pruefeModul), damit die Fehler immer gleich aussehen.
-->
<script>
	import Feld from '#lib/components/Feld.svelte';
	import AuswahlFeld from '#lib/components/AuswahlFeld.svelte';
	import Button from '#lib/components/Button.svelte';
	import Meldung from '#lib/components/Meldung.svelte';
	import { MODUL_FARBEN } from '#lib/konstanten.js';

	// werte: { name, kuerzel, semester, ects, dozierende, farbe }; fehler: Meldung pro Feld
	let {
		werte = {},
		fehler = {},
		semesterOptionen,
		abbrechenHref,
		knopfText = 'Modul speichern',
		action = undefined
	} = $props();

	// Ohne gewählte Farbe ist die erste (Blau) vorgewählt
	let gewaehlteFarbe = $derived(werte.farbe || MODUL_FARBEN[0].wert);
</script>

<form method="POST" {action} novalidate>
	<Feld
		name="name"
		label="Name"
		required
		placeholder="Prototyping"
		wert={werte.name}
		fehler={fehler.name}
	/>

	<div class="zeile">
		<Feld
			name="kuerzel"
			label="Kürzel"
			required
			placeholder="PT"
			wert={werte.kuerzel}
			fehler={fehler.kuerzel}
		/>
		<AuswahlFeld
			name="semester"
			label="Semester"
			required
			optionen={semesterOptionen.map((s) => ({ wert: s, label: s }))}
			wert={werte.semester}
			fehler={fehler.semester}
		/>
	</div>

	<div class="zeile zeile-ects">
		<Feld
			name="ects"
			label="ECTS"
			type="number"
			required
			min="1"
			max="30"
			inputmode="numeric"
			placeholder="6"
			wert={werte.ects}
			fehler={fehler.ects}
		/>
		<Feld
			name="dozierende"
			label="Dozierende"
			placeholder="B. Beispiel, M. Muster"
			wert={werte.dozierende}
			fehler={fehler.dozierende}
		/>
	</div>

	<!-- Farbe: Radio-Buttons, sichtbar als Kreise. Das Label mit dem Farbnamen ist nur für Screenreader sichtbar. -->
	<fieldset aria-describedby={fehler.farbe ? 'farbe-fehler' : undefined}>
		<legend>Farbe</legend>
		<div class="farben">
			{#each MODUL_FARBEN as farbe (farbe.wert)}
				<label>
					<input
						type="radio"
						name="farbe"
						value={farbe.wert}
						checked={farbe.wert === gewaehlteFarbe}
					/>
					<span class="kreis" style:background={farbe.wert}></span>
					<span class="nur-screenreader">{farbe.label}</span>
				</label>
			{/each}
		</div>
		{#if fehler.farbe}
			<p class="fehler" id="farbe-fehler">{fehler.farbe}</p>
		{/if}
	</fieldset>

	{#if fehler.formular}
		<Meldung>{fehler.formular}</Meldung>
	{/if}

	<div class="knoepfe">
		<a class="abbrechen" href={abbrechenHref}>Abbrechen</a>
		<Button>{knopfText}</Button>
	</div>
</form>

<style>
	form {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-4);
	}

	.zeile {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--abstand-4);
	}

	.zeile-ects {
		grid-template-columns: 1fr 2fr;
	}

	/* Handy: Felder untereinander */
	@media (max-width: 767px) {
		.zeile,
		.zeile-ects {
			grid-template-columns: 1fr;
		}
	}

	fieldset {
		margin: 0;
		padding: 0;
		border: none;
	}

	legend {
		margin-bottom: var(--abstand-2);
		padding: 0;
		font-weight: 500;
	}

	.farben {
		display: flex;
		gap: var(--abstand-3);
	}

	.farben label {
		position: relative;
		display: block;
		cursor: pointer;
	}

	/* Der Radio-Button selbst ist unsichtbar, bleibt aber mit Tab und Pfeiltasten bedienbar */
	.farben input {
		position: absolute;
		opacity: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		cursor: pointer;
	}

	.kreis {
		display: block;
		width: 24px;
		height: 24px;
		border-radius: 50%;
	}

	/* Gewählt: dunkler Ring mit Abstand, nicht nur über die Farbe erkennbar */
	.farben input:checked + .kreis {
		outline: 2px solid var(--farbe-text);
		outline-offset: 2px;
	}

	.farben input:focus-visible + .kreis {
		outline: 3px solid var(--farbe-akzent);
		outline-offset: 3px;
	}

	.nur-screenreader {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.fehler {
		margin: var(--abstand-1) 0 0;
		color: var(--farbe-fehler);
		font-size: 12px;
	}

	.knoepfe {
		display: flex;
		justify-content: flex-end;
		align-items: center;
		gap: var(--abstand-3);
	}

	.abbrechen {
		padding: var(--abstand-2) var(--abstand-4);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-klein);
		background: var(--farbe-karte);
		color: var(--farbe-text);
		font-weight: 500;
		text-decoration: none;
	}

	.abbrechen:hover {
		background: var(--farbe-flaeche);
	}
</style>
