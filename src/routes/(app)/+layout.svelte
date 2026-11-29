<!--
	Layout für alle Seiten mit Sidebar (Gruppe «(app)», D26).
	Die Klammern im Ordnernamen erscheinen nicht in der Adresse: (app)/module → /module.
-->
<script>
	import Sidebar from '#lib/components/Sidebar.svelte';

	let { children } = $props();
</script>

<!-- Tastatur: mit Tab zuerst direkt zum Inhalt springen können, ohne durch die Sidebar zu gehen -->
<a class="skip-link" href="#inhalt">Zum Inhalt springen</a>

<div class="app">
	<Sidebar />
	<main id="inhalt" tabindex="-1">
		{@render children()}
	</main>
</div>

<style>
	.app {
		display: grid;
		grid-template-columns: var(--sidebar-breite) 1fr;
		min-height: 100vh;
	}

	/* Sidebar bleibt beim Scrollen stehen */
	.app > :global(.sidebar) {
		position: sticky;
		top: 0;
		height: 100vh;
	}

	main {
		padding: var(--abstand-8);
		min-width: 0; /* breite Tabellen dürfen das Grid nicht sprengen */
	}

	/* Schmale Bildschirme: Sidebar wird zur Kopfzeile über dem Inhalt (Menü-Button in Sidebar.svelte) */
	@media (max-width: 767px) {
		.app {
			grid-template-columns: 1fr;
			grid-template-rows: auto 1fr;
		}

		.app > :global(.sidebar) {
			z-index: 5;
			height: auto;
		}

		main {
			padding: var(--abstand-4);
		}
	}

	main:focus {
		outline: none; /* Fokus nach dem Skip-Link ohne Rahmen um die ganze Seite */
	}

	/* Unsichtbar, bis er mit Tab den Fokus bekommt */
	.skip-link {
		position: absolute;
		top: var(--abstand-2);
		left: var(--abstand-2);
		z-index: 10;
		padding: var(--abstand-2) var(--abstand-3);
		border-radius: var(--radius-klein);
		background: var(--farbe-karte);
		transform: translateY(-200%);
	}

	.skip-link:focus {
		transform: none;
	}
</style>
