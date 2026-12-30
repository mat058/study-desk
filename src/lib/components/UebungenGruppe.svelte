<!--
	Die Übungen im Modul-Space als aufklappbare Gruppe (10l): <details>, geht ohne JavaScript und mit der
	Tastatur. Zu, ausser ein Termin darin ist mit «?termin=<id>» geöffnet oder der Anker «#termin-<id>»
	zeigt darauf (so kommt man nach einem Statuswechsel wieder an dieselbe Stelle).
	abgaben: die Übungen als Zeilen aus bereiteZeileAuf; die übrigen Angaben wie bei AbgabenTabelle.
	eingebettet: Die Gruppe steht in der Karte der anderen Termine (D68), auf dem Handy wie sonst.
-->
<script>
	import { tick } from 'svelte';
	import AbgabenTabelle from '#lib/components/AbgabenTabelle.svelte';
	import { uebungenText } from '#lib/abgaben.js';

	let { abgaben, filter, zurueck, offenId = '', details, eingebettet = false } = $props();

	let enthaeltOffenen = $derived(abgaben.some((abgabe) => abgabe._id === offenId));
	// svelte-ignore state_referenced_locally
	let offen = $state(enthaeltOffenen);

	// Nur aufklappen, nie zuklappen: Wer die Details schliesst, soll in der Gruppe bleiben
	$effect(() => {
		if (enthaeltOffenen) offen = true;
	});

	// Den Anker kennt nur der Browser. Die Zeile ist erst sichtbar, wenn die Gruppe offen ist.
	async function zeigeAnker() {
		const treffer = abgaben.find((abgabe) => window.location.hash === `#termin-${abgabe._id}`);
		if (!treffer) return;
		offen = true;
		await tick();
		document.getElementById(`termin-${treffer._id}`)?.scrollIntoView({ block: 'nearest' });
	}

	$effect(() => {
		zeigeAnker();
	});
</script>

<svelte:window onhashchange={zeigeAnker} />

<details bind:open={offen} class:eingebettet>
	<summary>
		<span class="pfeil" aria-hidden="true">{offen ? '▾' : '▸'}</span>
		<span>{uebungenText(abgaben)}</span>
	</summary>
	<AbgabenTabelle {abgaben} {filter} {zurueck} mitModul={false} {offenId} {details} {eingebettet} />
</details>

<style>
	details {
		margin-top: var(--abstand-4);
	}

	summary {
		display: flex;
		align-items: center;
		gap: var(--abstand-2);
		min-height: 44px;
		margin-bottom: var(--abstand-2);
		padding: var(--abstand-2) var(--abstand-3);
		border: 1px solid transparent;
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
		font-weight: 500;
		list-style: none;
		cursor: pointer;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	.pfeil {
		color: var(--farbe-text-gedaempft);
	}

	/* In der Karte der anderen Termine: ein graues Band statt einer eigenen Karte */
	@media (min-width: 768px) {
		details.eingebettet {
			margin-top: 0;
		}

		.eingebettet summary {
			margin-bottom: 0;
			border: none;
			border-top: 1px solid var(--farbe-rand);
			box-shadow: none;
			border-radius: 0;
			background: var(--farbe-flaeche);
		}

		.eingebettet:not([open]) summary {
			border-radius: 0 0 var(--radius-karte) var(--radius-karte);
		}
	}
</style>
