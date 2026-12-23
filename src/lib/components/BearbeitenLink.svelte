<!--
	Zahnrad als Link zum Bearbeiten eines Termins (D52), in Liste, Modul-Space und Kanban.
	abgabe: Zeile aus bereiteZeileAuf. href: Ziel des Links (im Modul-Space mit «?von=modul»).
-->
<script>
	import Icon from '#lib/components/Icon.svelte';

	let { abgabe, href } = $props();

	// Das Icon allein sagt nicht, was bearbeitet wird: Typ und Titel stehen im Namen des Links
	let name = $derived(`${abgabe.typLabel} «${abgabe.titel}» bearbeiten`);
</script>

<a {href} aria-label={name} title={name} draggable="false">
	<Icon name="einstellungen" groesse={20} />
</a>

<style>
	/* 44 × 44 px Trefffläche (WCAG Zielgrösse) */
	a {
		display: inline-grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: var(--radius-klein);
		color: var(--farbe-text-gedaempft);
	}

	a:hover {
		background: var(--farbe-flaeche);
		color: var(--farbe-akzent);
	}
</style>
