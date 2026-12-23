<!--
	Typ eines Termins mit Icon und Text (D49), damit man Abgabe, Prüfung, Präsentation und Übung
	in jeder Ansicht unterscheidet. typ: gespeicherter Wert, z. B. 'pruefung'.
-->
<script>
	import Icon from '#lib/components/Icon.svelte';
	import { TYPEN } from '#lib/konstanten.js';

	let { typ } = $props();

	// Unbekannter Typ (sollte nie vorkommen): nur der Wert, ohne Icon
	let eintrag = $derived(TYPEN.find((t) => t.wert === typ) ?? { label: typ, icon: '' });
</script>

<span class="typmarke">
	<Icon name={eintrag.icon} groesse={14} />
	{eintrag.label}
</span>

<style>
	.typmarke {
		display: inline-flex;
		align-items: center;
		gap: var(--abstand-1);
		white-space: nowrap;
	}
</style>
