<!--
	Status-Auswahl eines Termins (US-12, D52), gebraucht in der Liste, im Kanban und im Modul-Space:
	Ein Knopf mit dem aktuellen Status öffnet ein Menü mit allen erlaubten Werten.
	Das Menü ist ein natives popover: Der Browser öffnet und schliesst es selbst (auch mit Escape und ohne
	JavaScript), und es liegt über allem, die Tabelle schneidet es nicht ab. Jeder Eintrag ist ein
	Submit-Knopf, der per POST die Action «status» mit dem Feld «ziel» aufruft.
	abgabe: Zeile aus bereiteZeileAuf (mit status, statusLabel und stati).
	filter: aktuelle Filter; gehen als versteckte Felder mit, damit man nach dem Klick in derselben
	        Ansicht landet. Namen und Standardwerte kommen aus filterParameter (gleich wie in der Adresse).
	        Achtung: Das Feld «status» ist der Status-FILTER der Liste, der neue Status heisst «ziel».
	zurueck: optional «/module/<id>» im Modul-Space; der Server prüft es (ruecksprungZiel, AP 8).
-->
<script>
	import { filterParameter } from '#lib/abgaben.js';

	let { abgabe, filter, zurueck = '' } = $props();

	let felder = $derived([...filterParameter(filter)]);
	let menueId = $derived(`status-${abgabe._id}`);

	let knopf;
	let menue;

	// Ohne JavaScript steht das Menü in der Bildschirmmitte (Standard des Browsers). Mit JavaScript
	// kommt es unter den Knopf.
	function vorDemOeffnen(event) {
		if (event.newState !== 'open') return;
		const stelle = knopf.getBoundingClientRect();
		menue.style.inset = 'auto';
		menue.style.margin = '0';
		menue.style.top = `${stelle.bottom + 4}px`;
		menue.style.left = `${stelle.left}px`;
	}

	// Erst jetzt ist die Grösse bekannt: am unteren oder rechten Rand zurück ins Fenster schieben
	function nachDemOeffnen(event) {
		if (event.newState !== 'open') return;
		const stelle = knopf.getBoundingClientRect();
		const { offsetWidth: breite, offsetHeight: hoehe } = menue;
		if (stelle.bottom + 4 + hoehe > window.innerHeight) {
			menue.style.top = `${stelle.top - 4 - hoehe}px`;
		}
		const maxLinks = document.documentElement.clientWidth - breite - 8;
		menue.style.left = `${Math.max(8, Math.min(stelle.left, maxLinks))}px`;
		menue.querySelector('[aria-current]')?.focus();
	}

	// Das Menü hängt am Fenster, nicht an der Zeile: beim Scrollen schliessen statt stehen lassen
	function schliessen() {
		if (menue?.matches(':popover-open')) menue.hidePopover();
	}
</script>

<svelte:window onscroll={schliessen} onresize={schliessen} />

<!-- Feste Adresse, damit dieselbe Auswahl auch im Modul-Space funktioniert -->
<form method="POST" action="/abgaben?/status">
	<input type="hidden" name="id" value={abgabe._id} />
	<!-- angezeigter Status: Der Server ändert nur, wenn er noch stimmt -->
	<input type="hidden" name="von" value={abgabe.status} />
	{#each felder as [name, wert] (name)}
		<input type="hidden" {name} value={wert} />
	{/each}
	{#if zurueck}
		<input type="hidden" name="zurueck" value={zurueck} />
	{/if}

	<!-- Der sichtbare Text steht im Namen (WCAG «Label in Name»), dazu was der Klick bewirkt -->
	<button
		bind:this={knopf}
		type="button"
		class="status-knopf {abgabe.status}"
		popovertarget={menueId}
		aria-label="Status von «{abgabe.titel}»: {abgabe.statusLabel}. Ändern"
	>
		{abgabe.statusLabel}<span class="pfeil" aria-hidden="true">▾</span>
	</button>

	<div
		bind:this={menue}
		id={menueId}
		class="menue"
		popover="auto"
		role="group"
		aria-label="Status von «{abgabe.titel}» ändern"
		onbeforetoggle={vorDemOeffnen}
		ontoggle={nachDemOeffnen}
	>
		{#each abgabe.stati as eintrag (eintrag.wert)}
			{#if eintrag.wert === abgabe.status}
				<!-- Der aktuelle Wert schliesst nur -->
				<button
					type="button"
					aria-current="true"
					popovertarget={menueId}
					popovertargetaction="hide"
				>
					<span class="haken" aria-hidden="true">✓</span>{eintrag.label}
				</button>
			{:else}
				<button name="ziel" value={eintrag.wert}>
					<span class="haken" aria-hidden="true"></span>{eintrag.label}
				</button>
			{/if}
		{/each}
	</div>
</form>

<style>
	form {
		margin: 0;
	}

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
		border-radius: var(--radius-gross);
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
		border-radius: var(--radius-klein);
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

	/* Handy: Knopf und Einträge mindestens 44 px hoch (WCAG Zielgrösse) */
	@media (max-width: 767px) {
		.status-knopf,
		.menue button {
			min-height: 44px;
		}
	}
</style>
