<!--
	Kennzahl-Karte auf dem Dashboard (Mockup M03): Titel, grosse Zahl, Untertitel, optional ein Balken.
	warnung: Zahl und Untertitel rot (z. B. Überfällig > 0); der Text sagt es zusätzlich, nicht nur die Farbe.
	zusatz: neutrale Zusatzzeile unter der Zahl (z. B. Zeitraum), bleibt auch bei warnung grau.
	anteil: 0–1 für den Fortschrittsbalken (nur Ansicht, die Zahl steht im Text).
-->
<script>
	let { titel, wert, untertitel = '', zusatz = '', warnung = false, anteil = null } = $props();
</script>

<section class="kpi" class:warnung>
	<h2>{titel}</h2>
	<p class="wert">{wert}</p>
	{#if anteil !== null}
		<div class="balken" aria-hidden="true">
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
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-gross);
		background: var(--farbe-karte);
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
</style>
