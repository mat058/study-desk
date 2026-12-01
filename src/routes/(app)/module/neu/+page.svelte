<!-- Neues Modul erfassen (Mockup M09, US-04) -->
<script>
	import ModulFormular from '#lib/components/ModulFormular.svelte';

	// form: Antwort der Action nach einem Fehler ({ fehler, werte })
	let { data, form } = $props();
</script>

<svelte:head>
	<title>Neues Modul · StudyDesk</title>
</svelte:head>

<h1>Neues Modul</h1>

<div class="karte">
	<ModulFormular
		werte={form?.werte ?? data.werte}
		fehler={form?.fehler ?? {}}
		semesterOptionen={data.semesterOptionen}
		abbrechenHref="/module"
	/>
</div>

<style>
	.karte {
		max-width: 640px;
		margin-top: var(--abstand-6);
		padding: var(--abstand-6);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-gross);
		background: var(--farbe-karte);
	}
</style>
