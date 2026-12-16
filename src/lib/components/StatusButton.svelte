<!--
	Status-Button einer Abgabe (US-12), gebraucht in der Liste, im Kanban und im Modul-Space.
	Ein eigenes kleines Formular, das per POST die Action «status» aufruft – geht ohne JavaScript.
	Gesendet wird nur die ID und der angezeigte Status; den nächsten Status rechnet der Server.
	Zusätzlich gibt es einen kleinen «‹ Offen»-Knopf für einen Schritt zurück (#74): zweites Formular,
	gleiche Action, dazu das Feld «richtung» mit dem Wert «zurueck». Bei «offen» gibt es ihn nicht.
	abgabe: Zeile aus bereiteZeileAuf (mit statusLabel, naechsterLabel und vorherigerLabel).
	filter: aktuelle Filter; gehen als versteckte Felder mit, damit man nach dem Klick in derselben
	        Ansicht landet. Namen und Standardwerte kommen aus filterParameter (gleich wie in der Adresse).
	        Achtung: Das Feld «status» ist der Status-FILTER der Liste, nicht der neue Status – den rechnet
	        der Server selbst aus dem gespeicherten Status (zielStatus: vorwärts, bei richtung=zurueck einen Schritt zurück).
	zurueck: optional «/module/<id>» im Modul-Space; der Server prüft es (ruecksprungZiel, AP 8).
	zeigeNaechsten: im Kanban steht der nächste Status auf dem Button («In Arbeit ›»), weil die Spalte
	        den aktuellen schon zeigt (D43); in der Liste der aktuelle.
-->
<script>
	import { filterParameter } from '#lib/abgaben.js';

	let { abgabe, filter, zurueck = '', zeigeNaechsten = false } = $props();

	let felder = $derived([...filterParameter(filter)]);
</script>

<!-- Versteckte Felder, für beide Formulare gleich; «richtung» gibt es nur beim Zurück-Knopf -->
{#snippet versteckteFelder(richtung)}
	<input type="hidden" name="id" value={abgabe._id} />
	<!-- angezeigter Status: Der Server schaltet nur weiter, wenn er noch stimmt -->
	<input type="hidden" name="von" value={abgabe.status} />
	{#if richtung}
		<input type="hidden" name="richtung" value={richtung} />
	{/if}
	{#each felder as [name, wert] (name)}
		<input type="hidden" {name} value={wert} />
	{/each}
	{#if zurueck}
		<input type="hidden" name="zurueck" value={zurueck} />
	{/if}
{/snippet}

<div class="knoepfe">
	<!-- Feste Adresse, damit derselbe Button auch im Modul-Space funktioniert -->
	{#if abgabe.vorherigerLabel}
		<form method="POST" action="/abgaben?/status">
			{@render versteckteFelder('zurueck')}
			<button
				class="zurueck-knopf"
				aria-label="Status von «{abgabe.titel}»: {abgabe.statusLabel}. Zurück zu {abgabe.vorherigerLabel}"
				title="Zurück zu «{abgabe.vorherigerLabel}»"
			>
				<span class="pfeil" aria-hidden="true">‹</span>{abgabe.vorherigerLabel}
			</button>
		</form>
	{/if}
	<form method="POST" action="/abgaben?/status">
		{@render versteckteFelder('')}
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
</div>

<style>
	/* Zurück-Knopf links, Vorwärts-Knopf rechts (Lesereihenfolge = Tab-Reihenfolge). Reicht der Platz
	   nicht (Tabelle auf Tablet-Breite), rutscht der zweite Knopf darunter, statt die Tabelle zu verbreitern. */
	.knoepfe {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--abstand-2);
	}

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

	/* Zurück: kleiner, zurückhaltender Knopf ohne Füllung, damit der Vorwärts-Knopf der Hauptknopf bleibt */
	.zurueck-knopf {
		padding: 2px var(--abstand-3);
		border: 1px solid var(--farbe-rand);
		border-radius: 999px;
		background: transparent;
		color: var(--farbe-text-gedaempft);
		font: inherit;
		font-size: 12px;
		white-space: nowrap;
		cursor: pointer;
	}

	.zurueck-knopf:hover {
		border-color: var(--farbe-text-gedaempft);
		color: var(--farbe-text);
	}

	.zurueck-knopf .pfeil {
		margin-left: 0;
		margin-right: var(--abstand-1);
	}

	/* Handy: beide Knöpfe mindestens 44 px hoch (WCAG Zielgrösse) */
	@media (max-width: 767px) {
		.status-knopf,
		.zurueck-knopf {
			min-height: 44px;
		}
	}
</style>
