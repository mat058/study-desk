<!-- Frühere Semester nachtragen (Mockup M21, US-31) -->
<script>
	import { onMount, tick } from 'svelte';
	import NachtragZeile from '#lib/components/NachtragZeile.svelte';
	import AuswahlFeld from '#lib/components/AuswahlFeld.svelte';
	import Button from '#lib/components/Button.svelte';
	import Meldung from '#lib/components/Meldung.svelte';
	import {
		MAX_NACHTRAG,
		schnitt,
		minuscredits,
		formatiereSchnitt,
		formatiereZahl
	} from '#lib/noten.js';
	import { alsEcts, alsNote } from '#lib/validierung.js';

	// Ohne JavaScript acht feste Zeilen, mit JavaScript vier und «+ Weiteres Modul»
	const ZEILEN_OHNE_JS = 8;
	const ZEILEN_MIT_JS = 4;

	let { data, form } = $props();

	let werte = $derived(form?.werte ?? data.werte);
	let fehler = $derived(form?.fehler ?? {});

	let naechsterSchluessel = 0;

	// Eine Zeile merkt sich ihre Fehler selbst. So wandern sie mit, wenn man eine Zeile darüber
	// entfernt; der Server nummeriert sie nach der Position (name-0, note-1 …).
	function neueZeile(werte = {}, fehlerVomServer = {}, position = -1) {
		return {
			key: naechsterSchluessel++,
			name: werte.name ?? '',
			ects: String(werte.ects ?? ''),
			note: String(werte.note ?? ''),
			fehler: {
				name: fehlerVomServer[`name-${position}`],
				ects: fehlerVomServer[`ects-${position}`],
				note: fehlerVomServer[`note-${position}`]
			}
		};
	}

	function startZeilen(eingaben, fehlerVomServer) {
		const liste = [];
		for (let i = 0; i < Math.max(ZEILEN_OHNE_JS, eingaben.length); i++) {
			liste.push(neueZeile(eingaben[i], fehlerVomServer, i));
		}
		return liste;
	}

	// Nur der Startwert: Danach gehören die Zeilen der Seite
	// svelte-ignore state_referenced_locally
	let zeilen = $state(startZeilen(werte.zeilen, fehler));
	// svelte-ignore state_referenced_locally
	let semester = $state(werte.semester);

	let mitJs = $state(false);
	// onMount läuft genau einmal. Ein $effect würde auf `zeilen` reagieren und jede neu
	// hinzugefügte leere Zeile gleich wieder abschneiden.
	onMount(() => {
		mitJs = true;
		// Überzählige leere Zeilen weg, aber immer eine freie am Ende behalten
		const letzte = zeilen.findLastIndex((z) => z.name || z.ects || z.note);
		zeilen.length = Math.min(zeilen.length, Math.max(ZEILEN_MIT_JS, letzte + 2));
	});

	// Laufende Zusammenfassung aus den vollständigen Zeilen, mit denselben Regeln wie der Server
	let gueltige = $derived(
		zeilen
			.map((z) => ({
				ects: alsEcts(z.ects.trim()),
				note: alsNote(z.note.trim()),
				name: z.name.trim()
			}))
			.filter((z) => z.name && z.ects !== null && z.note !== null)
	);
	let ects = $derived(gueltige.reduce((summe, z) => summe + z.ects, 0));
	let knopf = $derived(
		mitJs && gueltige.length > 0
			? `${gueltige.length} ${gueltige.length === 1 ? 'Modul' : 'Module'} speichern`
			: 'Module speichern'
	);

	// Der Fokus folgt der Aktion, sonst ginge er für Tastatur und Screenreader verloren.
	// tick() wartet, bis die Zeile im Dokument steht bzw. daraus entfernt ist.
	async function fokussiereName(index) {
		await tick();
		document.getElementById(`name-${index}`)?.focus();
	}

	function weitereZeile() {
		zeilen.push(neueZeile());
		fokussiereName(zeilen.length - 1);
	}

	function entferne(index) {
		zeilen.splice(index, 1);
		fokussiereName(Math.min(index, zeilen.length - 1));
	}

	// Läuft beim Einfügen des Formulars ({@attach}). Nach einer Ablehnung steht der Fokus beim ersten fehlerhaften Feld
	function fokussiereFehler(element) {
		element.querySelector('[aria-invalid="true"]')?.focus();
	}
</script>

<svelte:head>
	<title>Frühere Semester nachtragen · StudyDesk</title>
</svelte:head>

<div class="formularseite">
	<h1>Frühere Semester nachtragen</h1>
	<p class="unterzeile">Modul, ECTS und Endnote genügen. Termine brauchst du keine.</p>

	<form method="POST" action="?/speichern" novalidate class="karte" {@attach fokussiereFehler}>
		{#if form?.meldung}
			<Meldung>{form.meldung}</Meldung>
		{/if}

		<div class="kopf">
			<!-- onchange, damit die Zusammenfassung dem gewählten Semester folgt -->
			<AuswahlFeld
				name="semester"
				label="Semester"
				optionen={data.semesterOptionen.map((s) => ({ wert: s, label: s }))}
				wert={werte.semester}
				fehler={fehler.semester}
				onchange={(ereignis) => (semester = ereignis.currentTarget.value)}
			/>
			{#if data.frageAssessment}
				<AuswahlFeld
					name="assessmentBis"
					label="Assessment bis und mit"
					optionen={[
						{ wert: '', label: 'Noch offen' },
						...data.semesterOptionen.map((s) => ({ wert: s, label: s }))
					]}
					wert={werte.assessmentBis}
					fehler={fehler.assessmentBis}
				/>
			{/if}
		</div>

		<div class="spalten" aria-hidden="true">
			<span>Modul</span><span>ECTS</span><span>Note</span><span></span>
		</div>

		{#each zeilen as zeile, i (zeile.key)}
			<NachtragZeile
				index={i}
				bind:zeile={zeilen[i]}
				entfernbar={mitJs && zeilen.length > 1 && (zeile.name || zeile.ects || zeile.note) !== ''}
				onentfernen={() => entferne(i)}
			/>
		{/each}

		{#if mitJs && zeilen.length < MAX_NACHTRAG}
			<button type="button" class="weitere" onclick={weitereZeile}> + Weiteres Modul </button>
		{/if}

		{#if mitJs}
			<div class="summe" role="status">
				<strong>{semester}: Schnitt {formatiereSchnitt(schnitt(gueltige))}</strong>
				<span>
					{gueltige.length}
					{gueltige.length === 1 ? 'Modul' : 'Module'} · {ects} ECTS · {formatiereZahl(
						minuscredits(gueltige)
					)} Minuscredits
				</span>
			</div>
		{/if}

		<div class="knoepfe">
			<a class="abbrechen" href="/noten">Abbrechen</a>
			<Button>{knopf}</Button>
		</div>
	</form>
</div>

<style>
	.unterzeile {
		margin-top: var(--abstand-1);
		color: var(--farbe-text-gedaempft);
	}

	.karte {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-3);
		margin-top: var(--abstand-6);
		padding: var(--abstand-6);
		border: 1px solid transparent;
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
	}

	.kopf {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 200px));
		align-items: start;
		gap: var(--abstand-4);
		margin-bottom: var(--abstand-2);
	}

	/* Gleiche Spalten wie in NachtragZeile.svelte */
	.spalten {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 80px 90px 44px;
		gap: var(--abstand-3);
		font-size: 12px;
		font-weight: 600;
	}

	.weitere {
		align-self: flex-start;
		min-height: 44px;
		padding: 0;
		border: none;
		background: none;
		color: var(--farbe-akzent-dunkel);
		cursor: pointer;
	}

	.weitere:hover {
		text-decoration: underline;
	}

	.summe {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--abstand-2);
		padding: var(--abstand-3) var(--abstand-4);
		border-radius: var(--radius-feld);
		background: var(--farbe-erfolg-bg);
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

	@media (max-width: 559px) {
		.spalten {
			display: none;
		}

		.kopf {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media (max-width: 479px) {
		.karte {
			padding: var(--abstand-4) var(--abstand-3);
		}
	}
</style>
