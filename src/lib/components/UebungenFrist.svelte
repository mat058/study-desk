<!--
	Gemeinsame Frist der Übungen in der Import-Vorschau (10l): «Abgabe jeweils: Tag, Uhrzeit, Woche».
	Die Leiste speichert selbst nichts, sie füllt nur die Felder der Zeilen (ImportListe). Die drei Felder
	gehen trotzdem mit dem Formular mit, damit sie nach einer Fehlermeldung stehen bleiben (leseFrist).
-->
<script>
	import { tick } from 'svelte';
	import Feld from '#lib/components/Feld.svelte';
	import AuswahlFeld from '#lib/components/AuswahlFeld.svelte';
	import { WOCHENTAGE } from '#lib/datum.js';

	// frist: { wochentag, zeit, wochenSpaeter }; onaendern(name, wert) bei einer Eingabe
	let { frist, onaendern } = $props();

	const tagOptionen = WOCHENTAGE.map(({ wert, label }) => ({ wert: String(wert), label }));
	const wochenOptionen = [
		{ wert: '0', label: 'gleiche Woche' },
		{ wert: '1', label: 'nächste Woche' }
	];

	// Eine halb getippte Uhrzeit meldet der Browser als leer. Ohne Halt würde daraus still 23:59 (D51).
	let halb = $state(false);

	function uhrzeit(ereignis) {
		halb = false;
		// Solange sie unvollständig ist, bleiben die Zeilen, wie sie sind
		if (!ereignis.currentTarget.validity.badInput) onaendern('zeit', ereignis.currentTarget.value);
	}

	// Hängt sich an das umgebende Formular, wie in TerminFelder («capture»: vor dem Handler der Seite)
	function haltBeiHalberEingabe(element) {
		const formular = element.closest('form');
		function beimSenden(ereignis) {
			// «PDFs lesen» ersetzt die Liste samt Leiste und darf durch
			if (ereignis.submitter?.getAttribute('formaction') === '?/lesen') return;
			const feld = element.querySelector('input[type="time"]');
			halb = feld.validity.badInput;
			if (!halb) return;
			ereignis.preventDefault();
			tick().then(() => feld.focus());
		}
		formular.addEventListener('submit', beimSenden, true);
		return () => formular.removeEventListener('submit', beimSenden, true);
	}

	// Enter im Uhrzeit-Feld würde sonst das ganze Formular absenden und alles speichern
	function haltEnter(ereignis) {
		if (ereignis.key === 'Enter') ereignis.preventDefault();
	}
</script>

<fieldset {@attach haltBeiHalberEingabe}>
	<legend>Abgabe der Übungen jeweils</legend>
	<div class="felder">
		<AuswahlFeld
			name="frist-wochentag"
			label="Wochentag"
			optionen={tagOptionen}
			wert={String(frist.wochentag)}
			onchange={(ereignis) => onaendern('wochentag', Number(ereignis.currentTarget.value))}
		/>
		<Feld
			name="frist-zeit"
			label="Uhrzeit"
			type="time"
			wert={frist.zeit}
			fehler={halb ? 'Uhrzeit ist unvollständig. Ergänzen oder ganz leeren.' : ''}
			oninput={uhrzeit}
			onkeydown={haltEnter}
		/>
		<AuswahlFeld
			name="frist-woche"
			label="Woche"
			optionen={wochenOptionen}
			wert={String(frist.wochenSpaeter)}
			onchange={(ereignis) => onaendern('wochenSpaeter', Number(ereignis.currentTarget.value))}
		/>
	</div>
	<p>Gilt für Daten, die aus einer Woche abgeleitet sind. Ohne Uhrzeit zählt 23:59.</p>
</fieldset>

<style>
	fieldset {
		min-width: 0;
		margin: 0;
		padding: var(--abstand-3) 0;
		border: none;
		border-top: 1px solid var(--farbe-rand);
	}

	legend {
		float: left;
		width: 100%;
		margin-bottom: var(--abstand-2);
		padding: 0;
		font-weight: 500;
	}

	.felder {
		clear: left;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--abstand-3);
		align-items: start;
	}

	p {
		margin-top: var(--abstand-2);
		color: var(--farbe-text-gedaempft);
		font-size: 13px;
	}

	@media (max-width: 479px) {
		.felder {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
