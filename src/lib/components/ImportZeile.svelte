<!--
	Eine Zeile der Import-Vorschau (10f): ankreuzen, prüfen, korrigieren.
	Die Feldnamen tragen die Nummer der Zeile (titel-0, titel-1, …), leseZeilen in import.js liest sie zurück.
	Alle Texte kommen aus dem PDF bzw. von der KI und werden nur über {...} ausgegeben, nie als HTML.
-->
<script>
	import Feld from '#lib/components/Feld.svelte';
	import AuswahlFeld from '#lib/components/AuswahlFeld.svelte';
	import TerminFelder from '#lib/components/TerminFelder.svelte';
	import { TYPEN } from '#lib/konstanten.js';
	import { zeitNachTypwechsel } from '#lib/abgaben.js';
	import { OHNE_DATUM } from '#lib/import.js';

	let { zeile, nummer } = $props();

	let fehler = $derived(zeile.fehler ?? {});

	// Wie im Termin-Formular: Bei «Prüfung» ist die Uhrzeit nicht mit 23:59 vorbelegt (D46, D49)
	// svelte-ignore state_referenced_locally
	let typ = $state(zeile.typ);
	// svelte-ignore state_referenced_locally
	let zeit = $state(zeile.zeit);
	// Die Hinweise folgen den Feldern: «Termin offen» der Auswahl «Wann?», «Uhrzeit offen» der Uhrzeit
	// svelte-ignore state_referenced_locally
	let art = $state(zeile.terminArt);
	let gruende = $derived(
		zeile.gruende.filter((grund) => grund !== OHNE_DATUM && grund !== 'Uhrzeit offen')
	);
	// Nur Prüfungen bleiben ohne Uhrzeit, andere Typen bekommen beim Speichern 23:59
	let uhrzeitOffen = $derived(typ === 'pruefung' && art === 'datum' && zeit === '');

	// Was die KI gefunden hat, sieht man auch zugeklappt
	let angaben = $derived(
		[zeile.ort, zeile.gewichtung === '' ? '' : `${zeile.gewichtung} %`].filter(Boolean).join(', ')
	);

	function typGeaendert(ereignis) {
		typ = ereignis.currentTarget.value;
		zeit = zeitNachTypwechsel(typ, zeit);
	}
</script>

<fieldset>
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
		{#if art === 'offen'}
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
			onchange={typGeaendert}
		/>
	</div>

	<TerminFelder suffix="-{nummer}" werte={zeile} {fehler} {typ} bind:art bind:zeit />

	<details open={Boolean(fehler.ort || fehler.gewichtung)}>
		<summary>Ort und Gewichtung{angaben ? `: ${angaben}` : ''}</summary>
		<div class="felder angaben">
			<Feld name="ort-{nummer}" label="Ort" wert={zeile.ort} fehler={fehler.ort} />
			<Feld
				name="gewichtung-{nummer}"
				label="Gewichtung in %"
				inputmode="numeric"
				wert={zeile.gewichtung}
				fehler={fehler.gewichtung}
			/>
		</div>
	</details>

	{#if zeile.hinweis}
		<p class="info">Hinweis: {zeile.hinweis}</p>
	{/if}
	{#if zeile.fundstelle}
		<p class="info">Im PDF: «{zeile.fundstelle}»</p>
	{/if}

	<!-- Damit nach einem Fehler alles wieder gleich angezeigt werden kann -->
	<input type="hidden" name="unsicher-{nummer}" value={zeile.unsicher} />
	<input type="hidden" name="duplikat-{nummer}" value={zeile.duplikat} />
	<input type="hidden" name="hinweis-{nummer}" value={zeile.hinweis} />
	<input type="hidden" name="fundstelle-{nummer}" value={zeile.fundstelle} />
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

	summary {
		min-height: 36px;
		align-content: center;
		font-size: 13px;
		cursor: pointer;
		overflow-wrap: anywhere;
	}

	.angaben {
		padding-top: var(--abstand-2);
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

		summary,
		.ankreuzen {
			min-height: 44px;
		}
	}
</style>
