<!-- Modul bearbeiten und löschen (Mockup M09 und M14, US-05) -->
<script>
	import ModulFormular from '#lib/components/ModulFormular.svelte';
	import Rueckfrage from '#lib/components/Rueckfrage.svelte';
	import { rueckfrageText } from '#lib/module.js';

	// form: Antwort der Actions – { werte, gelesen } nach «PDFs lesen», { fehler, werte } nach einem Fehler
	let { data, form } = $props();
</script>

<svelte:head>
	<title>{data.modul.name} bearbeiten · StudyDesk</title>
</svelte:head>

<div class="formularseite">
	<h1>Modul bearbeiten</h1>

	<div class="karte">
		<!-- Vorausgefüllt mit dem gespeicherten Modul; nach einem Fehler mit dem, was der User eingegeben hat -->
		<ModulFormular
			werte={form?.werte ?? data.modul}
			meldung={form?.meldung}
			fehler={form?.fehler ?? {}}
			semesterOptionen={data.semesterOptionen}
			abbrechenHref="/module/{data.modul._id}"
			action="?/speichern"
			pdf={data.pdf}
			grund={form?.grund}
			gelesen={form?.gelesen}
		/>
		<p class="termine">
			Termine holst du mit <a class="im-text" href="/module/{data.modul._id}/import"
				>Semesterplan importieren</a
			>.
		</p>
	</div>

	<!-- Löschen steht bewusst getrennt und rot abgesetzt unter dem Formular (Mockup-Regel 9) -->
	<section class="gefahr">
		<h2>Modul löschen</h2>
		<p>{rueckfrageText(data.abgabenAnzahl, data.sessionAnzahl)}</p>
		<Rueckfrage
			triggerText="Modul löschen"
			titel="Modul «{data.modul.kuerzel}» löschen?"
			text="{rueckfrageText(
				data.abgabenAnzahl,
				data.sessionAnzahl
			)} Das kann nicht rückgängig gemacht werden."
			aktion="?/loeschen"
		/>
	</section>
</div>

<style>
	.karte {
		margin-top: var(--abstand-6);
		padding: var(--abstand-6);
		border: 1px solid transparent;
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
	}

	.termine {
		margin-top: var(--abstand-4);
		color: var(--farbe-text-gedaempft);
		font-size: 13px;
	}

	.gefahr {
		margin-top: var(--abstand-6);
		padding: var(--abstand-6);
		border: 1px solid var(--farbe-fehler);
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
	}

	.gefahr p {
		margin: var(--abstand-2) 0 var(--abstand-4);
		color: var(--farbe-text-gedaempft);
	}
</style>
