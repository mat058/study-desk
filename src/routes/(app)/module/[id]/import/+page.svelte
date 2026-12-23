<!--
	Semesterprogramm importieren (10f, US-18 bis US-20, D47): zuerst PDF hochladen, dann die Vorschau
	prüfen. Beide Schritte sind normale Formulare und funktionieren auch ohne JavaScript.
-->
<script>
	import Button from '#lib/components/Button.svelte';
	import ImportZeile from '#lib/components/ImportZeile.svelte';
	import Meldung from '#lib/components/Meldung.svelte';
	import {
		IMPORT_MELDUNGEN,
		LIMIT_KONTO,
		MAX_PDF_BYTES,
		MAX_ZEILEN,
		angekreuztNachSammelKnopf
	} from '#lib/import.js';

	// form: Antwort der Actions – { zeilen, meldung } für die Vorschau oder { grund } bei einem Fehler
	let { data, form } = $props();

	let laedt = $state(false);
	let speichert = $state(false);
	let zuGross = $state(false);
	// Mit einer neuen Datei gilt die Meldung zur alten nicht mehr
	let neueDatei = $state(false);
	// «Alle / Keine auswählen» brauchen JavaScript, darum erscheinen die Knöpfe erst damit
	let mitJs = $state(false);
	$effect(() => {
		mitJs = true;
	});
	let liste;

	function waehleAlle(angekreuzt) {
		// Die Kästchen stehen in derselben Reihenfolge wie die Zeilen
		liste.querySelectorAll('input[name^="uebernehmen-"]').forEach((kasten, nummer) => {
			kasten.checked = angekreuztNachSammelKnopf(form.zeilen[nummer], angekreuzt, kasten.checked);
		});
	}

	let modulSeite = $derived(`/module/${data.modul._id}`);
	let grund = $derived.by(() => {
		if (zuGross) return 'zu-gross';
		if (form?.grund && !neueDatei) return form.grund;
		if (!data.verfuegbar) return 'nicht-verfuegbar';
		return data.uebrig === 0 ? 'limit-konto' : '';
	});

	// Netlify lehnt Anfragen über rund 4,5 MB selbst ab, bevor die Action läuft. Darum hier schon prüfen.
	function dateiGewaehlt(ereignis) {
		zuGross = (ereignis.currentTarget.files[0]?.size ?? 0) > MAX_PDF_BYTES;
		neueDatei = true;
	}
</script>

<svelte:head>
	<title>Semesterplan importieren · StudyDesk</title>
</svelte:head>

<!-- Kommt man mit «Zurück» wieder auf die Seite, sollen die Knöpfe nicht gesperrt bleiben -->
<svelte:window onpageshow={() => (laedt = speichert = false)} />

<a class="zurueck" href={modulSeite}>← {data.modul.name}</a>
<h1>Semesterplan importieren</h1>

{#if form?.zeilen?.length > 0}
	<p class="einleitung">
		{form.zeilen.length === 1 ? '1 Eintrag' : `${form.zeilen.length} Einträge`} für {data.modul
			.name} gefunden. Die KI kann sich irren: Vergleiche die Angaben mit dem PDF. Gespeichert wird nur,
		was angekreuzt ist. Lade die Seite nicht neu, sonst wird das PDF nochmals gelesen.
		{#if form.gekuerzt}Angezeigt werden nur die ersten {MAX_ZEILEN} Einträge.{/if}
	</p>

	<form
		method="POST"
		action="?/uebernehmen"
		novalidate
		onsubmit={(ereignis) => (speichert = !ereignis.defaultPrevented)}
	>
		{#if form.meldung}
			<Meldung>{form.meldung}</Meldung>
		{/if}
		<input type="hidden" name="anzahl" value={form.zeilen.length} />
		{#if mitJs}
			<div class="auswahl">
				<button type="button" onclick={() => waehleAlle(true)}>Alle auswählen</button>
				<button type="button" onclick={() => waehleAlle(false)}>Keine auswählen</button>
			</div>
		{/if}
		<ul bind:this={liste}>
			{#each form.zeilen as zeile, nummer (nummer)}
				<li><ImportZeile {zeile} {nummer} /></li>
			{/each}
		</ul>
		<div class="knoepfe">
			<a class="zweitrangig" href="{modulSeite}/import">Anderes PDF</a>
			<a class="zweitrangig" href={modulSeite}>Abbrechen</a>
			<!-- Gesperrt nach dem ersten Klick, sonst speichert ein Doppelklick alles doppelt -->
			<Button disabled={speichert}>Übernehmen</Button>
		</div>
	</form>
{:else}
	<div class="karte">
		<p>
			Lade das Semesterprogramm von {data.modul.name} als PDF hoch. StudyDesk sucht darin Termine: Abgaben,
			Prüfungen, Übungen und Präsentationen. Danach prüfst du die Liste, bevor etwas gespeichert wird.
		</p>

		{#if grund}
			<div>
				<Meldung>{IMPORT_MELDUNGEN[grund]}</Meldung>
				<p class="ausweg">
					<a href="/abgaben/neu?modul={data.modul._id}">Termin von Hand erfassen</a>
				</p>
			</div>
		{/if}

		{#if data.verfuegbar && data.uebrig > 0}
			<form
				method="POST"
				action="?/lesen"
				enctype="multipart/form-data"
				onsubmit={() => (laedt = true)}
			>
				<div class="datei">
					<label for="pdf">Semesterprogramm (PDF, höchstens 4 MB)</label>
					<input
						id="pdf"
						name="pdf"
						type="file"
						accept="application/pdf,.pdf"
						required
						aria-describedby="datenschutz"
						onchange={dateiGewaehlt}
					/>
				</div>
				<p class="hinweis" id="datenschutz">
					Das PDF wird zur Erkennung an Claude (Anthropic) gesendet und von StudyDesk nicht
					gespeichert. Lade keine vertraulichen Dokumente hoch.
				</p>
				<div class="knoepfe">
					<a class="zweitrangig" href={modulSeite}>Abbrechen</a>
					<Button disabled={laedt || zuGross}>{laedt ? 'PDF wird gelesen …' : 'PDF lesen'}</Button>
				</div>
				<!-- Der Bereich steht immer da, damit Screenreader die Änderung vorlesen -->
				<p class="hinweis" role="status">
					{laedt ? 'Das dauert bis zu 45 Sekunden. Bitte die Seite offen lassen.' : ''}
				</p>
			</form>
		{/if}

		{#if data.verfuegbar}
			<p class="hinweis">Noch {data.uebrig} von {LIMIT_KONTO} Importen in diesem Semester.</p>
		{/if}
	</div>
{/if}

<style>
	.zurueck {
		display: inline-block;
		margin-bottom: var(--abstand-4);
		color: var(--farbe-text-gedaempft);
		text-decoration: none;
	}

	.auswahl {
		display: flex;
		flex-wrap: wrap;
		gap: var(--abstand-2);
		margin-bottom: var(--abstand-3);
	}

	.auswahl button {
		min-height: 36px;
		padding: var(--abstand-1) var(--abstand-3);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-klein);
		background: var(--farbe-karte);
		color: var(--farbe-text);
		font: inherit;
		cursor: pointer;
	}

	.auswahl button:hover {
		background: var(--farbe-flaeche);
	}

	@media (max-width: 479px) {
		.auswahl button {
			min-height: 44px;
		}
	}

	.einleitung {
		max-width: 680px;
		margin: var(--abstand-2) 0 var(--abstand-4);
		color: var(--farbe-text-gedaempft);
	}

	.karte {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-4);
		max-width: 680px;
		margin-top: var(--abstand-6);
		padding: var(--abstand-6);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-gross);
		background: var(--farbe-karte);
	}

	form,
	ul {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-4);
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.datei {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-1);
	}

	.datei label {
		font-weight: 500;
	}

	input[type='file'] {
		width: 100%;
		padding: var(--abstand-2);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-klein);
		font: inherit;
	}

	.hinweis {
		color: var(--farbe-text-gedaempft);
		font-size: 13px;
	}

	.ausweg {
		margin-top: var(--abstand-2);
		text-align: center;
	}

	.ausweg a {
		color: var(--farbe-akzent-dunkel);
	}

	.knoepfe {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		align-items: center;
		gap: var(--abstand-3);
	}

	.zweitrangig {
		padding: var(--abstand-2) var(--abstand-4);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-klein);
		background: var(--farbe-karte);
		color: var(--farbe-text);
		font-weight: 500;
		text-decoration: none;
	}

	.zweitrangig:hover {
		background: var(--farbe-flaeche);
	}
</style>
