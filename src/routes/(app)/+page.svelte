<!--
	Dashboard. Kennzahlen, nächste Abgaben und Module folgen in AP 7 (Mockup M03).
	Bis dahin die Begrüssung mit einem Leer-Zustand wie in Mockup M19.
-->
<script>
	import { vorname } from '#lib/name.js';

	// data.user kommt aus (app)/+layout.server.js
	let { data } = $props();
</script>

<svelte:head>
	<title>Dashboard · StudyDesk</title>
</svelte:head>

<h1>Hallo {vorname(data.user.name)}</h1>
<p class="leer">Noch keine Abgaben – sie erscheinen hier, sobald du welche erfasst.</p>

<style>
	.leer {
		margin-top: var(--abstand-4);
		color: var(--farbe-text-gedaempft);
	}
</style>
