<!-- Modul bearbeiten und löschen (Mockup M09 und M14, US-05) -->
<script>
	import ModulFormular from '#lib/components/ModulFormular.svelte';
	import Rueckfrage from '#lib/components/Rueckfrage.svelte';
	import { rueckfrageText } from '#lib/module.js';

	// form: Antwort der Action «speichern» nach einem Fehler ({ fehler, werte })
	let { data, form } = $props();
</script>

<svelte:head>
	<title>{data.modul.name} bearbeiten · StudyDesk</title>
</svelte:head>

<h1>Modul bearbeiten</h1>

<div class="karte">
	<!-- Vorausgefüllt mit dem gespeicherten Modul; nach einem Fehler mit dem, was der User eingegeben hat -->
	<ModulFormular
		werte={form?.werte ?? data.modul}
		fehler={form?.fehler ?? {}}
		semesterOptionen={data.semesterOptionen}
		abbrechenHref="/module/{data.modul._id}"
		action="?/speichern"
	/>
</div>

<!-- Löschen steht bewusst getrennt und rot abgesetzt unter dem Formular (Mockup-Regel 9) -->
<section class="gefahr">
	<h2>Modul löschen</h2>
	<p>{rueckfrageText(data.abgabenAnzahl)}</p>
	<Rueckfrage
		triggerText="Modul löschen"
		titel="Modul «{data.modul.kuerzel}» löschen?"
		text="{rueckfrageText(data.abgabenAnzahl)} Das kann nicht rückgängig gemacht werden."
		aktion="?/loeschen"
	/>
</section>

<style>
	.karte {
		max-width: 640px;
		margin-top: var(--abstand-6);
		padding: var(--abstand-6);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-gross);
		background: var(--farbe-karte);
	}

	.gefahr {
		max-width: 640px;
		margin-top: var(--abstand-6);
		padding: var(--abstand-6);
		border: 1px solid var(--farbe-fehler);
		border-radius: var(--radius-gross);
		background: var(--farbe-karte);
	}

	.gefahr p {
		margin: var(--abstand-2) 0 var(--abstand-4);
		color: var(--farbe-text-gedaempft);
	}
</style>
