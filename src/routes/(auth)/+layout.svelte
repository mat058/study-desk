<!--
	Layout für Login und Registrieren (Gruppe «(auth)», D26): ohne Sidebar, Inhalt in der Mitte.
	Die Seiten folgen in AP 3.
-->
<script>
	let { children } = $props();
</script>

<main class="auth">
	{@render children()}
</main>

<style>
	.auth {
		display: grid;
		place-items: center;
		min-height: 100vh;
		padding: var(--abstand-4);
	}
</style>
