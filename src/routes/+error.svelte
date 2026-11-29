<!--
	Fehlerseite ganz aussen, ohne Sidebar: für Fehler in (auth) und Adressen, die zu keiner Route passen
	(Letztere fängt für angemeldete User (app)/[...rest] ab, damit die Sidebar bleibt).
-->
<script>
	import FehlerKarte from '#lib/components/FehlerKarte.svelte';
</script>

<main class="fehler">
	<FehlerKarte />
</main>

<style>
	.fehler {
		display: grid;
		place-items: center;
		min-height: 100dvh;
		padding: var(--abstand-4);
	}
</style>
