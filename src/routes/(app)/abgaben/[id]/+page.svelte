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

<div class="formularseite">
	<h1>Termin bearbeiten</h1>

	{#if data.abgabe.hinweis}
		<!-- Aus dem PDF-Import (D51), nur zum Lesen: Das Formular ändert ihn nicht -->
		<p class="hinweis"><strong>Hinweis aus dem PDF:</strong> {data.abgabe.hinweis}</p>
	{/if}

	{#if data.abgabe.woche}
		<p class="hinweis">
			Gilt die ganze Woche ({data.abgabe.woche}). Ein anderes Datum oder eine Uhrzeit macht daraus
			einen einzelnen Tag.
		</p>
	{/if}

	<div class="karte">
		<!-- Vorausgefüllt mit der gespeicherten Abgabe; nach einem Fehler mit dem, was der User eingegeben hat -->
		<AbgabeFormular
			werte={form?.werte ?? data.abgabe}
			fehler={form?.fehler ?? {}}
			modulOptionen={data.modulOptionen}
			abbrechenHref={data.abbrechenHref}
			action={data.rueckweg ? `?/speichern&${data.rueckweg}` : '?/speichern'}
		/>
	</div>

	<!-- Löschen getrennt und rot abgesetzt unter dem Formular (wie bei den Modulen, Mockup-Regel 9) -->
	<section class="gefahr">
		<h2>Termin löschen</h2>
		<p>Der Termin wird endgültig entfernt.</p>
		<Rueckfrage
			triggerText="Termin löschen"
			titel="Termin «{data.abgabe.titel}» endgültig löschen?"
			text="Das kann nicht rückgängig gemacht werden."
			aktion={data.rueckweg ? `?/loeschen&${data.rueckweg}` : '?/loeschen'}
		/>
	</section>
</div>

<style>
	.hinweis {
		margin-top: var(--abstand-4);
		color: var(--farbe-text-gedaempft);
		overflow-wrap: anywhere;
	}

	.karte {
		margin-top: var(--abstand-6);
		padding: var(--abstand-6);
		border: 1px solid transparent;
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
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
