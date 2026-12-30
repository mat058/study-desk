<!--
	Kennzahl-Karte auf dem Dashboard (Mockup M03): Titel, grosse Zahl, Untertitel, optional ein Balken.
	warnung: Zahl und Untertitel rot. Bei «Überfällig» sagt es auch der Titel; bei «Diese Woche» (ab 3
	Terminen) weist nur die Farbe darauf hin, die Zahl selbst steht im Text (bewusst, D60).
	zusatz: neutrale Zusatzzeile unter der Zahl (z. B. Zeitraum), bleibt auch bei warnung grau.
	anteil: 0–1 für den Fortschrittsbalken (nur Ansicht, die Zahl steht im Text).
	von: kleiner Zusatz hinter der Zahl, z. B. «/ 180». href: macht die ganze Karte zum Link.
	balken: 'akzent' oder 'bernstein' (Minuscredits); der Text darunter sagt dasselbe wie die Farbe.
	ton: Hintergrundfarbe des Blocks ('rot', 'blau', 'gruen', 'gelb', 'violett'); '' = weiss.
-->
<script>
	import Icon from '#lib/components/Icon.svelte';

	let {
		titel,
		wert,
		untertitel = '',
		zusatz = '',
		warnung = false,
		anteil = null,
		von = '',
		href = '',
		balken = 'akzent',
		ton = ''
	} = $props();
</script>

<section class="kpi {ton}" class:warnung class:klickbar={href}>
	{#if href}
		<span class="pfeil"><Icon name="chevron-right" groesse={16} /></span>
	{/if}
	<h2>
		{#if href}<a {href}>{titel}</a>{:else}{titel}{/if}
	</h2>
	<p class="wert">
		{wert}{#if von}<span class="von">&nbsp;{von}</span>{/if}
	</p>
	{#if anteil !== null}
		<div class="balken {balken}" aria-hidden="true">
			<div class="fuellung" style:width="{Math.round(anteil * 100)}%"></div>
		</div>
	{/if}
	{#if zusatz}
		<p class="zusatz">{zusatz}</p>
	{/if}
	{#if untertitel}
		<p class="untertitel">{untertitel}</p>
	{/if}
</section>

<style>
	.kpi {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-1);
		padding: var(--abstand-4);
		border: 1px solid transparent;
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
	}

	.klickbar {
		position: relative;
	}

	.klickbar h2 {
		padding-right: var(--abstand-4);
	}

	.pfeil {
		position: absolute;
		top: var(--abstand-4);
		right: var(--abstand-3);
		color: var(--farbe-text-gedaempft);
	}

	.rot {
		background: var(--farbe-block-rot);
	}

	.blau {
		background: var(--farbe-block-blau);
	}

	.gruen {
		background: var(--farbe-block-gruen);
	}

	.gelb {
		background: var(--farbe-block-gelb);
	}

	.violett {
		background: var(--farbe-block-violett);
	}

	.klickbar:hover {
		border-color: var(--farbe-akzent);
	}

	h2 a {
		color: inherit;
		text-decoration: none;
	}

	/* Macht die ganze Karte zur Klickfläche (wie in ModulKarte) */
	h2 a::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	.von {
		color: var(--farbe-text-gedaempft);
		font-size: 14px;
		font-weight: 400;
	}

	h2 {
		color: var(--farbe-text-gedaempft);
		font-size: 13px;
		font-weight: 500;
	}

	.wert {
		margin: 0;
		font-size: 26px;
		font-weight: 700;
		line-height: 1.2;
	}

	/* Handy: zwei Karten nebeneinander, die Zahl etwas kleiner, damit «4 Abgaben» auf eine Zeile passt */
	@media (max-width: 767px) {
		.kpi {
			padding: var(--abstand-3);
		}

		.wert {
			font-size: 20px;
		}
	}

	.untertitel {
		margin: 0;
		/* Enthält Titel von Terminen */
		overflow-wrap: anywhere;
		color: var(--farbe-text-gedaempft);
		font-size: 12px;
	}

	.zusatz {
		margin: 0;
		color: var(--farbe-text-gedaempft);
		font-size: 12px;
	}

	.warnung .wert,
	.warnung .untertitel {
		color: var(--farbe-fehler);
	}

	.balken {
		height: 6px;
		margin: var(--abstand-1) 0;
		border-radius: 999px;
		background: var(--farbe-neutral-bg);
		overflow: hidden;
	}

	.fuellung {
		height: 100%;
		background: var(--farbe-akzent);
	}

	.balken.bernstein .fuellung {
		background: var(--farbe-warnung);
	}

	/* Steht zuletzt, damit die Warnung die Balkenfarbe überstimmt */
	.kpi.warnung .balken .fuellung {
		background: var(--farbe-fehler);
	}
</style>
