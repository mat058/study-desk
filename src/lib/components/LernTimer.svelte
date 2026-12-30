<!--
	Lern-Timer (Mockup M11, US-33). Start, Pause und Stopp sind normale Formulare und gehen ohne
	JavaScript; nur die laufende Anzeige braucht es. Der Start steht in der Datenbank, die Dauer
	rechnet der Server, der Browser zählt nur mit.
	timer: null oder { id, modul, ms, laeuft, seit, korrektur }.
-->
<script>
	import AuswahlFeld from '#lib/components/AuswahlFeld.svelte';
	import Feld from '#lib/components/Feld.svelte';
	import Button from '#lib/components/Button.svelte';
	import Meldung from '#lib/components/Meldung.svelte';
	import { uhrText } from '#lib/lernzeit.js';

	let { timer, modulOptionen, fehler = {}, werte = undefined, meldung = '' } = $props();

	// Seit dem Laden der Seite vergangen. Gemessen wird nur die Differenz, so spielt eine falsch
	// gestellte Uhr im Gerät keine Rolle. Die zurückgegebene Funktion stoppt den Takt, wenn sich der
	// Timer ändert oder die Seite verlassen wird.
	let vergangen = $state(0);
	$effect(() => {
		vergangen = 0;
		if (!timer?.laeuft) return;
		const geladen = Date.now();
		const takt = setInterval(() => (vergangen = Date.now() - geladen), 500);
		return () => clearInterval(takt);
	});
</script>

<section class="karte" aria-labelledby="timer-titel">
	<h2 id="timer-titel">Timer</h2>
	{#if meldung}<Meldung>{meldung}</Meldung>{/if}

	{#if timer}
		<p class="modul">{timer.modul}</p>
		<!-- Ohne aria-live: Ein Screenreader läse sonst jede Sekunde vor -->
		<p class="uhr" role="timer">{uhrText(timer.ms + vergangen)}</p>

		{#if timer.korrektur}
			<p class="text">Der Timer läuft sehr lange. Wie lange hast du wirklich gelernt?</p>
			<form method="POST" action="?/stopp" novalidate>
				<input type="hidden" name="timerId" value={timer.id} />
				<div class="dauer">
					<Feld
						name="stunden"
						label="Stunden"
						inputmode="numeric"
						wert={werte?.stunden ?? timer.korrektur.stunden}
						fehler={fehler.stunden}
					/>
					<Feld
						name="minuten"
						label="Minuten"
						inputmode="numeric"
						wert={werte?.minuten ?? timer.korrektur.minuten}
						fehler={fehler.minuten}
					/>
				</div>
				<Button breit>Speichern</Button>
			</form>
			<form method="POST" action="?/verwerfen">
				<input type="hidden" name="timerId" value={timer.id} />
				<Button variante="gefahr" breit>Verwerfen</Button>
			</form>
		{:else}
			<div class="knoepfe">
				<form method="POST" action="?/stopp" class="stopp">
					<input type="hidden" name="timerId" value={timer.id} />
					<Button breit>Stopp & speichern</Button>
				</form>
				<form method="POST" action={timer.laeuft ? '?/pause' : '?/weiter'}>
					<input type="hidden" name="timerId" value={timer.id} />
					<button class="zweitrangig">{timer.laeuft ? 'Pause' : 'Weiter'}</button>
				</form>
			</div>
			<p class="text">
				{timer.laeuft ? `Läuft seit ${timer.seit}` : `Pausiert, gestartet um ${timer.seit}`} – wird beim
				Stoppen als Session gespeichert.
			</p>
		{/if}
	{:else if modulOptionen.length > 0}
		<form method="POST" action="?/start">
			<AuswahlFeld
				name="moduleId"
				label="Modul"
				optionen={modulOptionen}
				fehler={fehler.moduleId}
			/>
			<p class="uhr">00:00:00</p>
			<Button breit>Start</Button>
		</form>
	{:else}
		<p class="text">Für den Timer braucht es ein Modul im laufenden Semester.</p>
	{/if}
</section>

<style>
	.karte,
	form {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-3);
	}

	.karte {
		padding: var(--abstand-4);
		border: 1px solid transparent;
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
	}

	h2 {
		font-size: 16px;
	}

	.modul {
		font-weight: 500;
		overflow-wrap: anywhere;
	}

	.uhr {
		padding: var(--abstand-3);
		border-radius: var(--radius-feld);
		background: var(--farbe-flaeche);
		font-size: 40px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		text-align: center;
	}

	.text {
		color: var(--farbe-text-gedaempft);
		font-size: 12px;
	}

	.knoepfe {
		display: flex;
		gap: var(--abstand-2);
	}

	.stopp {
		flex: 1;
	}

	.dauer {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--abstand-3);
	}

	.dauer :global(input) {
		width: 100%;
		min-width: 0;
	}

	.zweitrangig {
		padding: var(--knopf-polster) var(--abstand-4);
		border: 1px solid var(--farbe-feldrand);
		border-radius: var(--radius-knopf);
		background: var(--farbe-karte);
		font-weight: 500;
		cursor: pointer;
	}
</style>
