<!--
	Zeigt, dass das PDF gelesen wird (D51). Der Server meldet keinen Fortschritt, darum ist der Balken
	zeitgesteuert: Er läuft bis 90 % und bleibt dort stehen, bis die neue Seite kommt. Keine Prozentzahl,
	keine erfundenen Schritte.
-->
<script>
	let { datei } = $props();

	const LANGSAM_NACH_MS = 20_000;

	let langsam = $state(false);
	$effect(() => {
		const uhr = setTimeout(() => (langsam = true), LANGSAM_NACH_MS);
		return () => clearTimeout(uhr);
	});
</script>

<div class="laden">
	<p class="datei">{datei}</p>
	<!-- Ohne aria-valuenow: für Screenreader «läuft», ohne Stand -->
	<div class="spur" role="progressbar" aria-label="Termine werden gesucht">
		<div class="balken"></div>
	</div>
	<p class="text" aria-live="polite">
		{langsam ? 'Dauert etwas länger …' : 'Termine werden gesucht …'}
	</p>
</div>

<style>
	.laden {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--abstand-3);
		padding: var(--abstand-8) var(--abstand-4);
		text-align: center;
	}

	.datei {
		max-width: 100%;
		font-weight: 500;
		overflow-wrap: anywhere;
	}

	.spur {
		width: 100%;
		max-width: 360px;
		height: 6px;
		overflow: hidden;
		border-radius: 3px;
		background: var(--farbe-neutral-bg);
	}

	.balken {
		height: 100%;
		background: var(--farbe-akzent);
		transform-origin: left;
		/* Schnell am Anfang, dann immer langsamer; «forwards» hält den Endstand */
		animation: fuellen 30s cubic-bezier(0.1, 0.7, 0.3, 1) forwards;
	}

	@keyframes fuellen {
		from {
			transform: scaleX(0);
		}
		to {
			transform: scaleX(0.9);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.balken {
			animation: none;
			transform: scaleX(0.5);
		}
	}

	.text {
		color: var(--farbe-text-gedaempft);
	}
</style>
