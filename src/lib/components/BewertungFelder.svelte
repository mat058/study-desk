<!--
	Bewertung eines Termins (D51): Keine | Note | Pass/Fail, mit den passenden Feldern. Alles freiwillig.
	Gemeinsam für das Termin-Formular und die Import-Vorschau (ohne Note und Bestanden); dort hängt
	`suffix` die Zeilennummer an die Feldnamen.
	ohneErgebnis (Übungen, 10l): Das Feld «Ergebnis» ist ausgeblendet, wird aber mitgeschickt, damit ein
	früher gespeicherter Wert erhalten bleibt.
	Wie bei TerminFelder: Erst mit JavaScript werden unpassende Felder ausgeblendet und gesperrt. Ohne
	JavaScript sind alle sichtbar und der Server leert, was nicht passt (pruefeBewertung).
-->
<script>
	import Feld from '#lib/components/Feld.svelte';
	import AuswahlFeld from '#lib/components/AuswahlFeld.svelte';
	import SegmentAuswahl from '#lib/components/SegmentAuswahl.svelte';
	import { BEWERTUNGEN, BESTANDEN, bewertungVon } from '#lib/validierung.js';

	let {
		suffix = '',
		werte = {},
		fehler = {},
		mitErgebnis = false,
		ohneErgebnis = false
	} = $props();

	// svelte-ignore state_referenced_locally
	let art = $state(bewertungVon(werte));
	// svelte-ignore state_referenced_locally
	let gewichtung = $state(String(werte.gewichtung ?? ''));
	// svelte-ignore state_referenced_locally
	let note = $state(String(werte.note ?? ''));

	let mitJs = $state(false);
	$effect(() => {
		mitJs = true;
	});

	// Ein ausgefülltes Notenfeld wird nie gesperrt: Gesperrte Felder schickt der Browser nicht, die
	// Note ginge sonst still verloren. So meldet der Server «Zuerst Gewichtung eingeben».
	let noteGesperrt = $derived(mitJs && (art !== 'note' || (gewichtung === '' && note === '')));
</script>

<div class="bewertung">
	<SegmentAuswahl
		name="bewertung{suffix}"
		legende="Bewertung"
		optionen={BEWERTUNGEN}
		wert={art}
		fehler={fehler.bewertung}
		onchange={(ereignis) => (art = ereignis.currentTarget.value)}
	/>

	<div class="zeile" hidden={mitJs && art !== 'note'}>
		<Feld
			name="gewichtung{suffix}"
			label="Gewichtung in %"
			inputmode="numeric"
			disabled={mitJs && art !== 'note'}
			wert={werte.gewichtung}
			fehler={fehler.gewichtung}
			oninput={(ereignis) => (gewichtung = ereignis.currentTarget.value.trim())}
		/>
		{#if mitErgebnis}
			<Feld
				name="note{suffix}"
				label="Note"
				inputmode="decimal"
				disabled={noteGesperrt}
				placeholder={noteGesperrt ? 'Zuerst Gewichtung eingeben' : undefined}
				wert={werte.note}
				fehler={fehler.note}
				oninput={(ereignis) => (note = ereignis.currentTarget.value.trim())}
			/>
		{/if}
	</div>

	{#if mitErgebnis}
		<div class="zeile" hidden={ohneErgebnis || (mitJs && art !== 'passfail')}>
			<AuswahlFeld
				name="bestanden{suffix}"
				label="Ergebnis"
				optionen={BESTANDEN}
				wert={werte.bestanden ?? ''}
				fehler={fehler.bestanden}
				disabled={mitJs && art !== 'passfail'}
			/>
		</div>
	{/if}
</div>

<style>
	.bewertung {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-3);
		min-width: 0;
	}

	.zeile {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: var(--abstand-3);
		align-items: start;
	}

	/* display: grid würde das Attribut hidden überstimmen */
	.zeile[hidden] {
		display: none;
	}

	@media (max-width: 479px) {
		.zeile {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
