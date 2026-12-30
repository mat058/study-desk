<!-- Lernsession bearbeiten und löschen (US-34) -->
<script>
	import SessionFormular from '#lib/components/SessionFormular.svelte';
	import Rueckfrage from '#lib/components/Rueckfrage.svelte';

	let { data, form } = $props();
</script>

<svelte:head>
	<title>Session bearbeiten · StudyDesk</title>
</svelte:head>

<div class="formularseite">
	<h1>Session bearbeiten</h1>

	<div class="karte">
		<SessionFormular
			werte={form?.werte ?? data.werte}
			fehler={form?.fehler ?? {}}
			modulOptionen={data.modulOptionen}
			heute={data.heute}
		/>
	</div>

	<section class="gefahr">
		<h2>Session löschen</h2>
		<p>Die Session wird endgültig entfernt.</p>
		<Rueckfrage
			triggerText="Session löschen"
			titel="Session endgültig löschen?"
			text="Das kann nicht rückgängig gemacht werden."
			aktion="?/loeschen"
		/>
	</section>
</div>

<style>
	.karte,
	.gefahr {
		margin-top: var(--abstand-6);
		padding: var(--abstand-6);
		border: 1px solid transparent;
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
	}

	.gefahr {
		border-color: var(--farbe-fehler);
	}

	.gefahr p {
		margin: var(--abstand-2) 0 var(--abstand-4);
		color: var(--farbe-text-gedaempft);
	}
</style>
