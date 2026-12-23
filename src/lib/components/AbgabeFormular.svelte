<!--
	Formular für eine Abgabe (Mockup M06), gemeinsam für «Neue Abgabe» und «Abgabe bearbeiten».
	Die Seite liefert Werte, Fehler und die Liste der eigenen Module; die Action steht auf der Seite.
	novalidate: Der Server prüft (pruefeAbgabe), damit die Fehler immer gleich aussehen.
	Eingegebene Werte stehen in normaler Textfarbe, nur Platzhalter sind grau (Mockup-Befund 7).
-->
<script>
	import Feld from '#lib/components/Feld.svelte';
	import AuswahlFeld from '#lib/components/AuswahlFeld.svelte';
	import SegmentAuswahl from '#lib/components/SegmentAuswahl.svelte';
	import Button from '#lib/components/Button.svelte';
	import Meldung from '#lib/components/Meldung.svelte';
	import { TYPEN, PRIORITAETEN, STATI } from '#lib/konstanten.js';
	import { zeitNachTypwechsel } from '#lib/abgaben.js';

	// werte: { moduleId, titel, typ, datum, zeit, prioritaet, status, notiz }
	// modulOptionen: [{ wert: modulId, label: 'PT – Prototyping (HS26)' }]
	let {
		werte = {},
		fehler = {},
		modulOptionen,
		abbrechenHref,
		knopfText = 'Speichern',
		action = undefined
	} = $props();

	// «Termin noch offen»: Datum und Uhrzeit verschwinden. Erst mit JavaScript (mitJs), sonst blieben die
	// Felder ohne JavaScript für immer weg; der Server entscheidet ohnehin (pruefeAbgabe). Die Felder
	// werden nur ausgeblendet und gesperrt: Gesperrte schickt der Browser nicht, das Getippte bleibt aber.
	// svelte-ignore state_referenced_locally
	let terminOffen = $state(werte.terminOffen ?? false);
	let mitJs = $state(false);
	$effect(() => {
		mitJs = true;
	});
	let ohneTermin = $derived(mitJs && terminOffen);

	function terminGeaendert(ereignis) {
		terminOffen = ereignis.currentTarget.checked;
		// Beim Abwählen wieder die übliche Standardzeit (ausser bei Prüfungen)
		if (!terminOffen) zeit = zeitNachTypwechsel(typ, zeit);
	}

	// Typ und Uhrzeit merkt sich das Formular selbst: Bei «Prüfung» ist die Uhrzeit Pflicht und nicht
	// mit 23:59 vorbelegt (Issue #81). Der Server prüft trotzdem (pruefeAbgabe), auch ohne JavaScript.
	// svelte-ignore state_referenced_locally
	let typ = $state(werte.typ);
	// svelte-ignore state_referenced_locally
	let zeit = $state(werte.zeit ?? '');

	function typGeaendert(ereignis) {
		typ = ereignis.currentTarget.value;
		zeit = zeitNachTypwechsel(typ, zeit);
	}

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
	<Feld
		name="titel"
		label="Titel"
		required
		placeholder="Übung 10 – Use Cases"
		wert={werte.titel}
		fehler={fehler.titel}
	/>

	<div class="zeile">
		<AuswahlFeld
			name="moduleId"
			label="Modul"
			required
			optionen={optionenMitLeer}
			wert={werte.moduleId ?? ''}
			fehler={fehler.moduleId}
		/>
		<AuswahlFeld
			name="typ"
			label="Typ"
			optionen={TYPEN}
			wert={werte.typ}
			fehler={fehler.typ}
			onchange={typGeaendert}
		/>
	</div>

	<label class="termin-offen">
		<input type="checkbox" name="terminOffen" checked={terminOffen} onchange={terminGeaendert} />
		<span>Termin noch offen</span>
	</label>

	<!-- Fehler beim Datum muss man auch sehen, wenn die Felder ausgeblendet sind -->
	<div class="zeile zeile-deadline" hidden={ohneTermin && !fehler.datum}>
		<Feld
			name="datum"
			label="Deadline (Datum)"
			type="date"
			required
			disabled={ohneTermin}
			wert={werte.datum}
			fehler={fehler.datum}
		/>
		<Feld
			name="zeit"
			label="Uhrzeit"
			type="time"
			required={typ === 'pruefung'}
			disabled={ohneTermin}
			wert={zeit}
			fehler={fehler.zeit}
			oninput={(ereignis) => (zeit = ereignis.currentTarget.value)}
		/>
	</div>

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

	.zeile-deadline {
		grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
	}

	/* display: grid würde das Attribut hidden überstimmen */
	.zeile[hidden] {
		display: none;
	}

	.termin-offen {
		display: flex;
		align-items: center;
		gap: var(--abstand-2);
		min-height: 44px;
		margin-bottom: calc(var(--abstand-2) * -1);
		cursor: pointer;
	}

	.termin-offen input {
		width: 18px;
		height: 18px;
		margin: 0;
		accent-color: var(--farbe-akzent);
	}

	@media (max-width: 767px) {
		.zeile,
		.zeile-deadline {
			grid-template-columns: minmax(0, 1fr);
		}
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
