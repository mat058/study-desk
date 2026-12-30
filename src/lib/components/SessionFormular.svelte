<!--
	Formular für eine Lernsession, zum Nachtragen und Bearbeiten (US-34).
	werte: { moduleId, datum, stunden, minuten, notiz }; fehler: { feldname: 'Text' }.
	heute: Zürcher Datum, spätestes wählbares Datum (der Server prüft es auch).
-->
<script>
	import Feld from '#lib/components/Feld.svelte';
	import AuswahlFeld from '#lib/components/AuswahlFeld.svelte';
	import Button from '#lib/components/Button.svelte';

	let { werte, fehler = {}, modulOptionen, heute, action = '?/speichern' } = $props();
</script>

<form method="POST" {action} novalidate>
	<AuswahlFeld
		name="moduleId"
		label="Modul"
		required
		optionen={modulOptionen}
		wert={werte.moduleId}
		fehler={fehler.moduleId}
	/>
	<Feld
		name="datum"
		label="Datum"
		type="date"
		required
		max={heute}
		wert={werte.datum}
		fehler={fehler.datum}
	/>
	<div class="dauer">
		<Feld
			name="stunden"
			label="Stunden"
			inputmode="numeric"
			wert={werte.stunden}
			fehler={fehler.stunden}
		/>
		<Feld
			name="minuten"
			label="Minuten"
			inputmode="numeric"
			wert={werte.minuten}
			fehler={fehler.minuten}
		/>
	</div>
	<Feld name="notiz" label="Notiz" maxlength="200" wert={werte.notiz} fehler={fehler.notiz} />
	<div class="knoepfe">
		<Button>Speichern</Button>
		<a href="/lernzeit">Abbrechen</a>
	</div>
</form>

<style>
	form {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-4);
	}

	.dauer {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--abstand-4);
		align-items: start;
	}

	/* Zahlenfelder dürfen die Spalte nicht aufdrücken */
	.dauer :global(input) {
		width: 100%;
		min-width: 0;
	}

	.knoepfe {
		display: flex;
		align-items: center;
		gap: var(--abstand-4);
	}
</style>
