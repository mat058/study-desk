<!--
	Fehlerseite ganz aussen, ohne Sidebar. Sie greift nur noch für Fehler in (auth) und im Root-Layout:
	Jede unbekannte Adresse passt zu (app)/[...rest] und bekommt dort die 404-Seite mit Sidebar.
	Nicht angemeldete Aufrufe unbekannter Adressen landen per Hook auf /login (303), nicht auf einer 404.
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
