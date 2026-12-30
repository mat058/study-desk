<!--
	Eine Zeile der Import-Vorschau (10f, D51): ankreuzen, auf einen Blick prüfen, zum Korrigieren
	aufklappen. Die Feldnamen tragen die Nummer der Zeile (titel-0, titel-1, …), leseZeilen in import.js
	liest sie zurück. Auch Felder in zugeklappten Zeilen werden mitgeschickt.
	Alle Texte kommen aus dem PDF bzw. von der KI und werden nur über {...} ausgegeben, nie als HTML.
-->
<script>
	import Feld from '#lib/components/Feld.svelte';
	import AuswahlFeld from '#lib/components/AuswahlFeld.svelte';
	import TerminFelder from '#lib/components/TerminFelder.svelte';
	import SegmentAuswahl from '#lib/components/SegmentAuswahl.svelte';
	import { BEWERTUNGEN } from '#lib/validierung.js';
	import Badge from '#lib/components/Badge.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { TYPEN, istBewertbar } from '#lib/konstanten.js';
	import {
		formatiereDatum,
		formatiereWoche,
		zeitFuersFeld,
		fristDatum,
		arbeitswoche,
		heuteZuerich
	} from '#lib/datum.js';
	import { OHNE_DATUM, VERGANGEN, istGanzeWoche } from '#lib/import.js';

	// angekreuzt gehört der Liste (bind:), damit die Gruppen-Checkbox und die Zahl im Knopf stimmen.
	// onunvollstaendig: Die Liste klappt die Gruppe auf, bevor der Fokus auf das Feld springt
	let { zeile, nummer, angekreuzt = $bindable(), onunvollstaendig } = $props();

	let fehler = $derived(zeile.fehler ?? {});
	let hatFehler = $derived(Object.keys(fehler).length > 0);

	// svelte-ignore state_referenced_locally
	let offen = $state(hatFehler);
	// Was gerade in den Feldern steht: Die zugeklappte Zeile folgt der Eingabe
	// svelte-ignore state_referenced_locally
	let stand = $state({ ...zeile, zeit: zeitFuersFeld(zeile.typ, zeile.zeit) });

	let typ = $derived(TYPEN.find((eintrag) => eintrag.wert === stand.typ));
	let art = $derived(stand.terminArt === 'monat' ? 'monat' : 'datum');
	// Der Freitag der Woche, wenn die Präsenzpflicht für die ganze Woche gilt, sonst ''
	let wochenFreitag = $derived(
		istGanzeWoche({ ...stand, terminArt: art, wochenDatum: zeile.wochenDatum })
			? arbeitswoche(zeile.wochenDatum)[4]
			: ''
	);
	let termin = $derived.by(() => {
		if (wochenFreitag) return `ganze Woche · ${formatiereWoche(wochenFreitag)}`;
		if (art === 'monat') return formatiereDatum(`${stand.jahr}-${stand.monat}`) || 'Ohne Datum';
		if (stand.datum === '') return 'Ohne Datum';
		const datum = formatiereDatum(stand.datum);
		return stand.zeit ? `${datum}, ${stand.zeit}` : datum;
	});
	// Ausgeblendet wird erst mit JavaScript: Ohne liesse sich sonst nach einem Typwechsel nichts eintragen
	let mitJs = $state(false);
	$effect(() => {
		mitJs = true;
	});

	let passfail = $derived(istBewertbar(stand.typ) && stand.bewertung === 'passfail');

	// Wie das Datum gerade ist: '' bei offenem Termin. Die gemeinsame Frist der Übungen ändert es.
	let datumImFeld = $derived(
		art === 'monat'
			? stand.jahr && stand.monat
				? `${stand.jahr}-${stand.monat}`
				: ''
			: stand.datum
	);
	const heute = heuteZuerich();
	let vergangen = $derived.by(() => {
		const frist = wochenFreitag || datumImFeld;
		return frist !== '' && fristDatum(frist) < heute;
	});

	// «Ohne Datum» und «Vergangenheit» folgen den Feldern, die übrigen Gründe stehen fest
	const ausDenFeldern = [OHNE_DATUM, VERGANGEN];
	let gruende = $derived([
		...zeile.gruende.filter((grund) => !ausDenFeldern.includes(grund)),
		...(vergangen ? [VERGANGEN] : []),
		...(termin === 'Ohne Datum' ? [OHNE_DATUM] : [])
	]);

	// Wer Datum oder Uhrzeit einer Übung selbst ändert, nimmt sie von der gemeinsamen Frist aus (D67)
	// svelte-ignore state_referenced_locally
	let einzeln = $state(zeile.einzeln === true);
	const TERMIN_FELDER = ['terminArt', 'datum', 'zeit', 'monat', 'jahr'];

	// Zugeklappt höchstens ein Etikett, das Wichtigste zuerst. «Ohne Datum» steht schon beim Datum.
	let etikett = $derived.by(() => {
		if (hatFehler) return { text: 'Fehler', variante: 'ueberfaellig' };
		const kurz = [
			[zeile.duplikat, 'Schon vorhanden'],
			[zeile.vielleicht, 'Vielleicht vorhanden'],
			[zeile.doppelt, 'Doppelt'],
			[einzeln && stand.typ === 'uebung', 'einzeln geändert', 'tief'],
			[vergangen, 'Vergangen'],
			[zeile.unsicher, 'Unsicher']
		].find(([trifft]) => trifft);
		return kurz ? { text: kurz[1], variante: kurz[2] ?? 'mittel' } : null;
	});

	// Die Feldnamen heissen «feld-nummer»
	function eingabe(ereignis) {
		const { name, value } = ereignis.target;
		const feld = name.slice(0, -`-${nummer}`.length);
		stand[feld] = value;
		// CustomEvent kommt von der Leiste «Abgabe jeweils», alles andere vom Menschen
		const selbst = !(ereignis instanceof CustomEvent);
		// Bei jedem Typ: Der Typ kann auch erst nachher auf «Übung» wechseln
		if (selbst && TERMIN_FELDER.includes(feld)) einzeln = true;
	}
</script>

<div class="zeile">
	<label class="haken">
		<input type="checkbox" name="uebernehmen-{nummer}" bind:checked={angekreuzt} />
		<span class="nur-screenreader">«{stand.titel}» übernehmen</span>
	</label>

	<details bind:open={offen} oninput={eingabe}>
		<summary>
			<span class="symbol"><Icon name={typ?.icon ?? ''} groesse={18} /></span>
			<span class="nur-screenreader">{typ?.label}:</span>
			<span class="titel">{stand.titel || 'Ohne Titel'}</span>
			{#if etikett}
				<Badge variante={etikett.variante}>{etikett.text}</Badge>
			{/if}
			<span class="termin">{termin}{passfail ? ' · Pass/Fail' : ''}</span>
		</summary>

		<div class="inhalt">
			<div class="felder">
				<Feld
					name="titel-{nummer}"
					label="Titel"
					required
					wert={zeile.titel}
					fehler={fehler.titel}
				/>
				<AuswahlFeld
					name="typ-{nummer}"
					label="Typ"
					optionen={TYPEN}
					wert={zeile.typ}
					fehler={fehler.typ}
				/>
			</div>

			<TerminFelder
				suffix="-{nummer}"
				werte={zeile}
				{fehler}
				aktiv={angekreuzt}
				onunvollstaendig={() => {
					offen = true;
					onunvollstaendig?.();
				}}
			/>
			{#if wochenFreitag}
				<p class="info">Ohne Datum gilt die ganze Woche, ohne Uhrzeit.</p>
			{:else if zeile.wochenDatum && art === 'datum' && stand.datum === zeile.wochenDatum}
				<p class="info">Datum aus der Woche abgeleitet</p>
			{/if}
			<Feld name="ort-{nummer}" label="Ort" wert={zeile.ort} fehler={fehler.ort} />
			<div hidden={mitJs && !istBewertbar(stand.typ)}>
				<SegmentAuswahl
					name="bewertung-{nummer}"
					legende="Bewertung"
					optionen={BEWERTUNGEN}
					wert={zeile.bewertung}
					fehler={fehler.bewertung}
				/>
			</div>

			{#if zeile.hinweis}
				<p class="info">Hinweis: {zeile.hinweis}</p>
			{/if}
			{#each gruende as grund (grund)}
				<p class="info">{grund}</p>
			{/each}
		</div>
	</details>

	<!-- Damit nach einem Fehler alles wieder gleich angezeigt werden kann -->
	<input type="hidden" name="unsicher-{nummer}" value={zeile.unsicher} />
	<input type="hidden" name="duplikat-{nummer}" value={zeile.duplikat} />
	<input type="hidden" name="hinweis-{nummer}" value={zeile.hinweis} />
	<input type="hidden" name="wochenDatum-{nummer}" value={zeile.wochenDatum} />
	<input type="hidden" name="einzeln-{nummer}" value={einzeln} />
</div>

<style>
	.zeile {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		column-gap: var(--abstand-2);
		align-items: start;
	}

	.haken {
		display: flex;
		justify-content: center;
		align-items: center;
		width: 44px;
		height: 56px;
		cursor: pointer;
	}

	.haken input {
		width: 18px;
		height: 18px;
		margin: 0;
		accent-color: var(--farbe-akzent);
	}

	summary {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--abstand-1) var(--abstand-3);
		min-height: 56px;
		padding: var(--abstand-2) 0;
		list-style: none;
		cursor: pointer;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	.symbol {
		display: flex;
		color: var(--farbe-text-gedaempft);
	}

	.titel {
		flex: 1 1 140px;
		min-width: 0;
		font-weight: 500;
		overflow-wrap: anywhere;
	}

	.termin {
		margin-left: auto;
		color: var(--farbe-text-gedaempft);
		font-size: 13px;
	}

	.inhalt {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-4);
		padding: var(--abstand-2) 0 var(--abstand-6);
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

		/* Auf dem Handy steht der Termin unter dem Titel */
		.termin {
			flex-basis: 100%;
			margin-left: 0;
		}
	}
</style>
