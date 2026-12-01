<!-- Neue Abgabe erfassen (Mockup M06, US-09). Ohne Modul gibt es keine Abgabe: dann ein Hinweis. -->
<script>
	import AbgabeFormular from '#lib/components/AbgabeFormular.svelte';
	import LeerZustand from '#lib/components/LeerZustand.svelte';

	// form: Antwort der Action nach einem Fehler ({ fehler, werte })
	let { data, form } = $props();
</script>

<svelte:head>
	<title>Neue Abgabe · StudyDesk</title>
</svelte:head>

<h1>Neue Abgabe</h1>

{#if data.hatModule}
	<div class="karte">
		<AbgabeFormular
			werte={form?.werte ?? data.werte}
			fehler={form?.fehler ?? {}}
			modulOptionen={data.modulOptionen}
			abbrechenHref={data.zurueck || '/abgaben'}
			zurueck={data.zurueck}
		/>
	</div>
{:else}
	<div class="hinweis">
		<LeerZustand
			titel="Zuerst ein Modul anlegen"
			text="Jede Abgabe gehört zu einem Modul. Lege zuerst ein Modul an, dann kannst du Abgaben erfassen."
		>
			{#snippet aktion()}
				<a class="button" href="/module/neu">+ Modul anlegen</a>
			{/snippet}
		</LeerZustand>
	</div>
{/if}

<style>
	.karte {
		max-width: 680px;
		margin-top: var(--abstand-6);
		padding: var(--abstand-6);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-gross);
		background: var(--farbe-karte);
	}

	.hinweis {
		max-width: 680px;
		margin-top: var(--abstand-6);
	}

	.button {
		padding: var(--abstand-2) var(--abstand-4);
		border-radius: var(--radius-klein);
		background: var(--farbe-akzent);
		color: var(--farbe-text-auf-akzent);
		font-weight: 500;
		text-decoration: none;
	}
</style>
