<!--
	Layout für Login und Registrieren (Gruppe «(auth)», D26): ohne Sidebar,
	Karte zentriert vor einem Waldfoto (Mockup M01, M02; Foto: Martin Porter, Unsplash, siehe docs/sources.md).
-->
<script>
	import hintergrund from '#lib/assets/login-hintergrund.webp';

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
