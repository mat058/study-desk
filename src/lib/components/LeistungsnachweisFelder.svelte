<!--
	Die Leistungsnachweise im Modul-Formular (US-17): eine Gruppe pro Nachweis, ohne Nachweis eine leere.
	Weitere kommen mit «+ Weiterer Leistungsnachweis»; ohne JavaScript steht dafür eine leere Gruppe in
	<noscript>. Eine geleerte Gruppe wird beim Speichern entfernt (pruefeModul). Die Feldnamen heissen
	ln-name-0, ln-form-0, …
-->
<script>
	import Feld from '#lib/components/Feld.svelte';
	import AuswahlFeld from '#lib/components/AuswahlFeld.svelte';
	import { MAX_LEISTUNGSNACHWEISE } from '#lib/konstanten.js';
	import { BEWERTUNGEN } from '#lib/validierung.js';
	import { summeGewichtung } from '#lib/module.js';

	let { werte = [], fehler = {} } = $props();

	// svelte-ignore state_referenced_locally
	let anzahl = $state(Math.min(Math.max(werte.length, 1), MAX_LEISTUNGSNACHWEISE));
	// svelte-ignore state_referenced_locally
	let summe = $state(summeGewichtung(werte));

	// «Weiterer» braucht JavaScript, darum erscheint der Knopf erst damit
	let mitJs = $state(false);
	$effect(() => {
		mitJs = true;
	});

	// Der Hinweis folgt der Eingabe. Gelesen wird aus dem Formular statt mit bind:value, weil die
	// Felder unkontrolliert bleiben wie im übrigen Formular (Feld.svelte).
	function rechne(ereignis) {
		const felder = ereignis.currentTarget.querySelectorAll('[name^="ln-gewichtung-"]');
		const zahlen = [...felder]
			.map((feld) => feld.value.trim())
			.filter((wert) => /^\d{1,3}$/.test(wert));
		summe = summeGewichtung(zahlen.map((wert) => ({ gewichtung: Number(wert) })));
	}
</script>

{#snippet gruppe(i)}
	<fieldset class="nachweis">
		<legend class="nur-screenreader">Leistungsnachweis {i + 1}</legend>
		{#if werte[i]?.altname}
			<!-- Damit die eingetragene Note beim Speichern bei diesem Nachweis bleibt (D68) -->
			<input type="hidden" name="ln-alt-{i}" value={werte[i].alt} />
			<input type="hidden" name="ln-altname-{i}" value={werte[i].altname} />
		{/if}
		<div class="zeile">
			<Feld
				name="ln-name-{i}"
				label="Bezeichnung"
				maxlength="100"
				placeholder={i === 0 ? 'Modulendprüfung' : undefined}
				wert={werte[i]?.name}
				fehler={fehler[`ln-name-${i}`]}
			/>
			<Feld
				name="ln-form-{i}"
				label="Form"
				maxlength="100"
				placeholder={i === 0 ? 'schriftlich, open book' : undefined}
				wert={werte[i]?.form}
				fehler={fehler[`ln-form-${i}`]}
			/>
		</div>
		<div class="zeile drei">
			<AuswahlFeld
				name="ln-bewertung-{i}"
				label="Bewertung"
				optionen={BEWERTUNGEN}
				wert={werte[i]?.bewertung ?? ''}
				fehler={fehler[`ln-bewertung-${i}`]}
			/>
			<Feld
				name="ln-gewichtung-{i}"
				label="Gewicht in %"
				inputmode="numeric"
				wert={werte[i]?.gewichtung}
				fehler={fehler[`ln-gewichtung-${i}`]}
			/>
			<Feld
				name="ln-dauer-{i}"
				label="Dauer in Min."
				inputmode="numeric"
				wert={werte[i]?.dauer}
				fehler={fehler[`ln-dauer-${i}`]}
			/>
		</div>
	</fieldset>
{/snippet}

<fieldset class="alle" oninput={rechne}>
	<legend>Leistungsnachweise</legend>

	{#each { length: anzahl }, i (i)}
		{@render gruppe(i)}
	{/each}

	<!-- Ohne JavaScript: eine leere Gruppe zum Hinzufügen (ohne Nachweis steht oben schon eine) -->
	{#if werte.length > 0 && werte.length < MAX_LEISTUNGSNACHWEISE}
		<noscript>{@render gruppe(werte.length)}</noscript>
	{/if}

	<p class="hinweis" role="status">
		{summe !== null && summe !== 100 ? `Die Gewichtungen ergeben ${summe} % statt 100 %.` : ''}
	</p>

	{#if mitJs && anzahl < MAX_LEISTUNGSNACHWEISE}
		<button type="button" onclick={() => (anzahl += 1)}>+ Weiterer Leistungsnachweis</button>
	{/if}
</fieldset>

<style>
	fieldset {
		min-width: 0;
		margin: 0;
		padding: 0;
		border: none;
	}

	.alle {
		container-type: inline-size;
	}

	/* Überschrift der Karte, sieht aus wie ein h2 */
	.alle > legend {
		float: left;
		width: 100%;
		margin-bottom: var(--abstand-4);
		padding: 0;
		font-size: 18px;
		font-weight: 700;
	}

	.alle > legend + :global(*) {
		clear: left;
	}

	.nachweis {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-3);
		margin-bottom: var(--abstand-3);
		padding: var(--abstand-4);
		border-radius: var(--radius-feld);
		background: var(--farbe-block-ruhig);
	}

	.zeile {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: var(--abstand-3);
		align-items: start;
	}

	.drei {
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}

	/* Nach der Breite der Karte: In der halben Spalte wäre es sonst zu eng (D67) */
	@container (max-width: 379px) {
		.zeile,
		.drei {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	.hinweis {
		color: var(--farbe-warnung);
		font-size: 13px;
	}

	button {
		min-height: 44px;
		padding: var(--abstand-2) 0;
		border: none;
		background: none;
		color: var(--farbe-akzent-dunkel);
		cursor: pointer;
	}

	button:hover {
		text-decoration: underline;
	}
</style>
