<!--
	Bild «PDF wird Kalender» auf der Landingpage (Mockup M22), nur HTML und CSS.
	Für Screenreader ist es ein einziges Bild mit Beschreibung (role="img"), der Inhalt darin
	wird nicht vorgelesen. Bewusst ohne Modulnamen oder andere Beispieldaten.
-->
<script>
	// Zeilen im PDF: Breite in Prozent, mit farbe = gefundener Termin
	const zeilen = [
		{ breite: 92 },
		{ breite: 70 },
		{ breite: 84, farbe: 'blau' },
		{ breite: 88 },
		{ breite: 60 },
		{ breite: 66, farbe: 'gruen' },
		{ breite: 90 },
		{ breite: 76, farbe: 'violett' },
		{ breite: 86 },
		{ breite: 72 },
		{ breite: 80, farbe: 'orange' },
		{ breite: 56 }
	];

	const wochentage = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
	// Oktober beginnt an einem Donnerstag: drei leere Felder davor
	const leer = 3;
	const tage = Array.from({ length: 31 }, (_, i) => i + 1);
	// Dieselben Farben wie die Zeilen im PDF
	const markiert = { 7: 'blau', 15: 'gruen', 23: 'violett', 29: 'orange' };
</script>

<div
	class="bild"
	role="img"
	aria-label="Vier markierte Zeilen aus einem Semesterprogramm als PDF erscheinen als Termine in einem Monatskalender."
>
	<div class="pdf">
		<p class="kopf"><span class="marke">PDF</span> Semesterprogramm</p>
		{#each zeilen as { breite, farbe }, nummer (nummer)}
			<span class={['zeile', farbe]} style:width="{breite}%"></span>
		{/each}
	</div>

	<div class="kalender">
		<p class="monat">Oktober</p>
		<div class="raster">
			{#each wochentage as tag (tag)}
				<span class="wochentag">{tag}</span>
			{/each}
			{#each { length: leer }, nummer (nummer)}
				<span></span>
			{/each}
			{#each tage as tag (tag)}
				<span class={['tag', markiert[tag]]}>{tag}</span>
			{/each}
		</div>
	</div>
</div>

<style>
	/* Alle Masse in em: Die Schriftgrösse hängt an der Breite, so schrumpft das Bild als Ganzes */
	.bild {
		container-type: inline-size;
		width: 100%;
		max-width: 700px;
	}

	.pdf,
	.kalender {
		border-radius: var(--radius-gross);
		background: var(--farbe-karte);
		box-shadow: 0 12px 32px rgb(0 0 0 / 0.22);
		font-size: clamp(10px, 2.3cqi, 16px);
	}

	.pdf {
		display: flex;
		flex-direction: column;
		gap: 0.8em;
		width: 52%;
		padding: 1.6em 1.3em 2.4em;
		transform: rotate(-6deg);
	}

	.kopf {
		display: flex;
		align-items: center;
		gap: 0.6em;
		margin-bottom: 0.6em;
		font-size: 1.15em;
		font-weight: 600;
	}

	.marke {
		padding: 0.2em 0.6em;
		border-radius: var(--radius-klein);
		background: var(--farbe-sidebar);
		color: var(--farbe-sidebar-text);
		font-size: 0.7em;
	}

	.zeile {
		height: 0.6em;
		border-radius: 0.3em;
		background: var(--farbe-neutral-bg);
	}

	/* Gefundener Termin: kräftiger Strich in einem hellen Feld */
	.zeile.blau,
	.zeile.gruen,
	.zeile.violett,
	.zeile.orange {
		background: var(--strich);
		box-shadow: 0 0 0 0.45em var(--hell);
	}

	.blau {
		--strich: var(--farbe-bild-blau);
		--hell: var(--farbe-bild-blau-hell);
	}

	.gruen {
		--strich: var(--farbe-akzent);
		--hell: var(--farbe-erfolg-bg);
	}

	.violett {
		--strich: var(--farbe-bild-violett);
		--hell: var(--farbe-bild-violett-hell);
	}

	.orange {
		--strich: var(--farbe-bild-orange);
		--hell: var(--farbe-bild-orange-hell);
	}

	/* Der Kalender liegt rechts über dem PDF */
	.kalender {
		position: relative;
		width: 70%;
		/* Prozent beziehen sich auf die Breite, darum wandert der Kalender beim Verkleinern mit */
		margin: -43% 0 0 auto;
		padding: 2em;
	}

	.monat {
		margin-bottom: 1em;
		font-size: 1.15em;
		font-weight: 600;
	}

	.raster {
		display: grid;
		grid-template-columns: repeat(7, 1fr);
		gap: 0.7em 0;
		justify-items: center;
		align-items: center;
	}

	.wochentag {
		color: var(--farbe-text-gedaempft);
		font-size: 0.85em;
	}

	.tag {
		display: grid;
		place-items: center;
		width: 2.6em;
		height: 2.6em;
		border-radius: 50%;
	}

	.tag.blau,
	.tag.gruen,
	.tag.violett,
	.tag.orange {
		background: var(--strich);
		color: var(--farbe-text-auf-akzent);
		font-weight: 600;
	}

	/* Einmalige Animation: Eine Zeile im PDF nach der anderen leuchtet auf, kurz darauf der
	   passende Tag. Der fertige Zustand steht oben, die Animation startet nur davor «leer»
	   (fill-mode backwards). Ohne Animation sieht man darum sofort das fertige Bild. */
	@media (prefers-reduced-motion: no-preference) {
		.zeile.blau,
		.zeile.gruen,
		.zeile.violett,
		.zeile.orange {
			animation: zeile-leuchtet 0.4s ease-out var(--start) backwards;
		}

		.tag.blau,
		.tag.gruen,
		.tag.violett,
		.tag.orange {
			animation: tag-erscheint 0.4s ease-out calc(var(--start) + 0.3s) backwards;
		}

		.blau {
			--start: 0.6s;
		}

		.gruen {
			--start: 1.3s;
		}

		.violett {
			--start: 2s;
		}

		.orange {
			--start: 2.7s;
		}
	}

	@keyframes zeile-leuchtet {
		from {
			background: var(--farbe-neutral-bg);
			box-shadow: 0 0 0 0.45em transparent;
		}
	}

	@keyframes tag-erscheint {
		from {
			background: transparent;
			color: var(--farbe-text);
		}
	}
</style>
