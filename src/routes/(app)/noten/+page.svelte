<!-- Noten: Gesamtschnitt über alle Semester (Mockup M20, US-31/US-32) -->
<script>
	import KpiKarte from '#lib/components/KpiKarte.svelte';
	import NotenSemester from '#lib/components/NotenSemester.svelte';
	import LeerZustand from '#lib/components/LeerZustand.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import {
		ECTS_TOTAL,
		PHASEN,
		formatiereSchnitt,
		formatiereZahl,
		formatierePunkte
	} from '#lib/noten.js';

	// form: Antwort der Action «note» nach einem Fehler – { id, fehler, werte }
	let { data, form } = $props();

	let bearbeiten = $derived(form?.id ?? data.bearbeiten);
	let gesamt = $derived(data.gesamt);
	let neustes = $derived(data.neustesMitNote);
	let minus = $derived(data.minus);
	let ueber = $derived(minus.wert - minus.grenze);
	// Bei einer Grenze von 0 gäbe die Division NaN: dann ist der Balken leer oder voll
	let anteilMinus = $derived(
		minus.grenze > 0 ? Math.min(1, minus.wert / minus.grenze) : Math.sign(minus.wert)
	);
	// Ohne Note in der laufenden Phase gibt es nichts zu zeigen
	let punkteZeile = $derived(
		data.notenpunkte.noetig > 0
			? `Notenpunkte ${PHASEN[data.notenpunkte.phase].label}: ${formatierePunkte(data.notenpunkte.erreicht)} von mind. ${data.notenpunkte.noetig}`
			: ''
	);

	// Offen ist die Karte mit der bearbeiteten Zeile, sonst die gemerkte, sonst die neuste
	let offenesSemester = $derived(
		data.semester.find((s) => s.module.some((m) => m._id === bearbeiten))?.semester ??
			data.offen ??
			data.semester[0]?.semester
	);

	// Die Trennzeile steht über dem neusten Semester, das noch zum Assessment gehört
	let trennzeileVor = $derived(data.semester.findIndex((s) => s.phase === 'assessment'));
</script>

<svelte:head>
	<title>Noten · StudyDesk</title>
</svelte:head>

<header>
	<div>
		<h1>Noten</h1>
		<p class="unterzeile">Schnitt nach ECTS gewichtet · Notenpunkte = Note × ECTS</p>
	</div>
	<a class="button" href="/noten/nachtragen">+ Frühere Semester</a>
</header>

{#snippet trennzeile()}
	{#if data.assessmentAbgeschlossen}
		{@const a = data.assessmentAbgeschlossen}
		<div class="trennzeile" class:erfuellt={a.wert <= a.grenze}>
			<p>
				{#if a.wert <= a.grenze}<Icon name="circle-check" />{/if}
				<strong>Assessment abgeschlossen</strong>
			</p>
			<p>
				{formatiereZahl(a.wert)} von {formatierePunkte(a.grenze)} Minuscredits gebraucht{a.wert >
				a.grenze
					? `, ${formatiereZahl(a.wert - a.grenze)} über der Grenze`
					: ''} · im Hauptstudium zählt es wieder ab 0
			</p>
		</div>
	{/if}
{/snippet}

{#if data.semester.length === 0}
	<LeerZustand
		titel="Noch keine Noten"
		text="Lege ein Modul an oder trage oben deine früheren Semester mit ECTS und Note je Modul nach."
	>
		{#snippet aktion()}
			<a href="/module/neu">+ Modul anlegen</a>
		{/snippet}
	</LeerZustand>
{:else}
	<div class="kennzahlen">
		<KpiKarte
			titel="Gesamtschnitt"
			wert={formatiereSchnitt(gesamt.schnitt)}
			untertitel={gesamt.anzahlSemester === 0
				? 'noch keine Note'
				: `über ${gesamt.anzahlSemester} Semester`}
		/>
		<KpiKarte
			titel="Semester {neustes?.semester ?? data.laufend}"
			wert={formatiereSchnitt(neustes?.schnitt ?? null)}
			untertitel={neustes
				? `${neustes.anzahlBenotet} von ${neustes.module.length} Modulen mit Note`
				: 'noch keine Note'}
		/>
		<KpiKarte
			titel="ECTS mit Note"
			wert={gesamt.ects}
			von="/ {ECTS_TOTAL}"
			zusatz={punkteZeile}
			untertitel="{gesamt.ectsAssessment} Assessment · {gesamt.ectsHauptstudium} Hauptstudium"
		/>
		<KpiKarte
			titel="Minuscredits {PHASEN[minus.phase].label}"
			wert={formatiereZahl(minus.wert)}
			von="/ {formatierePunkte(minus.grenze)}"
			untertitel={ueber > 0
				? `${formatiereZahl(ueber)} über der Grenze`
				: `noch ${formatiereZahl(-ueber)} Reserve`}
			warnung={ueber > 0}
			anteil={anteilMinus}
			balken="bernstein"
		/>
	</div>

	<!-- Ergänzungen zum Mockup: Die Phase lässt sich auch ohne Nachtragen setzen, die Grenze ändern -->
	<div class="angaben">
		<details class="assessment" open={!!form?.fehler?.assessmentBis}>
			<summary>
				Assessment bis und mit <strong>{data.assessmentBis || 'noch offen'}</strong> · ändern
			</summary>
			<form method="POST" action="?/assessment">
				<label for="assessmentBis">Letztes Semester im Assessment</label>
				<select id="assessmentBis" name="assessmentBis">
					<option value="" selected={data.assessmentBis === ''}>Noch offen</option>
					{#each data.semesterOptionen as semester (semester)}
						<option value={semester} selected={semester === data.assessmentBis}>{semester}</option>
					{/each}
				</select>
				<button>Speichern</button>
				{#if form?.fehler?.assessmentBis}
					<p class="fehler">{form.fehler.assessmentBis}</p>
				{/if}
			</form>
		</details>
		<a href="/einstellungen#noten">Grenze ändern</a>
	</div>

	<div class="semester">
		{#each data.semester as eintrag, i (eintrag.semester)}
			{#if i === trennzeileVor}
				{@render trennzeile()}
			{/if}
			<NotenSemester
				{eintrag}
				offen={eintrag.semester === offenesSemester}
				{bearbeiten}
				fehler={form?.fehler?.note}
				eingabe={form?.werte?.note}
			/>
		{/each}
		<!-- Kein Assessment-Semester in der Liste (nichts nachgetragen): Zeile ans Ende -->
		{#if trennzeileVor === -1}
			{@render trennzeile()}
		{/if}
	</div>

	<p class="hinweis">
		Ob Assessment oder Studium bestanden sind, hängt von weiteren Bedingungen ab. Es gilt der
		Notenausweis der ZHAW.
	</p>
{/if}

<style>
	header {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: flex-start;
		gap: var(--abstand-4);
		margin-bottom: var(--abstand-6);
	}

	.unterzeile {
		margin-top: var(--abstand-1);
		color: var(--farbe-text-gedaempft);
	}

	.button {
		padding: var(--knopf-polster) var(--abstand-4);
		border-radius: var(--radius-klein);
		background: var(--farbe-akzent);
		color: var(--farbe-text-auf-akzent);
		font-weight: 500;
		text-decoration: none;
	}

	.button:hover {
		background: var(--farbe-akzent-dunkel);
	}

	.kennzahlen {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: var(--abstand-4);
		margin-bottom: var(--abstand-4);
	}

	.angaben {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: flex-start;
		column-gap: var(--abstand-4);
		margin-bottom: var(--abstand-4);
	}

	.angaben > a {
		padding: var(--abstand-2) 0;
	}

	.assessment {
		color: var(--farbe-text-gedaempft);
	}

	.assessment summary {
		padding: var(--abstand-2) 0;
		cursor: pointer;
	}

	.assessment form {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--abstand-3);
		padding: var(--abstand-2) 0;
	}

	.assessment select {
		padding: var(--abstand-2) var(--abstand-3);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-klein);
		background: var(--farbe-karte);
		color: var(--farbe-text);
	}

	.assessment button {
		padding: var(--knopf-polster) var(--abstand-4);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-klein);
		background: var(--farbe-karte);
		color: var(--farbe-text);
		cursor: pointer;
	}

	.fehler {
		flex-basis: 100%;
		color: var(--farbe-fehler);
		font-size: 12px;
	}

	.semester {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-4);
	}

	.trennzeile {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--abstand-2);
		padding: var(--abstand-3) var(--abstand-4);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-gross);
		background: var(--farbe-neutral-bg);
	}

	.trennzeile.erfuellt {
		border-color: var(--farbe-erfolg-bg);
		background: var(--farbe-erfolg-bg);
		color: var(--farbe-erfolg);
	}

	.trennzeile p {
		display: flex;
		align-items: center;
		gap: var(--abstand-2);
	}

	.hinweis {
		margin-top: var(--abstand-4);
		color: var(--farbe-text-gedaempft);
		font-size: 13px;
	}

	@media (max-width: 1100px) {
		.kennzahlen {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	@media (max-width: 767px) {
		.kennzahlen {
			gap: var(--abstand-3);
		}
	}
</style>
