<!-- Nachgetragenes Modul bearbeiten und löschen (US-31) -->
<script>
	import Feld from '#lib/components/Feld.svelte';
	import AuswahlFeld from '#lib/components/AuswahlFeld.svelte';
	import Button from '#lib/components/Button.svelte';
	import Rueckfrage from '#lib/components/Rueckfrage.svelte';
	import { formatiereZahl } from '#lib/noten.js';

	let { data, form } = $props();

	let werte = $derived(form?.werte ?? { ...data.modul, note: formatiereZahl(data.modul.note) });
	let fehler = $derived(form?.fehler ?? {});
</script>

<svelte:head>
	<title>{data.modul.name} bearbeiten · StudyDesk</title>
</svelte:head>

<div class="formularseite">
	<h1>Nachgetragenes Modul bearbeiten</h1>

	<form method="POST" action="?/speichern" novalidate class="karte">
		<Feld
			name="name"
			label="Name"
			required
			maxlength="100"
			wert={werte.name}
			fehler={fehler.name}
		/>
		<div class="zeile">
			<AuswahlFeld
				name="semester"
				label="Semester"
				required
				optionen={data.semesterOptionen.map((s) => ({ wert: s, label: s }))}
				wert={werte.semester}
				fehler={fehler.semester}
			/>
			<Feld
				name="ects"
				label="ECTS"
				required
				inputmode="numeric"
				wert={werte.ects}
				fehler={fehler.ects}
			/>
			<Feld
				name="note"
				label="Note"
				required
				inputmode="decimal"
				wert={werte.note}
				fehler={fehler.note}
			/>
		</div>
		<div class="knoepfe">
			<a class="abbrechen" href="/noten?semester={data.modul.semester}">Abbrechen</a>
			<Button>Modul speichern</Button>
		</div>
	</form>

	<section class="gefahr">
		<h2>Modul löschen</h2>
		<p>Die Note fällt aus allen Schnitten heraus.</p>
		<Rueckfrage
			triggerText="Modul löschen"
			titel="«{data.modul.name}» löschen?"
			text="Die Note fällt aus allen Schnitten heraus. Das kann nicht rückgängig gemacht werden."
			aktion="?/loeschen"
		/>
	</section>
</div>

<style>
	.karte,
	.gefahr {
		margin-top: var(--abstand-6);
		padding: var(--abstand-6);
		border: 1px solid transparent;
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
	}

	.karte {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-4);
	}

	.zeile {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		align-items: start;
		gap: var(--abstand-4);
	}

	.knoepfe {
		display: flex;
		justify-content: flex-end;
		align-items: center;
		gap: var(--abstand-3);
	}

	.abbrechen {
		padding: var(--knopf-polster) var(--abstand-4);
		border: 1px solid var(--farbe-feldrand);
		border-radius: var(--radius-knopf);
		color: var(--farbe-text);
		text-decoration: none;
	}

	.gefahr {
		border-color: var(--farbe-fehler);
	}

	.gefahr p {
		margin: var(--abstand-2) 0 var(--abstand-4);
		color: var(--farbe-text-gedaempft);
	}

	@media (max-width: 767px) {
		.zeile {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
