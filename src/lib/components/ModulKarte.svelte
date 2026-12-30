<!--
	Karte für ein Modul (Mockup M07, D66): in der Modulfarbe, oben Kürzel und ECTS, dann Name und Dozierende.
	Darunter die Zeile «2 offen · nächste 22.11.» / «1 überfällig» / «alles erledigt» und der Fortschrittsbalken
	(erledigt / alle Abgaben des Moduls). Die Zeile rechnet dashboard.js (modulZeile), die Seite gibt sie mit.
	Die ganze Karte ist klickbar: Der Link im Namen wird mit ::after über die Karte gelegt.
-->
<script>
	import { sichereFarbe } from '#lib/module.js';

	// zeile: Ergebnis von modulZeile() aus dashboard.js (die Seite rechnet sie); ohne Angabe «noch keine Abgaben»
	// ebene: Überschriften-Ebene des Namens (2 auf /module, 3 auf dem Dashboard unter «Module»)
	let {
		modul,
		zeile = { text: 'noch keine Termine', art: 'leer', anteil: 0 },
		ebene = 2
	} = $props();

	let farbe = $derived(sichereFarbe(modul.farbe));
</script>

<article class="karte" style:--modul-farbe={farbe}>
	<svelte:element this={`h${ebene}`} class="name"
		><a href="/module/{modul._id}">{modul.name}</a></svelte:element
	>
	<!-- Steht im Code nach dem Namen (Screenreader), angezeigt wird es darüber (order) -->
	<p class="meta">
		<span class="kuerzel">{modul.kuerzel}</span>
		<span>{modul.ects} ECTS</span>
	</p>
	{#if modul.dozierende}
		<p class="dozierende">{modul.dozierende}</p>
	{/if}
	<p class="status {zeile.art}">{zeile.text}</p>
	{#if zeile.art !== 'leer'}
		<!-- Balken nur zur Ansicht; die Zahl steht schon im Text darüber -->
		<div class="balken" aria-hidden="true">
			<div class="fuellung" style:width="{Math.round(zeile.anteil * 100)}%"></div>
		</div>
	{/if}
</article>

<style>
	.karte {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--abstand-1);
		padding: var(--abstand-4) 20px;
		border: 1px solid transparent;
		border-radius: var(--radius-karte);
		/* 22 %: gedämpfter Text bleibt auf allen sieben Farben über 5.4:1, Rot über 4.8:1 */
		background: color-mix(in srgb, var(--modul-farbe) 22%, white);
		box-shadow: var(--schatten-karte);
	}

	.karte:hover {
		border-color: var(--modul-farbe);
	}

	/* Ein sehr langes Wort im Modulnamen darf die Seite nicht verbreitern */
	.name {
		margin: 0;
		font-size: 16px;
		overflow-wrap: anywhere;
	}

	.name a {
		color: inherit;
		text-decoration: none;
	}

	/* Macht die ganze Karte zur Klickfläche */
	.name a::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	.meta,
	.dozierende {
		margin: 0;
		color: var(--farbe-text-gedaempft);
	}

	.meta {
		display: flex;
		order: -1;
		justify-content: space-between;
		align-items: center;
		gap: var(--abstand-2);
	}

	.kuerzel {
		padding: 1px var(--abstand-2);
		border-radius: var(--radius-knopf);
		background: var(--farbe-karte);
		color: var(--farbe-text);
		font-size: 12px;
		font-weight: 600;
		overflow-wrap: anywhere;
	}

	.dozierende {
		font-size: 12px;
	}

	.status {
		margin: var(--abstand-2) 0 0;
		color: var(--farbe-text-gedaempft);
	}

	.status.offen {
		color: var(--farbe-text);
	}

	/* Überfällig: rot und fett, der Text sagt es zusätzlich («1 überfällig») */
	.status.warnung {
		color: var(--farbe-fehler);
		font-weight: 600;
	}

	.status.erledigt {
		color: var(--farbe-erfolg);
	}

	.balken {
		height: 6px;
		margin-top: var(--abstand-1);
		border-radius: 999px;
		background: var(--farbe-karte);
		overflow: hidden;
	}

	.fuellung {
		height: 100%;
		background: var(--modul-farbe);
	}
</style>
