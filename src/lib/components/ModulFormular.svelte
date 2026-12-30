<!--
	Formular für ein Modul (Mockup M09), gemeinsam für «Neues Modul» und «Modul bearbeiten».
	Die Seite liefert die Werte (leer oder vom Server zurück nach einem Fehler) und die Fehler;
	die Action steht auf der Seite (action).
	novalidate: Der Server prüft (pruefeModul), damit die Fehler immer gleich aussehen.

	Mit `pdf` steht oben die Karte «Mit KI aus PDF ausfüllen» (US-17). Alles ist EIN Formular: «PDFs lesen»
	(?/lesen) schickt die getippten Werte mit, «Modul speichern» auch die Terminliste (`zeilen`).
	Ab 1100 px zwei Spalten (D67): links Modul und Leistungsnachweise, rechts die Termine; ohne Termine
	stehen die Leistungsnachweise rechts. Die Reihenfolge im HTML ist die auf dem Handy.
-->
<script>
	import Feld from '#lib/components/Feld.svelte';
	import AuswahlFeld from '#lib/components/AuswahlFeld.svelte';
	import Button from '#lib/components/Button.svelte';
	import Meldung from '#lib/components/Meldung.svelte';
	import TextFeld from '#lib/components/TextFeld.svelte';
	import LeistungsnachweisFelder from '#lib/components/LeistungsnachweisFelder.svelte';
	import ModulPdfKasten from '#lib/components/ModulPdfKasten.svelte';
	import ImportListe from '#lib/components/ImportListe.svelte';
	import Ladebalken from '#lib/components/Ladebalken.svelte';
	import { MODUL_FARBEN } from '#lib/konstanten.js';
	import { MAX_PDF_BYTES } from '#lib/import.js';

	// werte: { name, kuerzel, semester, ects, dozierende, dozierendeEmail, farbe, sprache, praesenz, notizen,
	// leistungsnachweise }; fehler: Meldung pro Feld
	// pdf: { verfuegbar, uebrig }; grund: Meldung zum PDF; gelesen: Felder eben ausgefüllt
	// zeilen: Termine aus den PDFs (nur beim neuen Modul); meldung: warum nichts gespeichert wurde
	let {
		werte = {},
		fehler = {},
		semesterOptionen,
		abbrechenHref,
		knopfText = 'Modul speichern',
		action = undefined,
		pdf = undefined,
		grund = '',
		gelesen = false,
		zeilen = [],
		gekuerzt = false,
		frist = undefined,
		meldung = ''
	} = $props();

	// Ohne gewählte Farbe ist die erste (Blau) vorgewählt
	let gewaehlteFarbe = $derived(werte.farbe || MODUL_FARBEN[0].wert);

	// Namen der gewählten PDFs, für den Ladebalken
	let dateien = $state([]);
	// Vom Browser abgelehnte Datei
	let abgelehnt = $state('');
	let laedt = $state(false);
	let speichert = $state(false);
	let anzahl = $state(0);
	let mitJs = $state(false);
	$effect(() => {
		mitJs = true;
	});

	function abschicken(ereignis) {
		const felder = [...ereignis.currentTarget.querySelectorAll('input[type="file"]')];
		if (ereignis.submitter?.getAttribute('formaction') === '?/lesen') {
			const gewaehlt = felder.flatMap((feld) => [...feld.files]);
			// Zu grosse Anfragen lehnt schon Netlify ab, darum vor dem Senden prüfen
			if (gewaehlt.reduce((summe, datei) => summe + datei.size, 0) > MAX_PDF_BYTES) {
				ereignis.preventDefault();
				abgelehnt = 'zu-gross';
				return;
			}
			dateien = gewaehlt.map((datei) => datei.name);
			laedt = gewaehlt.length > 0;
		} else {
			// Beim Speichern braucht es die PDFs nicht
			for (const feld of felder) feld.value = '';
			// Nicht sperren, wenn ein halb getipptes Datum oder eine halbe Uhrzeit das Senden anhält
			speichert = !ereignis.defaultPrevented;
		}
	}

	// Nach einer Ablehnung steht der Fokus beim ersten fehlerhaften Feld
	function fokussiereFehler(element) {
		element.querySelector('[aria-invalid="true"]')?.focus();
	}

	// Kommt man mit «Zurück» wieder auf die Seite, soll nichts mehr laden oder gesperrt sein
	function zuruecksetzen() {
		laedt = speichert = false;
	}

	let speichernText = $derived(
		mitJs && anzahl > 0
			? `Modul mit ${anzahl} ${anzahl === 1 ? 'Termin' : 'Terminen'} speichern`
			: knopfText
	);
</script>

<svelte:window onpageshow={zuruecksetzen} />

{#if laedt}
	<Ladebalken datei={dateien.join(' · ')} text="PDFs werden gelesen" />
{/if}
<!-- Steht immer da, damit Screenreader den Start vorlesen -->
<p class="nur-screenreader" role="status">{laedt ? 'PDFs werden gelesen …' : ''}</p>

<!-- Beim Lesen nur versteckt, nicht entfernt: Sonst gingen die Dateien beim Senden verloren -->
<form
	method="POST"
	{action}
	novalidate
	enctype={pdf ? 'multipart/form-data' : undefined}
	onsubmit={abschicken}
	hidden={laedt}
	{@attach fokussiereFehler}
>
	<!-- Ganz oben, damit man es auch auf dem Handy sieht (dort füllt der PDF-Kasten den Bildschirm) -->
	{#if meldung}
		<Meldung>{meldung}</Meldung>
	{/if}
	{#if pdf}
		<!-- Enter löst den ersten Knopf im Formular aus: Das soll Speichern sein, nicht Lesen -->
		<button class="nur-screenreader" tabindex="-1" aria-hidden="true" disabled={speichert}>
			Speichern
		</button>
		<ModulPdfKasten
			{pdf}
			grund={abgelehnt || grund}
			{gelesen}
			ersetztTermine={zeilen.length > 0}
			onauswahl={() => (abgelehnt = '')}
			onfehler={(warum) => (abgelehnt = warum)}
		/>
	{/if}

	<div class="spalten" class:mit-termine={zeilen.length > 0}>
		<section class="formularkarte modul" aria-labelledby="modul-titel">
			<h2 id="modul-titel">Modul</h2>
			<Feld
				name="name"
				label="Name"
				required
				placeholder="Prototyping"
				wert={werte.name}
				fehler={fehler.name}
			/>

			<div class="zeile">
				<Feld
					name="kuerzel"
					label="Kürzel"
					required
					placeholder="PT"
					wert={werte.kuerzel}
					fehler={fehler.kuerzel}
				/>
				<AuswahlFeld
					name="semester"
					label="Semester"
					required
					optionen={semesterOptionen.map((s) => ({ wert: s, label: s }))}
					wert={werte.semester}
					fehler={fehler.semester}
				/>
				<Feld
					name="ects"
					label="ECTS"
					type="number"
					required
					min="1"
					max="30"
					inputmode="numeric"
					placeholder="6"
					wert={werte.ects}
					fehler={fehler.ects}
				/>
			</div>

			<div class="paar">
				<Feld
					name="dozierende"
					label="Dozierende"
					placeholder="B. Beispiel, M. Muster"
					wert={werte.dozierende}
					fehler={fehler.dozierende}
				/>
				<Feld
					name="dozierendeEmail"
					label="E-Mail Dozierende"
					type="email"
					maxlength="254"
					placeholder="b.beispiel@zhaw.ch"
					wert={werte.dozierendeEmail}
					fehler={fehler.dozierendeEmail}
				/>
			</div>

			<div class="paar">
				<Feld
					name="sprache"
					label="Sprache"
					maxlength="40"
					wert={werte.sprache}
					fehler={fehler.sprache}
				/>

				<!-- Farbe: Radio-Buttons, sichtbar als Kreise. Das Label mit dem Farbnamen ist nur für Screenreader sichtbar. -->
				<fieldset aria-describedby={fehler.farbe ? 'farbe-fehler' : undefined}>
					<legend>Farbe</legend>
					<div class="farben">
						{#each MODUL_FARBEN as farbe (farbe.wert)}
							<label>
								<input
									type="radio"
									name="farbe"
									value={farbe.wert}
									checked={farbe.wert === gewaehlteFarbe}
								/>
								<span class="kreis" style:background={farbe.wert}></span>
								<span class="nur-screenreader">{farbe.label}</span>
							</label>
						{/each}
					</div>
					{#if fehler.farbe}
						<p class="fehler" id="farbe-fehler">{fehler.farbe}</p>
					{/if}
				</fieldset>
			</div>

			<TextFeld
				name="praesenz"
				label="Präsenzpflicht"
				maxlength="500"
				wert={werte.praesenz}
				fehler={fehler.praesenz}
			/>
			<TextFeld
				name="notizen"
				label="Eigene Notizen"
				maxlength="2000"
				placeholder="Was du dir zum Modul merken willst."
				wert={werte.notizen}
				fehler={fehler.notizen}
			/>
		</section>

		<div class="formularkarte nachweise">
			<LeistungsnachweisFelder werte={werte.leistungsnachweise} {fehler} />
		</div>

		{#if zeilen.length > 0}
			<section class="formularkarte termine" aria-label="Termine">
				<ImportListe {zeilen} {gekuerzt} {frist} bind:anzahl />
			</section>
		{/if}
	</div>

	{#if fehler.formular}
		<Meldung>{fehler.formular}</Meldung>
	{/if}

	<div class="knoepfe">
		<a class="abbrechen" href={abbrechenHref}>Abbrechen</a>
		<!-- Gesperrt nach dem ersten Klick, sonst speichert ein Doppelklick doppelt -->
		<Button disabled={speichert}>{speichernText}</Button>
	</div>
</form>

<style>
	form {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-4);
	}

	/* display: flex würde das Attribut hidden überstimmen */
	form[hidden] {
		display: none;
	}

	.spalten {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--abstand-6);
		align-items: start;
	}

	@media (min-width: 1100px) {
		.spalten {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		/* Die zweite Zeile nimmt die Resthöhe, sonst risse eine lange Terminliste eine Lücke zwischen
		   Modul und Leistungsnachweise */
		.mit-termine {
			grid-template-rows: auto 1fr;
		}

		.mit-termine .termine {
			grid-column: 2;
			grid-row: 1 / span 2;
		}

		.mit-termine .nachweise {
			grid-column: 1;
		}
	}

	.modul {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-4);
		container-type: inline-size;
	}

	.zeile,
	.paar {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		align-items: start;
		gap: var(--abstand-4);
	}

	.paar {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	/* Nach der Breite der Karte, nicht des Fensters */
	@container (max-width: 479px) {
		.paar {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@container (max-width: 319px) {
		.zeile {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	fieldset {
		margin: 0;
		padding: 0;
		border: none;
	}

	legend {
		margin-bottom: var(--abstand-2);
		padding: 0;
		font-weight: 500;
	}

	.farben {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		/* sieben Kreise passen auch in die halbe Karte */
		gap: var(--abstand-2);
		min-height: 44px;
	}

	.farben label {
		position: relative;
		display: block;
		cursor: pointer;
	}

	/* Der Radio-Button selbst ist unsichtbar, bleibt aber mit Tab und Pfeiltasten bedienbar */
	.farben input {
		position: absolute;
		opacity: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		cursor: pointer;
	}

	.kreis {
		display: block;
		width: 24px;
		height: 24px;
		border-radius: 50%;
	}

	/* Gewählt: dunkler Ring mit Abstand, nicht nur über die Farbe erkennbar */
	.farben input:checked + .kreis {
		outline: 2px solid var(--farbe-text);
		outline-offset: 2px;
	}

	.farben input:focus-visible + .kreis {
		outline: 3px solid var(--farbe-akzent);
		outline-offset: 3px;
	}

	.fehler {
		margin: var(--abstand-1) 0 0;
		color: var(--farbe-fehler);
		font-size: 12px;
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
		background: var(--farbe-karte);
		color: var(--farbe-text);
		font-weight: 500;
		text-decoration: none;
	}

	.abbrechen:hover {
		background: var(--farbe-flaeche);
	}
</style>
