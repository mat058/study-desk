<!--
	Formular für eine Abgabe (Mockup M06), gemeinsam für «Neue Abgabe» und «Abgabe bearbeiten».
	Die Seite liefert Werte, Fehler und die Liste der eigenen Module; die Action steht auf der Seite.
	novalidate: Der Server prüft (pruefeAbgabe), damit die Fehler immer gleich aussehen.
	Eingegebene Werte stehen in normaler Textfarbe, nur Platzhalter sind grau (Mockup-Befund 7).
-->
<script>
	import Feld from '#lib/components/Feld.svelte';
	import TerminFelder from '#lib/components/TerminFelder.svelte';
	import AuswahlFeld from '#lib/components/AuswahlFeld.svelte';
	import SegmentAuswahl from '#lib/components/SegmentAuswahl.svelte';
	import Button from '#lib/components/Button.svelte';
	import Meldung from '#lib/components/Meldung.svelte';
	import { TYPEN, PRIORITAETEN, STATI } from '#lib/konstanten.js';
	import { zeitNachTypwechsel } from '#lib/abgaben.js';

	// werte: { moduleId, titel, typ, terminArt, datum, monat, jahr, zeit, prioritaet, status, notiz,
	//          ort, gewichtung }
	// modulOptionen: [{ wert: modulId, label: 'PT – Prototyping (HS26)' }]
	let {
		werte = {},
		fehler = {},
		modulOptionen,
		abbrechenHref,
		knopfText = 'Speichern',
		action = undefined
	} = $props();

	// Typ, Terminart und Uhrzeit merkt sich das Formular: Bei «Prüfung» ist die Uhrzeit nicht mit 23:59
	// vorbelegt (Issue #81, D49). Der Server prüft trotzdem (pruefeAbgabe), auch ohne JavaScript.
	// svelte-ignore state_referenced_locally
	let art = $state(werte.terminArt);
	// svelte-ignore state_referenced_locally
	let typ = $state(werte.typ);
	// svelte-ignore state_referenced_locally
	let zeit = $state(werte.zeit ?? '');

	function typGeaendert(ereignis) {
		typ = ereignis.currentTarget.value;
		zeit = zeitNachTypwechsel(typ, zeit);
	}

	// svelte-ignore state_referenced_locally
	const weitereOffen = Boolean(
		werte.ort ||
		(werte.gewichtung ?? '') !== '' ||
		werte.notiz ||
		fehler.ort ||
		fehler.gewichtung ||
		fehler.notiz
	);

	// Ohne gewähltes Modul steht «Bitte wählen …» oben, damit nicht versehentlich das erste Modul gespeichert wird
	// Auch wenn die gespeicherte moduleId nicht (mehr) in der Liste steht (Modul gelöscht, manipuliert),
	// erscheint «Bitte wählen …», sonst würde der Browser still das erste Modul anzeigen.
	let optionenMitLeer = $derived(
		modulOptionen.some((option) => option.wert === werte.moduleId)
			? modulOptionen
			: [{ wert: '', label: 'Bitte wählen …' }, ...modulOptionen]
	);
</script>

<form method="POST" {action} novalidate>
	<SegmentAuswahl
		name="typ"
		legende="Typ"
		optionen={TYPEN}
		wert={typ}
		fehler={fehler.typ}
		onchange={typGeaendert}
		raster
	/>

	<Feld
		name="titel"
		label="Titel"
		required
		placeholder="Übung 10 – Use Cases"
		wert={werte.titel}
		fehler={fehler.titel}
	/>

	<AuswahlFeld
		name="moduleId"
		label="Modul"
		required
		optionen={optionenMitLeer}
		wert={werte.moduleId ?? ''}
		fehler={fehler.moduleId}
	/>

	<TerminFelder {werte} {fehler} {typ} bind:art bind:zeit />

	<div class="zeile">
		<SegmentAuswahl
			name="prioritaet"
			legende="Priorität"
			optionen={PRIORITAETEN}
			wert={werte.prioritaet}
			fehler={fehler.prioritaet}
		/>
		<SegmentAuswahl
			name="status"
			legende="Status"
			optionen={STATI}
			wert={werte.status}
			fehler={fehler.status}
		/>
	</div>

	<!-- Zugeklappt, damit das Formular kurz bleibt; mit Inhalt oder Fehler offen. Ohne JavaScript bedienbar. -->
	<details open={weitereOffen}>
		<summary>Weitere Angaben</summary>
		<div class="weitere">
			<div class="zeile">
				<Feld name="ort" label="Ort" maxlength="100" wert={werte.ort} fehler={fehler.ort} />
				<Feld
					name="gewichtung"
					label="Gewichtung in %"
					inputmode="numeric"
					wert={werte.gewichtung}
					fehler={fehler.gewichtung}
				/>
			</div>

			<div class="notiz">
				<label for="notiz">Notiz</label>
				<textarea
					id="notiz"
					name="notiz"
					rows="3"
					maxlength="2000"
					placeholder="z. B. Use-Case-Diagramm + 2 ausformulierte Use Cases"
					aria-invalid={fehler.notiz ? 'true' : undefined}
					aria-describedby={fehler.notiz ? 'notiz-fehler' : undefined}>{werte.notiz ?? ''}</textarea
				>
				{#if fehler.notiz}
					<p class="fehler" id="notiz-fehler">{fehler.notiz}</p>
				{/if}
			</div>
		</div>
	</details>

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
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: var(--abstand-4);
		align-items: start;
	}

	@media (max-width: 767px) {
		.zeile {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	summary {
		min-height: 44px;
		align-content: center;
		font-weight: 500;
		cursor: pointer;
	}

	.weitere {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-4);
		padding-top: var(--abstand-2);
	}

	.notiz {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-1);
	}

	.notiz label {
		font-weight: 500;
	}

	textarea {
		padding: var(--abstand-2) var(--abstand-3);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-klein);
		background: var(--farbe-karte);
		color: var(--farbe-text);
		font: inherit;
		resize: vertical;
	}

	textarea::placeholder {
		color: var(--farbe-text-gedaempft);
		opacity: 0.7;
	}

	textarea[aria-invalid='true'] {
		border-color: var(--farbe-fehler);
	}

	.fehler {
		margin: 0;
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
