<!--
	Knopf in Pillenform mit dem aktuellen Wert, der ein Menü mit allen Werten öffnet. Gebraucht vom
	Status eines Termins (StatusButton.svelte) und vom Ergebnis eines Pass/Fail-Nachweises (D68).
	Das Menü ist ein natives popover: Der Browser öffnet und schliesst es selbst (auch mit Escape und ohne
	JavaScript), und es liegt über allem, die Tabelle schneidet es nicht ab. Jeder Eintrag ist ein
	Submit-Knopf mit `name` und seinem Wert; das <form> darum herum liefert die aufrufende Komponente.
-->
<script>
	import { setzeUnterKnopf, haltImFenster, schliessePopover } from '#lib/popover.js';

	// id: eindeutig auf der Seite; optionen: Liste von { wert, label }; aktuell: der gewählte Wert
	// knopfLabel, menueLabel: Namen für Screenreader; klasse: Farbe der Pille
	let { id, name, optionen, aktuell, knopfLabel, menueLabel, klasse = 'offen' } = $props();

	let text = $derived(optionen.find((eintrag) => eintrag.wert === aktuell)?.label ?? '');

	let knopf;
	let menue;

	function vorDemOeffnen(event) {
		if (event.newState === 'open') setzeUnterKnopf(knopf, menue);
	}

	function nachDemOeffnen(event) {
		if (event.newState !== 'open') return;
		haltImFenster(knopf, menue);
		menue.querySelector('[aria-current]')?.focus();
	}
</script>

<svelte:window onscroll={() => schliessePopover(menue)} onresize={() => schliessePopover(menue)} />

<!-- Der sichtbare Text steht im Namen (WCAG «Label in Name»), dazu was der Klick bewirkt -->
<button
	bind:this={knopf}
	type="button"
	class="status-knopf {klasse}"
	popovertarget={id}
	aria-label={knopfLabel}
>
	{text}<span class="pfeil" aria-hidden="true">▾</span>
</button>

<div
	bind:this={menue}
	{id}
	class="menue"
	popover="auto"
	role="group"
	aria-label={menueLabel}
	onbeforetoggle={vorDemOeffnen}
	ontoggle={nachDemOeffnen}
>
	{#each optionen as eintrag (eintrag.wert)}
		{#if eintrag.wert === aktuell}
			<!-- Der aktuelle Wert schliesst nur -->
			<button type="button" aria-current="true" popovertarget={id} popovertargetaction="hide">
				<span class="haken" aria-hidden="true">✓</span>{eintrag.label}
			</button>
		{:else}
			<button {name} value={eintrag.wert}>
				<span class="haken" aria-hidden="true"></span>{eintrag.label}
			</button>
		{/if}
	{/each}
</div>

<style>
	.status-knopf {
		padding: 2px var(--abstand-3);
		border: 1px solid transparent;
		border-radius: 999px;
		font: inherit;
		font-size: 12px;
		font-weight: 600;
		white-space: nowrap;
		cursor: pointer;
	}

	.status-knopf.offen {
		background: var(--farbe-neutral-bg);
		color: var(--farbe-text);
	}

	.status-knopf.in-arbeit {
		background: var(--farbe-erfolg-bg);
		color: var(--farbe-erfolg);
	}

	.status-knopf.erledigt {
		border-color: var(--farbe-rand);
		background: var(--farbe-karte);
		color: var(--farbe-text-gedaempft);
	}

	.status-knopf.nicht-bestanden {
		background: var(--farbe-fehler-bg);
		color: var(--farbe-fehler);
	}

	/* Zeigt, dass sich eine Auswahl öffnet */
	.pfeil {
		margin-left: var(--abstand-1);
	}

	.status-knopf:hover {
		border-color: var(--farbe-text-gedaempft);
	}

	.menue {
		min-width: 10rem;
		padding: var(--abstand-1);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
		color: var(--farbe-text);
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
	}

	/* Nur im offenen Zustand: ein `display` ohne diese Bedingung würde das Menü immer zeigen */
	.menue:popover-open {
		display: flex;
		flex-direction: column;
	}

	.menue button {
		display: flex;
		align-items: center;
		gap: var(--abstand-2);
		padding: var(--abstand-2) var(--abstand-3);
		border: none;
		border-radius: var(--radius-feld);
		background: transparent;
		color: inherit;
		font: inherit;
		text-align: left;
		cursor: pointer;
	}

	.menue button:hover {
		background: var(--farbe-flaeche);
	}

	.menue button[aria-current] {
		font-weight: 600;
	}

	/* Gleiche Breite mit und ohne Häkchen, damit die Texte untereinander stehen */
	.haken {
		width: 1em;
	}

	/* Handy und Touch-Geräte: Knopf und Einträge mindestens 44 px hoch (WCAG Zielgrösse) */
	@media (max-width: 767px), (pointer: coarse) {
		.status-knopf,
		.menue button {
			min-height: 44px;
		}
	}
</style>
