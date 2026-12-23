<!--
	«Wann?» eines Termins (D49, D51): Datum | Nur Monat, mit den passenden Feldern. Alles leer heisst
	«Termin offen», Pflicht ist nichts davon.
	Gemeinsam für das Termin-Formular und die Import-Vorschau; dort hängt `suffix` die Zeilennummer an
	die Feldnamen (terminArt-0, datum-0 …), damit jede Zeile ihre eigene Radio-Gruppe hat.
	Erst mit JavaScript (mitJs) werden die nicht gewählten Felder ausgeblendet und gesperrt: Gesperrte
	schickt der Browser nicht, das Getippte bleibt aber stehen. Ohne JavaScript sind alle sichtbar und
	der Server richtet sich nach «terminArt» (pruefeAbgabe).
	Ein halb getipptes Datum schickt der Browser als leer. Damit daraus nicht still «Termin offen» wird,
	hält das Formular an und meldet es beim Feld (nur mit JavaScript erkennbar, D51).
	Kein <input type="month">: Safari und Firefox haben auf dem Desktop keine Auswahl dafür.
-->
<script>
	import { tick } from 'svelte';
	import Feld from '#lib/components/Feld.svelte';
	import AuswahlFeld from '#lib/components/AuswahlFeld.svelte';
	import SegmentAuswahl from '#lib/components/SegmentAuswahl.svelte';
	import { MONATE, terminArt, zeitFuersFeld, heuteZuerich } from '#lib/datum.js';

	// aktiv: false bei nicht angekreuzten Import-Zeilen, die nichts anhalten sollen.
	// onunvollstaendig: damit die Import-Zeile aufklappt, bevor der Fokus auf das Feld springt
	let { suffix = '', werte = {}, fehler = {}, aktiv = true, onunvollstaendig } = $props();

	const ARTEN = [
		{ wert: 'datum', label: 'Datum' },
		{ wert: 'monat', label: 'Nur Monat' }
	];

	// Ein gespeicherter offener Termin öffnet mit «Datum» und leerem Feld
	// svelte-ignore state_referenced_locally
	let art = $state(werte.terminArt === 'monat' ? 'monat' : 'datum');
	let halb = $state({ datum: false, zeit: false });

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
	let jahrOptionen = $derived(jahreZurAuswahl(jahr));

	function jahreZurAuswahl(gespeichert) {
		const jahre = [];
		for (let n = -1; n <= 4; n++) jahre.push(String(diesesJahr + n));
		if (gespeichert && !jahre.includes(gespeichert)) jahre.push(gespeichert);
		jahre.sort();
		return [{ wert: '', label: 'Jahr wählen' }, ...jahre.map((wert) => ({ wert, label: wert }))];
	}

	// Hängt sich an das umgebende Formular. «capture», damit dieser Handler vor dem der Seite läuft und
	// die Seite an `defaultPrevented` sieht, dass nicht gesendet wird.
	function haltBeiHalberEingabe(element) {
		const formular = element.closest('form');
		function beimSenden(ereignis) {
			// badInput: etwas ist getippt, ergibt aber keinen gültigen Wert
			const unvollstaendig = (typ) => {
				const feld = element.querySelector(`input[type="${typ}"]`);
				return aktiv && !feld.disabled && feld.validity.badInput;
			};
			halb = { datum: unvollstaendig('date'), zeit: unvollstaendig('time') };
			if (!halb.datum && !halb.zeit) return;
			ereignis.preventDefault();
			onunvollstaendig?.();
			tick().then(() => formular.querySelector('[aria-invalid="true"]')?.focus());
		}
		formular.addEventListener('submit', beimSenden, true);
		return () => formular.removeEventListener('submit', beimSenden, true);
	}
</script>

<div class="termin" {@attach haltBeiHalberEingabe}>
	<SegmentAuswahl
		name="terminArt{suffix}"
		legende="Wann?"
		optionen={ARTEN}
		wert={art}
		fehler={fehler.terminArt}
		onchange={(ereignis) => (art = ereignis.currentTarget.value)}
	/>

	<div class="zeile" hidden={mitJs && art !== 'datum'}>
		<Feld
			name="datum{suffix}"
			label="Datum"
			type="date"
			disabled={mitJs && art !== 'datum'}
			wert={terminArt(werte.datum) === 'datum' ? werte.datum : ''}
			fehler={halb.datum ? 'Datum ist unvollständig. Ergänzen oder ganz leeren.' : fehler.datum}
			oninput={() => (halb.datum = false)}
		/>
		<Feld
			name="zeit{suffix}"
			label="Uhrzeit"
			type="time"
			disabled={mitJs && art !== 'datum'}
			wert={zeitFuersFeld(werte.typ, werte.zeit)}
			fehler={halb.zeit ? 'Uhrzeit ist unvollständig. Ergänzen oder ganz leeren.' : fehler.zeit}
			oninput={() => (halb.zeit = false)}
		/>
	</div>

	<div class="zeile" hidden={mitJs && art !== 'monat'}>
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
