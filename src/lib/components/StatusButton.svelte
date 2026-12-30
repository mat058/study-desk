<!--
	Status-Auswahl eines Termins (US-12, D52), gebraucht in der Liste, im Kanban und im Modul-Space:
	Ein Knopf mit dem aktuellen Status öffnet ein Menü mit allen erlaubten Werten (AuswahlMenue.svelte).
	Jeder Eintrag ruft per POST die Action «status» mit dem Feld «ziel» auf.
	abgabe: Zeile aus bereiteZeileAuf (mit status, statusLabel und stati).
	filter: aktuelle Filter; gehen als versteckte Felder mit, damit man nach dem Klick in derselben
	        Ansicht landet. Namen und Standardwerte kommen aus filterParameter (gleich wie in der Adresse).
	        Achtung: Das Feld «status» ist der Status-FILTER der Liste, der neue Status heisst «ziel».
	zurueck: optional «/module/<id>» im Modul-Space; der Server prüft es (ruecksprungZiel, AP 8).
-->
<script>
	import { filterParameter } from '#lib/abgaben.js';
	import AuswahlMenue from '#lib/components/AuswahlMenue.svelte';

	// idZusatz: macht die ID des Menüs eindeutig, wenn derselbe Termin mehrmals auf der Seite steht
	let { abgabe, filter, zurueck = '', idZusatz = '' } = $props();

	let felder = $derived([...filterParameter(filter)]);
</script>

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

	<AuswahlMenue
		id="status-{abgabe._id}{idZusatz}"
		name="ziel"
		optionen={abgabe.stati}
		aktuell={abgabe.status}
		klasse={abgabe.status}
		knopfLabel="Status von «{abgabe.titel}»: {abgabe.statusLabel}. Ändern"
		menueLabel="Status von «{abgabe.titel}» ändern"
	/>
</form>

<style>
	form {
		margin: 0;
	}
</style>
