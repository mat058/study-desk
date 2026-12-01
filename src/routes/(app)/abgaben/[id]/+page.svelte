<!-- Abgabe bearbeiten und löschen (Mockup M06 und M14, US-10, US-11) -->
<script>
	import AbgabeFormular from '#lib/components/AbgabeFormular.svelte';
	import Rueckfrage from '#lib/components/Rueckfrage.svelte';

	// form: Antwort der Action «speichern» nach einem Fehler ({ fehler, werte })
	let { data, form } = $props();
</script>

<svelte:head>
	<title>{data.abgabe.titel} bearbeiten · StudyDesk</title>
</svelte:head>

<h1>Abgabe bearbeiten</h1>

<div class="karte">
	<!-- Vorausgefüllt mit der gespeicherten Abgabe; nach einem Fehler mit dem, was der User eingegeben hat -->
	<AbgabeFormular
		werte={form?.werte ?? data.abgabe}
		fehler={form?.fehler ?? {}}
		modulOptionen={data.modulOptionen}
		abbrechenHref={data.abbrechenHref}
		action={data.vonModul ? '?/speichern&von=modul' : '?/speichern'}
	/>
</div>

<!-- Löschen getrennt und rot abgesetzt unter dem Formular (wie bei den Modulen, Mockup-Regel 9) -->
<section class="gefahr">
	<h2>Abgabe löschen</h2>
	<p>Die Abgabe wird endgültig entfernt.</p>
	<Rueckfrage
		triggerText="Abgabe löschen"
		titel="Abgabe «{data.abgabe.titel}» endgültig löschen?"
		text="Das kann nicht rückgängig gemacht werden."
		aktion={data.vonModul ? '?/loeschen&von=modul' : '?/loeschen'}
	/>
</section>

<style>
	.karte {
		max-width: 680px;
		margin-top: var(--abstand-6);
		padding: var(--abstand-6);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-gross);
		background: var(--farbe-karte);
	}

	.gefahr {
		max-width: 680px;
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
