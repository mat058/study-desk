<!--
	Leistungsnachweise, denen kein Termin sicher zugeordnet ist, am Ende des Blocks «Termine» (10r, D63): So
	verschwindet keiner, etwa eine Modulendprüfung ohne Datum. «+ Termin» füllt den Namen als Titel
	vor, danach ist der Nachweis zugeordnet.
-->
<script>
	import { nachweisText } from '#lib/module.js';

	// href: Adresse «Neuer Termin» dieses Moduls
	let { nachweise, href } = $props();
</script>

<h3>Weitere Leistungsnachweise</h3>
<ul>
	{#each nachweise as nachweis, i (i)}
		<li>
			<div>
				<span class="name">{nachweis.name}</span>
				<span class="angaben">{nachweisText(nachweis)}</span>
			</div>
			<a href="{href}&titel={encodeURIComponent(nachweis.name)}">
				+ Termin<span class="nur-screenreader"> für {nachweis.name}</span>
			</a>
		</li>
	{/each}
</ul>

<style>
	h3 {
		margin: var(--abstand-4) 0 var(--abstand-2);
		color: var(--farbe-text-gedaempft);
		font-size: 13px;
		font-weight: 500;
	}

	ul {
		margin: 0;
		padding: 0 var(--abstand-4);
		border: 1px solid transparent;
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
		list-style: none;
	}

	li {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--abstand-4);
		padding: var(--abstand-2) 0;
		overflow-wrap: anywhere;
	}

	li + li {
		border-top: 1px solid var(--farbe-rand);
	}

	.name {
		display: block;
	}

	.angaben {
		color: var(--farbe-text-gedaempft);
		font-size: 13px;
	}

	a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: var(--farbe-link);
		font-weight: 500;
		white-space: nowrap;
	}
</style>
