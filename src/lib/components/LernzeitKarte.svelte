<!--
	«Lernzeit diese Woche» auf dem Dashboard (10s, US-35): Total, Wochenziel falls gesetzt und der Weg
	zur Seite «Lernzeit». Über die ganze Breite, damit neben den vier Kennzahlen keine Lücke entsteht.
	ziel: { stunden, prozent } oder null; ohne Ziel gibt es weder Balken noch Prozentzahl.
-->
<script>
	let { total, ziel } = $props();
</script>

<section class="lernzeit">
	<h2>Lernzeit diese Woche</h2>
	<p class="total">{total}</p>
	{#if ziel}
		<div class="ziel">
			<!-- Balken nur zur Ansicht, Ziel und Prozent stehen als Text daneben -->
			<span class="balken" aria-hidden="true">
				<span class="fuellung" style:width="{Math.min(100, ziel.prozent)}%"></span>
			</span>
			<span>{ziel.prozent} % von {ziel.stunden.toLocaleString('de-CH')} h</span>
		</div>
	{/if}
	<a href="/lernzeit">Zur Lernzeit</a>
</section>

<style>
	.lernzeit {
		display: flex;
		align-items: center;
		gap: var(--abstand-4);
		margin-bottom: var(--abstand-6);
		padding: var(--abstand-4) var(--abstand-6);
		border: 1px solid transparent;
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
	}

	h2 {
		font-size: 16px;
	}

	.total {
		margin: 0;
		font-size: 24px;
		font-weight: 600;
		white-space: nowrap;
	}

	.ziel {
		display: flex;
		flex: 1;
		align-items: center;
		gap: var(--abstand-3);
		color: var(--farbe-text-gedaempft);
		white-space: nowrap;
	}

	.balken {
		flex: 1;
		height: 8px;
		border-radius: 999px;
		background: var(--farbe-neutral-bg);
		overflow: hidden;
	}

	.fuellung {
		display: block;
		height: 100%;
		background: var(--farbe-akzent);
	}

	a {
		margin-left: auto;
		color: var(--farbe-link);
		font-weight: 500;
		white-space: nowrap;
	}

	/* Wenig Platz: Titel und Link oben, darunter das Total und der Balken über die ganze Breite */
	@media (max-width: 1100px) {
		.lernzeit {
			flex-wrap: wrap;
			gap: var(--abstand-2);
		}

		h2 {
			order: -2;
		}

		a {
			order: -1;
		}

		.total,
		.ziel {
			flex: 0 0 100%;
		}
	}

	@media (max-width: 767px) {
		.lernzeit {
			padding: var(--abstand-4);
		}
	}
</style>
