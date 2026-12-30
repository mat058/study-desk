<!--
	Karte für Fehlerseiten: 404 (Seite gibt es nicht oder gehört nicht zum Konto, US-03)
	und alle anderen Fehler. Die Seiten +error.svelte (ganz aussen und in (app)) benutzen sie beide.
-->
<script>
	import { page } from '$app/state';

	let nichtGefunden = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{nichtGefunden ? 'Seite nicht gefunden' : 'Fehler'} · StudyDesk</title>
</svelte:head>

<div class="karte">
	<p class="status">Fehler {page.status}</p>
	{#if nichtGefunden}
		<h1>Seite nicht gefunden</h1>
		<p>Diese Seite gibt es nicht oder sie gehört nicht zu deinem Konto.</p>
	{:else}
		<h1>Etwas ist schiefgelaufen</h1>
		<!-- Feste Meldung: page.error.message ist in Produktion nur «Internal Error» (englisch, ohne Nutzen) -->
		<p>Bitte lade die Seite neu oder versuche es später noch einmal.</p>
	{/if}
	<a class="button" href="/">Zum Dashboard</a>
</div>

<style>
	.karte {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-3);
		max-width: 420px;
		padding: var(--abstand-8);
		border: 1px solid transparent;
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
	}

	.status {
		color: var(--farbe-text-gedaempft);
		font-size: 12px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}

	/* Primär-Button wie im Mockup (Akzentgrün) */
	.button {
		align-self: flex-start;
		margin-top: var(--abstand-2);
		padding: var(--knopf-polster) var(--abstand-4);
		border-radius: var(--radius-knopf);
		background: var(--farbe-akzent);
		color: var(--farbe-text-auf-akzent);
		font-weight: 500;
		text-decoration: none;
	}

	.button:hover {
		background: var(--farbe-akzent-dunkel);
	}
</style>
