<!-- Neues Modul erfassen (Mockup M09, US-04), wahlweise aus PDFs ausgefüllt (US-17) -->
<script>
	import ModulFormular from '#lib/components/ModulFormular.svelte';
	import { semesterOptionen } from '#lib/semester.js';

	// form: Antwort der Actions – { werte, zeilen, gelesen } nach dem Lesen, { fehler, … } nach einem Fehler
	let { data, form } = $props();

	let werte = $derived(form?.werte ?? data.werte);
</script>

<svelte:head>
	<title>Neues Modul · StudyDesk</title>
</svelte:head>

<div class="formularseite">
	<h1>Neues Modul</h1>

	<div class="karte">
		<ModulFormular
			{werte}
			fehler={form?.fehler ?? {}}
			semesterOptionen={semesterOptionen(data.aktuell, werte.semester)}
			abbrechenHref="/module"
			action="?/speichern"
			pdf={data.pdf}
			grund={form?.grund}
			gelesen={form?.gelesen}
			zeilen={form?.zeilen}
			gekuerzt={form?.gekuerzt}
			frist={form?.frist}
			meldung={form?.meldung}
		/>
	</div>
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

	@media (max-width: 479px) {
		.karte {
			padding: var(--abstand-4) var(--abstand-3);
		}
	}
</style>
