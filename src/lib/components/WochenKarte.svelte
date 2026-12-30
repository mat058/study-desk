<!--
	«Diese Woche pro Modul» (Mockup M11, US-35): ein Balken pro Modul des laufenden Semesters in
	dessen Farbe. Die Balken sind nur Ansicht (aria-hidden), die Zeit steht als Text daneben.
	ziel: { stunden, prozent } oder null; ohne Ziel gibt es weder Balken noch Prozentzahl.
-->
<script>
	import Badge from '#lib/components/Badge.svelte';
	import { sichereFarbe } from '#lib/module.js';

	let { zeilen, ziel, semester } = $props();
</script>

<section class="karte">
	<h2>Diese Woche pro Modul</h2>
	{#if zeilen.length > 0}
		<ul>
			{#each zeilen as zeile (zeile._id)}
				<li>
					<span class="kuerzel">
						<span aria-hidden="true">
							<Badge variante="modul" farbe={zeile.farbe}>{zeile.kuerzel}</Badge>
						</span>
						<span class="nur-screenreader">{zeile.kuerzel} – {zeile.name}</span>
					</span>
					<span class="balken" aria-hidden="true">
						<span
							class="fuellung"
							style:width="{Math.round(zeile.anteil * 100)}%"
							style:background={sichereFarbe(zeile.farbe)}
						></span>
					</span>
					<span class="dauer">{zeile.dauer}</span>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="leer">
			Keine Module im {semester} – <a class="im-text" href="/module/neu">Modul anlegen</a>
		</p>
	{/if}

	{#if ziel}
		<div class="ziel">
			<span>Wochenziel</span>
			<span class="balken" aria-hidden="true">
				<span class="fuellung" style:width="{Math.min(100, ziel.prozent)}%"></span>
			</span>
			<strong>{ziel.prozent} % von {ziel.stunden.toLocaleString('de-CH')} h</strong>
		</div>
	{/if}
</section>

<style>
	.karte {
		padding: var(--abstand-4);
		border: 1px solid transparent;
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
	}

	h2 {
		margin-bottom: var(--abstand-3);
		font-size: 16px;
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li,
	.ziel {
		display: flex;
		align-items: center;
		gap: var(--abstand-3);
		padding: var(--abstand-1) 0;
	}

	/* Feste Breite, damit alle Balken an derselben Stelle beginnen */
	.kuerzel {
		flex: 0 0 72px;
		overflow: hidden;
	}

	.balken {
		flex: 1;
		height: 12px;
		border-radius: 999px;
		background: var(--farbe-neutral-bg);
		overflow: hidden;
	}

	.fuellung {
		display: block;
		height: 100%;
		background: var(--farbe-akzent);
	}

	.dauer {
		flex: 0 0 84px;
		text-align: right;
		white-space: nowrap;
	}

	.ziel {
		margin-top: var(--abstand-2);
	}

	.ziel .balken {
		height: 8px;
	}

	.leer {
		color: var(--farbe-text-gedaempft);
	}
</style>
