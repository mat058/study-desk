<!--
	Block «Leistungsnachweise» im Modul-Space (D68): was zählt, mit Gewicht und Note bzw. Ergebnis,
	unabhängig von den Terminen. Die Note trägt man wie auf der Seite «Noten» direkt in der Zeile ein:
	Ein Link setzt «?nachweis=<Position>», dann steht dort ein kleines Formular (geht ohne JavaScript).
	Pass/Fail wählt man wie den Status eines Termins (AuswahlMenue.svelte).
	Unten steht die berechnete Note; sind alle Noten da und die Gewichte 100 %, lässt sie sich mit einem
	Knopf als Modulnote übernehmen (nie von selbst).
	bearbeiten: Position der Zeile mit Notenfeld; fehler, eingabe: Antwort nach ungültiger Note.
-->
<script>
	import AuswahlMenue from '#lib/components/AuswahlMenue.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { BEWERTUNGEN, BESTANDEN } from '#lib/validierung.js';
	import { formUndDauer, berechneteNote } from '#lib/module.js';
	import { formatiereZahl } from '#lib/noten.js';

	let {
		modulId,
		nachweise,
		modulnote = undefined,
		bearbeiten = -1,
		fehler = undefined,
		eingabe = undefined
	} = $props();

	let berechnet = $derived(berechneteNote(nachweise));
	let hierher = $derived(`/module/${modulId}`);

	const FARBEN = { '': 'offen', ja: 'in-arbeit', nein: 'nicht-bestanden' };
	const bewertung = (wert) => BEWERTUNGEN.find((e) => e.wert === wert && wert !== '')?.label ?? '–';

	// Läuft, sobald das Feld eingefügt ist ({@attach}): Cursor gleich ins Feld
	function fokussiere(element) {
		element.focus({ preventScroll: true });
		element.select();
	}
</script>

<section>
	<div class="kopf">
		<h2>Leistungsnachweise</h2>
		<a class="bearbeiten" href="{hierher}/bearbeiten">
			Bearbeiten<span class="nur-screenreader"> der Leistungsnachweise</span>
		</a>
	</div>

	{#if nachweise.length === 0}
		<p class="leer">
			Noch keine Leistungsnachweise. <a href="{hierher}/bearbeiten">Jetzt erfassen</a>
		</p>
	{:else}
		<div class="rahmen">
			<table>
				<thead>
					<tr>
						<th scope="col">Leistungsnachweis</th>
						<th scope="col">Bewertung</th>
						<th scope="col">Gewicht</th>
						<th scope="col">Note</th>
					</tr>
				</thead>
				<tbody>
					{#each nachweise as nachweis, i (i)}
						<tr id="nachweis-{i}">
							<th scope="row" class="name">
								{nachweis.name}
								{#if formUndDauer(nachweis)}
									<span class="zusatz">{formUndDauer(nachweis)}</span>
								{/if}
							</th>
							<td data-label="Bewertung">{bewertung(nachweis.bewertung)}</td>
							<td data-label="Gewicht">
								{typeof nachweis.gewichtung === 'number' ? `${nachweis.gewichtung} %` : '–'}
							</td>
							<td class="note" data-label={nachweis.bewertung === 'passfail' ? 'Ergebnis' : 'Note'}>
								{#if nachweis.bewertung === 'passfail'}
									<form method="POST" action="?/nachweisNote#nachweis-{i}">
										<input type="hidden" name="index" value={i} />
										<input type="hidden" name="name" value={nachweis.name} />
										<AuswahlMenue
											id="ergebnis-{i}"
											name="bestanden"
											optionen={BESTANDEN}
											aktuell={nachweis.bestanden ?? ''}
											klasse={FARBEN[nachweis.bestanden ?? '']}
											knopfLabel="Ergebnis von «{nachweis.name}»: {BESTANDEN.find(
												(e) => e.wert === (nachweis.bestanden ?? '')
											)?.label}. Ändern"
											menueLabel="Ergebnis von «{nachweis.name}» ändern"
										/>
									</form>
								{:else if nachweis.bewertung !== 'note' && nachweis.gewichtung > 0}
									<a class="aktion" href="{hierher}/bearbeiten">
										Bewertung wählen<span class="nur-screenreader"> für {nachweis.name}</span>
									</a>
								{:else if nachweis.bewertung !== 'note'}
									–
								{:else if bearbeiten === i}
									<form method="POST" action="?/nachweisNote#nachweis-{i}" novalidate>
										<input type="hidden" name="index" value={i} />
										<input type="hidden" name="name" value={nachweis.name} />
										<label class="nur-screenreader" for="note-{i}">Note für {nachweis.name}</label>
										<input
											id="note-{i}"
											name="note"
											inputmode="decimal"
											placeholder="z. B. 4.5"
											value={eingabe ??
												(typeof nachweis.note === 'number' ? formatiereZahl(nachweis.note) : '')}
											aria-invalid={fehler?.note ? 'true' : undefined}
											aria-describedby={fehler?.note ? `note-${i}-fehler` : undefined}
											{@attach fokussiere}
										/>
										<button class="speichern">Speichern</button>
										<a class="aktion" href="{hierher}#nachweis-{i}" data-sveltekit-reset="false">
											Abbrechen
										</a>
										{#if fehler?.note}
											<p class="fehler" id="note-{i}-fehler">{fehler.note}</p>
										{/if}
									</form>
								{:else if typeof nachweis.note === 'number'}
									<span class="wert">{formatiereZahl(nachweis.note)}</span>
									<a
										class="aktion zahnrad"
										href="?nachweis={i}#nachweis-{i}"
										data-sveltekit-reset="false"
										aria-label="Note von «{nachweis.name}» ändern"
									>
										<Icon name="einstellungen" groesse={20} />
									</a>
								{:else}
									<a class="aktion" href="?nachweis={i}#nachweis-{i}" data-sveltekit-reset="false">
										Note eintragen<span class="nur-screenreader"> für {nachweis.name}</span>
									</a>
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
				{#if berechnet}
					<tfoot>
						<tr id="modulnote">
							<th scope="row" colspan="2">
								{berechnet.komplett ? 'Berechnete Note' : 'Vorläufige Note'}
							</th>
							<td colspan="2">
								<div class="ergebnis">
									<span class="zahl">
										<strong>{formatiereZahl(berechnet.note)}</strong>
										<span class="leise">aus {berechnet.gewicht} % der Gewichtung</span>
									</span>
									{#if berechnet.gewicht > 100}
										<span class="leise">Die Gewichte ergeben mehr als 100 %.</span>
									{/if}
									{#if berechnet.komplett && modulnote === berechnet.note}
										<span class="leise">
											Als Modulnote eingetragen · <a href="/noten">Noten</a>
										</span>
									{:else if berechnet.komplett}
										<form method="POST" action="?/modulnote">
											<input type="hidden" name="note" value={berechnet.note} />
											<input type="hidden" name="bisher" value={modulnote ?? ''} />
											<button class="speichern">
												{#if typeof modulnote === 'number'}
													Modulnote {formatiereZahl(modulnote)} durch
													{formatiereZahl(berechnet.note)} ersetzen
												{:else}
													Als Modulnote übernehmen
												{/if}
											</button>
										</form>
									{/if}
								</div>
							</td>
						</tr>
					</tfoot>
				{/if}
			</table>
		</div>
	{/if}
</section>

<style>
	section {
		margin-top: var(--abstand-6);
	}

	.kopf {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--abstand-4);
		margin-bottom: var(--abstand-3);
	}

	h2 {
		font-size: 16px;
	}

	a {
		color: var(--farbe-link);
		font-weight: 500;
	}

	.bearbeiten,
	.aktion {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 44px;
		min-height: 44px;
		text-decoration: none;
	}

	.zahnrad {
		color: var(--farbe-text-gedaempft);
	}

	.rahmen,
	.leer {
		border: 1px solid transparent;
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
	}

	.leer {
		margin: 0;
		padding: var(--abstand-4);
		color: var(--farbe-text-gedaempft);
	}

	table {
		width: 100%;
		border-collapse: collapse;
	}

	th,
	td {
		padding: var(--abstand-3);
		border-bottom: 1px solid var(--farbe-rand);
		text-align: left;
		vertical-align: middle;
	}

	tbody tr,
	tfoot tr {
		scroll-margin-top: 80px;
	}

	table > :last-child > tr:last-child > * {
		border-bottom: none;
	}

	thead th {
		color: var(--farbe-text-gedaempft);
		font-size: 12px;
		font-weight: 600;
	}

	/* Feste Anteile, damit die Spalten beim Öffnen des Notenfelds nicht springen */
	@media (min-width: 1100px) {
		table {
			table-layout: fixed;
		}

		thead th:nth-child(2) {
			width: 14%;
		}

		thead th:nth-child(3) {
			width: 12%;
		}

		thead th:nth-child(4) {
			width: 34%;
		}
	}

	.name,
	tfoot th {
		font-weight: 500;
		overflow-wrap: anywhere;
	}

	.zusatz {
		display: block;
		color: var(--farbe-text-gedaempft);
		font-size: 12px;
		font-weight: 400;
	}

	.wert {
		margin-right: var(--abstand-2);
		font-weight: 600;
		vertical-align: middle;
	}

	.note .aktion {
		vertical-align: middle;
	}

	.ergebnis {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		align-items: center;
		gap: var(--abstand-2) var(--abstand-4);
	}

	.leise {
		color: var(--farbe-text-gedaempft);
	}

	/* Auf dem Handy stehen «Ergebnis» und die Pille so in einer Zeile */
	form {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--abstand-3);
		margin: 0;
	}

	input:not([type='hidden']) {
		width: 90px;
		padding: var(--abstand-2) var(--abstand-3);
		border: 1px solid var(--farbe-feldrand);
		border-radius: var(--radius-feld);
	}

	input[aria-invalid='true'] {
		border-color: var(--farbe-fehler);
	}

	.speichern {
		padding: var(--knopf-polster) var(--abstand-4);
		border: none;
		border-radius: var(--radius-knopf);
		background: var(--farbe-akzent);
		color: var(--farbe-text-auf-akzent);
		cursor: pointer;
	}

	.fehler {
		flex-basis: 100%;
		margin: 0;
		color: var(--farbe-fehler);
		font-size: 12px;
	}

	/* Handy: jede Zeile als Karte, Bezeichnung oben, darunter Bewertung, Gewicht und Note */
	@media (max-width: 767px) {
		thead {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}

		table,
		tbody,
		tfoot {
			display: block;
		}

		.rahmen {
			border: none;
			box-shadow: none;
			background: transparent;
		}

		tr {
			display: flex;
			flex-wrap: wrap;
			align-items: center;
			column-gap: var(--abstand-4);
			margin-bottom: var(--abstand-3);
			padding: var(--abstand-4);
			box-shadow: var(--schatten-karte);
			border-radius: var(--radius-karte);
			background: var(--farbe-karte);
		}

		th,
		td {
			padding: var(--abstand-1) 0;
			border: none;
		}

		.name,
		.note {
			flex-basis: 100%;
		}

		.ergebnis {
			justify-content: flex-start;
		}

		td[data-label]::before {
			content: attr(data-label) ' ';
			color: var(--farbe-text-gedaempft);
			font-size: 12px;
			font-weight: 400;
		}
	}
</style>
