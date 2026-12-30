<!--
	Semesterprogramm importieren (10f, US-18 bis US-20, D47, D51): zuerst PDF hochladen, dann die
	Vorschau prüfen. Beide Schritte sind normale Formulare und funktionieren auch ohne JavaScript.
-->
<script>
	import Button from '#lib/components/Button.svelte';
	import ImportListe from '#lib/components/ImportListe.svelte';
	import Ladebalken from '#lib/components/Ladebalken.svelte';
	import Meldung from '#lib/components/Meldung.svelte';
	import PdfAblage from '#lib/components/PdfAblage.svelte';
	import { IMPORT_MELDUNGEN } from '#lib/import.js';

	// form: Antwort der Actions – { zeilen, meldung } für die Vorschau oder { grund } bei einem Fehler
	let { data, form } = $props();

	// Name der Datei, die gerade gelesen wird; leer = es läuft nichts
	let dateiname = $state('');
	let laedt = $state(false);
	let speichert = $state(false);
	let anzahl = $state(0);
	// Vom Browser abgelehnte Datei
	let abgelehnt = $state('');
	// Mit einer neuen Datei gilt die Meldung zur alten nicht mehr
	let neueDatei = $state(false);
	let mitJs = $state(false);
	$effect(() => {
		mitJs = true;
	});
	let uploadFormular = $state();

	let modulSeite = $derived(`/module/${data.modul._id}`);
	let grund = $derived.by(() => {
		if (abgelehnt) return abgelehnt;
		if (form?.grund && !neueDatei) return form.grund;
		if (!data.verfuegbar) return 'nicht-verfuegbar';
		return data.uebrig === 0 ? 'limit-konto' : '';
	});

	function gewaehlt(name) {
		dateiname = name;
		abgelehnt = '';
		neueDatei = true;
	}

	function abgewiesen(warum) {
		abgelehnt = warum;
		neueDatei = true;
	}

	// Kommt man mit «Zurück» wieder auf die Seite, soll nichts mehr laden oder gesperrt sein
	function zuruecksetzen() {
		laedt = speichert = false;
		uploadFormular?.reset();
	}
</script>

<svelte:head>
	<title>Semesterplan importieren · StudyDesk</title>
</svelte:head>

<svelte:window onpageshow={zuruecksetzen} />

<div class="formularseite">
	<a class="zurueck" href={modulSeite}>← {data.modul.name}</a>
	<h1>Semesterplan importieren</h1>

	{#if form?.zeilen?.length > 0}
		<form
			class="karte"
			method="POST"
			action="?/uebernehmen"
			novalidate
			onsubmit={(ereignis) => (speichert = !ereignis.defaultPrevented)}
		>
			{#if form.meldung}
				<Meldung>{form.meldung}</Meldung>
			{/if}
			<ImportListe zeilen={form.zeilen} gekuerzt={form.gekuerzt} frist={form.frist} bind:anzahl />
			<div class="knoepfe">
				<a class="abbrechen" href={modulSeite}>Abbrechen</a>
				<a class="zweitrangig" href="{modulSeite}/import">Anderes PDF</a>
				<!-- Gesperrt nach dem ersten Klick, sonst speichert ein Doppelklick alles doppelt -->
				<Button disabled={speichert}>{mitJs ? `${anzahl} übernehmen` : 'Übernehmen'}</Button>
			</div>
		</form>
	{:else}
		<div class="karte">
			{#if grund}
				<div>
					<Meldung>{IMPORT_MELDUNGEN[grund]}</Meldung>
					<p class="ausweg">
						<a href="/abgaben/neu?modul={data.modul._id}">Termin von Hand erfassen</a>
					</p>
				</div>
			{/if}

			{#if data.verfuegbar && data.uebrig > 0}
				{#if laedt}
					<Ladebalken datei={dateiname} />
				{/if}
				<!-- Nur versteckt, nicht entfernt: Sonst ginge die Datei beim Senden verloren -->
				<form
					bind:this={uploadFormular}
					method="POST"
					action="?/lesen"
					enctype="multipart/form-data"
					hidden={laedt}
					onsubmit={() => (laedt = true)}
				>
					<PdfAblage onauswahl={gewaehlt} onfehler={abgewiesen} beschreibung="datenschutz" />
				</form>
				<!-- Steht immer da, damit Screenreader den Start vorlesen -->
				<p class="nur-screenreader" role="status">{laedt ? 'Termine werden gesucht …' : ''}</p>
			{/if}
		</div>

		{#if data.verfuegbar}
			<p class="unterzeile" id="datenschutz">
				Wird zur Erkennung an Claude gesendet, nicht gespeichert · noch {data.uebrig}
				{data.uebrig === 1 ? 'Import' : 'Importe'}
			</p>
		{/if}
	{/if}
</div>

<style>
	.zurueck {
		display: inline-block;
		margin-bottom: var(--abstand-4);
		color: var(--farbe-text-gedaempft);
		text-decoration: none;
	}

	.karte {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-4);
		margin-top: var(--abstand-6);
		padding: var(--abstand-6);
		border: 1px solid transparent;
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
	}

	@media (max-width: 479px) {
		.karte {
			padding: var(--abstand-4) var(--abstand-3);
		}
	}

	.unterzeile {
		margin-top: var(--abstand-2);
		color: var(--farbe-text-gedaempft);
		font-size: 13px;
		text-align: center;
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

	.abbrechen {
		margin-right: auto;
		color: var(--farbe-text-gedaempft);
	}

	.zweitrangig {
		padding: var(--knopf-polster) var(--abstand-4);
		border: 1px solid var(--farbe-feldrand);
		border-radius: var(--radius-knopf);
		background: var(--farbe-karte);
		color: var(--farbe-text);
		font-weight: 500;
		text-decoration: none;
	}

	.zweitrangig:hover {
		background: var(--farbe-flaeche);
	}
</style>
