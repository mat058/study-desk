<!--
	Layout für Login und Registrieren (Gruppe «(auth)», D26): ohne Sidebar,
	Karte zentriert vor dem Herbstwald-Foto (Mockup M01, M02; Quelle: docs/sources.md).
-->
<script>
	import hintergrund from '#lib/assets/login-hintergrund.jpg';

	let { children } = $props();
</script>

<main class="auth" style:background-image="url({hintergrund})">
	{@render children()}
</main>

<style>
	.auth {
		display: grid;
		place-items: center;
		min-height: 100dvh;
		padding: var(--abstand-4);
		/* Dunkelgrün als Ersatz, bis das Foto geladen ist */
		background-color: var(--farbe-sidebar);
		background-position: center;
		background-size: cover;
	}
</style>
