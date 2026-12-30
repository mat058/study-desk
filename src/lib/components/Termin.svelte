<!--
	Wann ein Termin ist, gemeinsam für Liste, Kanban und Modul-Space (D49):
	genaues Datum (mit Uhrzeit, ausser 23:59), nur der Monat oder «Ohne Datum».
	abgabe: Zeile aus bereiteZeileAuf.
-->
<script>
	import Badge from '#lib/components/Badge.svelte';
	import { terminArt, formatiereWoche } from '#lib/datum.js';

	let { abgabe } = $props();

	let art = $derived(terminArt(abgabe.datum));
</script>

{#if art === 'offen'}
	<Badge variante="ohne-termin">Ohne Datum</Badge>
{:else if abgabe.ganzeWoche}
	<span class="datum" class:rot={abgabe.rueckstand}
		>ganze Woche · {formatiereWoche(abgabe.datum)}</span
	>
	{#if abgabe.rueckstand}
		<Badge variante="ueberfaellig">Verpasst</Badge>
	{/if}
{:else}
	<span class="datum" class:rot={abgabe.rueckstand}>
		{abgabe.datumKurz}{#if abgabe.zeit !== '' && abgabe.zeit !== '23:59'}&nbsp;{abgabe.zeit}{/if}
	</span>
	{#if abgabe.rueckstand}
		<!-- Ein Ereignis holt man nicht nach: Es heisst «Verpasst» (D66) -->
		<Badge variante="ueberfaellig">{abgabe.zustand === 'vorbei' ? 'Verpasst' : 'Überfällig'}</Badge>
	{:else if abgabe.zustand === 'heute'}
		<Badge variante="heute">Heute</Badge>
	{/if}
{/if}

<style>
	/* Datum bleibt auf einer Zeile, das Badge darf darunter rutschen */
	.datum {
		margin-right: var(--abstand-1);
		white-space: nowrap;
	}

	/* Überfällig und verpasst: rot und fett, dazu das Badge (nicht nur über die Farbe, Mockup-Befund 5) */
	.rot {
		color: var(--farbe-fehler);
		font-weight: 600;
	}
</style>
