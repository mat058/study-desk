<!--
	Eine Zeile der Import-Vorschau (10f): ankreuzen, prüfen, korrigieren.
	Die Feldnamen tragen die Nummer der Zeile (titel-0, titel-1, …), leseZeilen in import.js liest sie zurück.
	Alle Texte kommen aus dem PDF bzw. von der KI und werden nur über {...} ausgegeben, nie als HTML.
-->
<script>
	import Feld from '#lib/components/Feld.svelte';
	import AuswahlFeld from '#lib/components/AuswahlFeld.svelte';
	import TerminFelder from '#lib/components/TerminFelder.svelte';
	import BewertungFelder from '#lib/components/BewertungFelder.svelte';
	import { TYPEN } from '#lib/konstanten.js';
	import { zeitFuersFeld } from '#lib/datum.js';
	import { OHNE_DATUM } from '#lib/import.js';

	let { zeile, nummer } = $props();

	let fehler = $derived(zeile.fehler ?? {});

	// Was gerade in den Feldern steht: Hinweise und Uhrzeit-Badge folgen der Eingabe
	// svelte-ignore state_referenced_locally
	let stand = $state({ ...zeile, zeit: zeitFuersFeld(zeile.typ, zeile.zeit) });

	let gruende = $derived(
		zeile.gruende.filter((grund) => grund !== OHNE_DATUM && grund !== 'Uhrzeit offen')
	);
	let art = $derived(stand.terminArt === 'monat' ? 'monat' : 'datum');
	let offen = $derived(
		art === 'datum' ? stand.datum === '' : stand.monat === '' && stand.jahr === ''
	);
	// Nur Prüfungen bleiben ohne Uhrzeit, andere Typen bekommen beim Speichern 23:59
	let uhrzeitOffen = $derived(
		stand.typ === 'pruefung' && art === 'datum' && !offen && stand.zeit === ''
	);

	// Die Feldnamen heissen «feld-nummer»
	function eingabe(ereignis) {
		const { name, value } = ereignis.target;
		if (name.startsWith('uebernehmen-')) return;
		stand[name.slice(0, -`-${nummer}`.length)] = value;
	}
</script>

<fieldset oninput={eingabe}>
	<legend class="nur-vorlesen">Eintrag {nummer + 1}: {zeile.titel}</legend>

	<label class="ankreuzen">
		<input type="checkbox" name="uebernehmen-{nummer}" checked={zeile.uebernehmen} />
		<span>Übernehmen</span>
		{#each gruende as grund (grund)}
			<span class="grund">{grund}</span>
		{/each}
		{#if uhrzeitOffen}
			<span class="grund">Uhrzeit offen</span>
		{/if}
		{#if offen}
			<span class="grund">{OHNE_DATUM}</span>
		{/if}
	</label>

	<div class="felder">
		<Feld name="titel-{nummer}" label="Titel" required wert={zeile.titel} fehler={fehler.titel} />
		<AuswahlFeld
			name="typ-{nummer}"
			label="Typ"
			optionen={TYPEN}
			wert={zeile.typ}
			fehler={fehler.typ}
		/>
	</div>

	<TerminFelder suffix="-{nummer}" werte={zeile} {fehler} />

	<div class="felder angaben">
		<Feld name="ort-{nummer}" label="Ort" wert={zeile.ort} fehler={fehler.ort} />
		<BewertungFelder suffix="-{nummer}" werte={zeile} {fehler} />
	</div>

	{#if zeile.hinweis}
		<p class="info">Hinweis: {zeile.hinweis}</p>
	{/if}
	<!-- Damit nach einem Fehler alles wieder gleich angezeigt werden kann -->
	<input type="hidden" name="unsicher-{nummer}" value={zeile.unsicher} />
	<input type="hidden" name="duplikat-{nummer}" value={zeile.duplikat} />
	<input type="hidden" name="hinweis-{nummer}" value={zeile.hinweis} />
</fieldset>

<style>
	fieldset {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-2);
		min-width: 0;
		margin: 0;
		padding: var(--abstand-4);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-gross);
		background: var(--farbe-karte);
	}

	.nur-vorlesen {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.ankreuzen {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--abstand-2);
		font-weight: 500;
		cursor: pointer;
	}

	.ankreuzen input {
		width: 18px;
		height: 18px;
		margin: 0;
		accent-color: var(--farbe-akzent);
	}

	.grund {
		padding: 2px var(--abstand-2);
		border-radius: var(--radius-klein);
		background: var(--farbe-warnung-bg);
		color: var(--farbe-warnung);
		font-size: 12px;
	}

	.felder {
		display: grid;
		/* Feste Breite für den Typ, damit «Präsentation» nicht abgeschnitten wird */
		grid-template-columns: minmax(0, 1fr) 155px;
		gap: var(--abstand-3);
		align-items: start;
	}

	.info {
		color: var(--farbe-text-gedaempft);
		font-size: 13px;
		overflow-wrap: anywhere;
	}

	@media (max-width: 479px) {
		.felder {
			grid-template-columns: minmax(0, 1fr);
		}

		.ankreuzen {
			min-height: 44px;
		}
	}
</style>
