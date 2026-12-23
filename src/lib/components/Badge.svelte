<!--
	Kleines Etikett (Mockup M04): Modul-Kürzel, Priorität, «Überfällig».
	variante: 'modul' | 'hoch' | 'mittel' | 'tief' | 'ueberfaellig' | 'heute' | 'ohne-termin' | 'vorbei'
	style:--badge-farbe setzt eine CSS-Variable nur für dieses Element; {@render children()} zeigt den Text,
	der zwischen <Badge> und </Badge> steht.
	farbe: nur bei 'modul' – Rand und heller Hintergrund in der Modulfarbe. Der Text bleibt dunkel,
	damit er auf jeder der sieben Farben gut lesbar ist (Kontrast), die Farbe ist nur Zusatz.
-->
<script>
	import { sichereFarbe } from '#lib/module.js';

	let { variante, farbe = undefined, children } = $props();

	let modulFarbe = $derived(variante === 'modul' ? sichereFarbe(farbe) : undefined);
</script>

<span class="badge {variante}" style:--badge-farbe={modulFarbe}>{@render children()}</span>

<style>
	.badge {
		display: inline-block;
		padding: 1px var(--abstand-2);
		border: 1px solid transparent;
		border-radius: var(--radius-klein);
		font-size: 12px;
		font-weight: 600;
		line-height: 1.5;
		white-space: nowrap;
	}

	.modul {
		border-color: var(--badge-farbe);
		background: color-mix(in srgb, var(--badge-farbe) 15%, white);
		color: var(--farbe-text);
	}

	.hoch,
	.ueberfaellig {
		background: var(--farbe-fehler-bg);
		color: var(--farbe-fehler);
	}

	.mittel {
		background: var(--farbe-warnung-bg);
		color: var(--farbe-warnung);
	}

	/* «Heute»: eigene Farbe (Akzent), damit es nicht wie Priorität «Mittel» aussieht */
	.heute {
		border-color: var(--farbe-akzent);
		background: color-mix(in srgb, var(--farbe-akzent) 12%, white);
		color: var(--farbe-akzent-dunkel);
	}

	.tief,
	.vorbei {
		background: var(--farbe-neutral-bg);
		color: var(--farbe-text);
	}

	/* «Termin offen»: neutral, gestrichelt, weil noch etwas fehlt */
	.ohne-termin {
		border-color: var(--farbe-rand);
		border-style: dashed;
		background: var(--farbe-neutral-bg);
		color: var(--farbe-text);
	}

	/* «Überfällig» zusätzlich zum roten Datum (Mockup-Befund 5): mit Rand, damit es auffällt */
	.ueberfaellig {
		border-color: var(--farbe-fehler);
	}
</style>
