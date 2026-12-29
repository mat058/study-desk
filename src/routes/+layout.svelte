<script>
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import Toast from '#lib/components/Toast.svelte';
	import { sperreDoppelt, entsperre } from '#lib/doppelklick.js';

	let { data, children } = $props();
</script>

<!-- Gilt für alle POST-Formulare der App (H1) -->
<svelte:window onsubmit={sperreDoppelt} onpageshow={() => entsperre(document)} />

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}

<!-- Nach dem Inhalt: Der Toast ist fest positioniert (sieht man unten rechts, auf dem Handy oben), im Tab-Ablauf soll aber
     der Skip-Link der erste Stopp bleiben.
     {#key}: Bei jeder neuen Meldung (neues Objekt aus dem load) entsteht ein frischer Toast, auch wenn
     der vorige schon geschlossen war. Ohne neue Meldung (normale Navigation) bleibt er, wie er ist.
     Screenreader: Der Toast steht beim Laden schon im HTML; Ansagen über role="status"/"alert"
     kommen sicher nur bei später eingefügten Meldungen (z. B. mit use:enhance), sonst wird er beim Lesen der Seite gefunden. -->
{#key data.flash}
	<Toast flash={data.flash} />
{/key}
