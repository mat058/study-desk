<!--
	Status-Button einer Abgabe (US-12), gebraucht in der Liste, im Kanban und im Modul-Space.
	Ein eigenes kleines Formular, das per POST die Action «status» aufruft – geht ohne JavaScript.
	Gesendet wird nur die ID und der angezeigte Status; den nächsten Status rechnet der Server.
	abgabe: Zeile aus bereiteZeileAuf (mit statusLabel und naechsterLabel).
	filter: aktuelle Filter; gehen als versteckte Felder mit, damit man nach dem Klick in derselben
	        Ansicht landet. Namen und Standardwerte kommen aus filterParameter (gleich wie in der Adresse).
	        Achtung: Das Feld «status» ist der Status-FILTER der Liste, nicht der neue Status – den rechnet
	        der Server selbst aus dem gespeicherten Status (naechsterStatus).
	zurueck: optional «/module/<id>» im Modul-Space; der Server prüft es (ruecksprungZiel, AP 8).
	zeigeNaechsten: im Kanban steht der nächste Status auf dem Button («In Arbeit ›»), weil die Spalte
	        den aktuellen schon zeigt (D43); in der Liste der aktuelle.
-->
<script>
	import { filterParameter } from '#lib/abgaben.js';

	let { abgabe, filter, zurueck = '', zeigeNaechsten = false } = $props();

	let felder = $derived([...filterParameter(filter)]);
</script>

<!-- Feste Adresse, damit derselbe Button auch im Modul-Space funktioniert -->
<form method="POST" action="/abgaben?/status">
	<input type="hidden" name="id" value={abgabe._id} />
	<!-- angezeigter Status: Der Server schaltet nur weiter, wenn er noch stimmt -->
	<input type="hidden" name="von" value={abgabe.status} />
	{#each felder as [name, wert] (name)}
		<input type="hidden" {name} value={wert} />
	{/each}
	{#if zurueck}
		<input type="hidden" name="zurueck" value={zurueck} />
	{/if}
	<!-- Der sichtbare Text steht im Namen (WCAG «Label in Name»), dazu was der Klick bewirkt -->
	<button
		class="status-knopf {zeigeNaechsten ? 'naechster' : abgabe.status}"
		aria-label="Status von «{abgabe.titel}»: {abgabe.statusLabel}. Wechseln zu {abgabe.naechsterLabel}"
		title="Wechseln zu «{abgabe.naechsterLabel}»"
	>
		{zeigeNaechsten ? abgabe.naechsterLabel : abgabe.statusLabel}<span
			class="pfeil"
			aria-hidden="true">›</span
		>
	</button>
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

	/* Kanban: «Weiter»-Knopf in der Akzentfarbe wie im Mockup M05 */
	.status-knopf.naechster {
		border-color: var(--farbe-rand);
		background: var(--farbe-karte);
		color: var(--farbe-akzent);
	}

	/* Zeigt, dass der Status ein Knopf ist (Review AP 6: sah aus wie ein Badge) */
	.pfeil {
		margin-left: var(--abstand-1);
		font-weight: 700;
	}

	.status-knopf:hover {
		border-color: var(--farbe-text-gedaempft);
	}
</style>
