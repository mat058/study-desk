<!--
	«Wann?» eines Termins (D49): Genaues Datum | Nur Monat | Noch offen, mit den passenden Feldern.
	Gemeinsam für das Termin-Formular und die Import-Vorschau; dort hängt `suffix` die Zeilennummer an
	die Feldnamen (terminArt-0, datum-0 …), damit jede Zeile ihre eigene Radio-Gruppe hat.
	Erst mit JavaScript (mitJs) werden die nicht gewählten Felder ausgeblendet und gesperrt: Gesperrte
	schickt der Browser nicht, das Getippte bleibt aber stehen. Ohne JavaScript sind alle sichtbar und
	der Server richtet sich nach «terminArt» (pruefeAbgabe).
	Kein <input type="month">: Safari und Firefox haben auf dem Desktop keine Auswahl dafür.
-->
<script>
	import Feld from '#lib/components/Feld.svelte';
	import AuswahlFeld from '#lib/components/AuswahlFeld.svelte';
	import SegmentAuswahl from '#lib/components/SegmentAuswahl.svelte';
	import { MONATE, terminArt, heuteZuerich } from '#lib/datum.js';
	import { zeitNachTypwechsel } from '#lib/abgaben.js';

	// art und zeit gehören der Seite (bind:), weil sie vom Typ abhängen bzw. dort angezeigt werden
	let {
		suffix = '',
		werte = {},
		fehler = {},
		typ,
		art = $bindable(),
		zeit = $bindable(),
		oninput = undefined
	} = $props();

	const ARTEN = [
		{ wert: 'datum', label: 'Genaues Datum' },
		{ wert: 'monat', label: 'Nur Monat' },
		{ wert: 'offen', label: 'Noch offen' }
	];

	let mitJs = $state(false);
	$effect(() => {
		mitJs = true;
	});

	// Gespeichert ist nur `datum`; die beiden Dropdowns werden daraus gefüllt
	let istMonat = $derived(terminArt(werte.datum) === 'monat');
	let monat = $derived(werte.monat || (istMonat ? werte.datum.slice(5) : ''));
	let jahr = $derived(werte.jahr || (istMonat ? werte.datum.slice(0, 4) : ''));

	const diesesJahr = Number(heuteZuerich().slice(0, 4));
	const monatOptionen = [
		{ wert: '', label: 'Monat wählen' },
		...MONATE.map((label, i) => ({ wert: String(i + 1).padStart(2, '0'), label }))
	];
	// Vorjahr bis in vier Jahren, dazu das gespeicherte Jahr, sonst ginge es beim Bearbeiten verloren.
	// Nichts vorgewählt: Im Dezember läge «Mai» im laufenden Jahr sonst still in der Vergangenheit.
	let jahrOptionen = $derived([
		{ wert: '', label: 'Jahr wählen' },
		...[...new Set([jahr, ...[-1, 0, 1, 2, 3, 4].map((n) => String(diesesJahr + n))])]
			.filter((wert) => wert !== '')
			.sort()
			.map((wert) => ({ wert, label: wert }))
	]);

	function artGeaendert(ereignis) {
		art = ereignis.currentTarget.value;
		// Zurück beim genauen Datum wieder die übliche Standardzeit (ausser bei Prüfungen)
		if (art === 'datum') zeit = zeitNachTypwechsel(typ, zeit);
	}
</script>

<div class="termin">
	<SegmentAuswahl
		name="terminArt{suffix}"
		legende="Wann?"
		optionen={ARTEN}
		wert={art}
		fehler={fehler.terminArt}
		onchange={artGeaendert}
	/>

	<!-- Fehler muss man auch sehen, wenn die Felder ausgeblendet sind -->
	<div class="zeile" hidden={mitJs && art !== 'datum' && !fehler.datum && !fehler.zeit}>
		<Feld
			name="datum{suffix}"
			label="Datum"
			type="date"
			required
			disabled={mitJs && art !== 'datum'}
			wert={terminArt(werte.datum) === 'datum' ? werte.datum : ''}
			fehler={fehler.datum}
			{oninput}
		/>
		<Feld
			name="zeit{suffix}"
			label="Uhrzeit (freiwillig)"
			type="time"
			disabled={mitJs && art !== 'datum'}
			wert={zeit}
			fehler={fehler.zeit}
			oninput={(ereignis) => (zeit = ereignis.currentTarget.value)}
		/>
	</div>

	<div class="zeile" hidden={mitJs && art !== 'monat' && !fehler.monat}>
		<AuswahlFeld
			name="monat{suffix}"
			label="Monat"
			optionen={monatOptionen}
			wert={monat}
			fehler={fehler.monat}
			disabled={mitJs && art !== 'monat'}
		/>
		<AuswahlFeld
			name="jahr{suffix}"
			label="Jahr"
			optionen={jahrOptionen}
			wert={jahr}
			disabled={mitJs && art !== 'monat'}
		/>
	</div>
</div>

<style>
	.termin {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-3);
		min-width: 0;
	}

	.zeile {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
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
