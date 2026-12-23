<!--
	Wann ein Termin ist, gemeinsam für Liste, Kanban und Modul-Space (D49):
	genaues Datum (mit Uhrzeit, ausser 23:59), nur der Monat oder «Termin offen».
	abgabe: Zeile aus bereiteZeileAuf.
-->
<script>
	import Badge from '#lib/components/Badge.svelte';
	import { terminArt } from '#lib/datum.js';

	let { abgabe } = $props();

	let art = $derived(terminArt(abgabe.datum));
</script>

{#if art === 'offen'}
	<Badge variante="ohne-termin">Termin offen</Badge>
{:else}
	<span class="datum" class:rot={abgabe.zustand === 'ueberfaellig'}>
		{abgabe.datumKurz}{#if abgabe.zeit !== '' && abgabe.zeit !== '23:59'}&nbsp;{abgabe.zeit}{/if}
	</span>
	{#if art === 'datum' && abgabe.zeit === ''}
		<span class="zusatz">Uhrzeit offen</span>
	{/if}
	{#if abgabe.zustand === 'ueberfaellig'}
		<Badge variante="ueberfaellig">Überfällig</Badge>
	{:else if abgabe.zustand === 'vorbei'}
		<Badge variante="vorbei">Vorbei</Badge>
	{:else if abgabe.zustand === 'heute'}
		<Badge variante="heute">Heute</Badge>
	{/if}
{/if}

<style>
	/* Datum bleibt auf einer Zeile, Zusatz und Badge dürfen darunter rutschen */
	.datum {
		margin-right: var(--abstand-1);
		white-space: nowrap;
	}

	/* Überfällig: rot und fett, dazu das Badge (nicht nur über die Farbe, Mockup-Befund 5) */
	.rot {
		color: var(--farbe-fehler);
		font-weight: 600;
	}

	.zusatz {
		margin-right: var(--abstand-1);
		color: var(--farbe-text-gedaempft);
		font-size: 12px;
		white-space: nowrap;
	}
</style>
