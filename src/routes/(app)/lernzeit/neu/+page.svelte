<!-- Lernsession nachtragen (US-34). Ohne Modul im laufenden Semester gibt es nur einen Hinweis. -->
<script>
	import SessionFormular from '#lib/components/SessionFormular.svelte';
	import LeerZustand from '#lib/components/LeerZustand.svelte';

	let { data, form } = $props();
</script>

<svelte:head>
	<title>Session nachtragen · StudyDesk</title>
</svelte:head>

<div class="formularseite">
	<h1>Session nachtragen</h1>

	{#if data.modulOptionen.length > 0}
		<div class="karte">
			<SessionFormular
				werte={form?.werte ?? data.werte}
				fehler={form?.fehler ?? {}}
				modulOptionen={data.modulOptionen}
				heute={data.heute}
			/>
		</div>
	{:else}
		<div class="leer">
			<LeerZustand
				titel="Zuerst ein Modul anlegen"
				text="Lernzeit gehört zu einem Modul des laufenden Semesters."
			>
				{#snippet aktion()}
					<a href="/module/neu">+ Modul anlegen</a>
				{/snippet}
			</LeerZustand>
		</div>
	{/if}
</div>

<style>
	.karte,
	.leer {
		margin-top: var(--abstand-6);
	}

	.karte {
		padding: var(--abstand-6);
		border: 1px solid transparent;
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
	}
</style>
