<!-- Neue Abgabe erfassen (Mockup M06, US-09). Ohne Modul gibt es keine Abgabe: dann ein Hinweis. -->
<script>
	import AbgabeFormular from '#lib/components/AbgabeFormular.svelte';
	import LeerZustand from '#lib/components/LeerZustand.svelte';

	// form: Antwort der Action nach einem Fehler ({ fehler, werte })
	let { data, form } = $props();
</script>

<svelte:head>
	<title>Neuer Termin · StudyDesk</title>
</svelte:head>

<div class="formularseite">
	<h1>Neuer Termin</h1>

	{#if data.hatModule}
		<div class="karte">
			<AbgabeFormular
				werte={form?.werte ?? data.werte}
				fehler={form?.fehler ?? {}}
				modulOptionen={data.modulOptionen}
				abbrechenHref={data.zurueck || '/abgaben'}
			/>
		</div>
	{:else}
		<div class="hinweis">
			<LeerZustand
				titel="Zuerst ein Modul anlegen"
				text="Jeder Termin gehört zu einem Modul. Lege zuerst ein Modul an, dann kannst du Termine erfassen."
			>
				{#snippet aktion()}
					<a class="button" href="/module/neu">+ Modul anlegen</a>
				{/snippet}
			</LeerZustand>
		</div>
	{/if}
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

	.hinweis {
		margin-top: var(--abstand-6);
	}

	.button {
		padding: var(--knopf-polster) var(--abstand-4);
		border-radius: var(--radius-knopf);
		background: var(--farbe-akzent);
		color: var(--farbe-text-auf-akzent);
		font-weight: 500;
		text-decoration: none;
	}
</style>
