<!--
	Layout für alle Seiten mit Sidebar (Gruppe «(app)», D26).
	Die Klammern im Ordnernamen erscheinen nicht in der Adresse: (app)/module → /module.
-->
<script>
	import Sidebar from '#lib/components/Sidebar.svelte';

	let { data, children } = $props();
</script>

<!-- Tastatur: mit Tab zuerst direkt zum Inhalt springen können, ohne durch die Sidebar zu gehen -->
<a class="skip-link" href="#inhalt">Zum Inhalt springen</a>

<div class="app">
	<!-- Die Spalte gehört dem Layout (Position, Höhe), das Aussehen der Sidebar ihrer Komponente -->
	<div class="sidebar-spalte">
		<Sidebar name={data.user.name} />
	</div>
	<main id="inhalt" tabindex="-1">
		{@render children()}
	</main>
</div>

<style>
	/* Platz für die Scrollleiste immer frei halten, sonst springt der Inhalt von Seite zu Seite (H12).
	   Nur in der App: Beim Login läge sonst ein Streifen neben dem Foto. */
	:global(html) {
		scrollbar-gutter: stable;
	}

	/* dvh statt vh: rechnet auf dem Handy mit der ein- und ausfahrenden Adressleiste */
	.app {
		display: grid;
		grid-template-columns: var(--sidebar-breite) 1fr;
		min-height: 100dvh;
	}

	/* Sidebar bleibt beim Scrollen stehen */
	.sidebar-spalte {
		position: sticky;
		top: 0;
		height: 100dvh;
		/* Die Sidebar schwebt mit Abstand zum Rand */
		padding: var(--abstand-4) 0 var(--abstand-4) var(--abstand-4);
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

		.sidebar-spalte {
			z-index: 5;
			height: auto;
			padding: 0;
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
		border-radius: var(--radius-feld);
		background: var(--farbe-karte);
		transform: translateY(-200%);
	}

	.skip-link:focus {
		transform: none;
	}
</style>
