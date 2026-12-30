<!--
	Ein Semester auf der Noten-Seite (Mockup M20): aufklappbare Karte mit einer Zeile pro Modul.
	Die Note wird direkt in der Zeile eingetragen: Ein Link setzt «?modul=<id>», dann steht dort ein
	kleines Formular (geht ohne JavaScript). Nachgetragene Module bearbeitet man auf /noten/<id>.
-->
<script>
	import Badge from '#lib/components/Badge.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import {
		PHASEN,
		plusMinus,
		notenpunkte,
		formatierePunkte,
		formatiereSchnitt,
		formatiereZahl,
		formatierePlusMinus
	} from '#lib/noten.js';

	// eintrag: ein Semester aus notenUebersicht(); offen: Karte aufgeklappt
	// bearbeiten: ID der Zeile mit Notenfeld; fehler, eingabe: Antwort nach ungültiger Note
	let { eintrag, offen = false, bearbeiten = null, fehler = '', eingabe = undefined } = $props();

	let meta = $derived(
		[
			PHASEN[eintrag.phase].label,
			eintrag.laeuft ? 'läuft' : null,
			eintrag.nachgetragen ? 'nachgetragen' : null
		]
			.filter(Boolean)
			.join(' · ')
	);
	let ects = $derived(
		eintrag.ectsBenotet === eintrag.ects
			? `${eintrag.ects} ECTS`
			: `${eintrag.ectsBenotet} von ${eintrag.ects} ECTS benotet`
	);
	let ansicht = $derived(`/noten?semester=${eintrag.semester}`);

	// Läuft, sobald das Feld eingefügt ist ({@attach}): Cursor gleich ins Feld; ohne JavaScript springt der Browser über den Anker zur Zeile
	function fokussiere(element) {
		element.focus();
		element.select();
	}
</script>

<details class="karte" open={offen}>
	<summary>
		<span class="pfeil" aria-hidden="true"></span>
		<h2>{eintrag.semester}</h2>
		<span class="meta">{meta}</span>
		<span class="rechts">
			<span class="meta">{ects}</span>
			<strong>Schnitt {formatiereSchnitt(eintrag.schnitt)}</strong>
		</span>
	</summary>

	<table>
		<thead>
			<tr>
				<th scope="col">Modul</th>
				<th scope="col">ECTS</th>
				<th scope="col">Note</th>
				<th scope="col">Notenpunkte</th>
				<th scope="col">Plus/Minus</th>
				<th scope="col"><span class="nur-screenreader">Aktion</span></th>
			</tr>
		</thead>
		<tbody>
			{#each eintrag.module as modul (modul._id)}
				{@const punkte = plusMinus(modul)}
				<tr id="modul-{modul._id}" class:aktiv={bearbeiten === modul._id}>
					<th scope="row" class="name">
						{#if modul.kuerzel}
							<Badge variante="modul" farbe={modul.farbe}>{modul.kuerzel}</Badge>
						{/if}
						<span>{modul.name}</span>
					</th>
					<td class="ects" data-label="ECTS">{modul.ects}</td>
					{#if bearbeiten === modul._id && !modul.nurNote}
						<td class="formular" colspan="4">
							<form method="POST" action="?/note" novalidate>
								<input type="hidden" name="id" value={modul._id} />
								<label class="nur-screenreader" for="note-{modul._id}">Note für {modul.name}</label>
								<input
									id="note-{modul._id}"
									name="note"
									inputmode="decimal"
									placeholder="z. B. 4.5"
									value={eingabe ?? (punkte === null ? '' : formatiereZahl(modul.note))}
									aria-invalid={fehler ? 'true' : undefined}
									aria-describedby={fehler ? `note-${modul._id}-fehler` : undefined}
									{@attach fokussiere}
								/>
								<button>Speichern</button>
								<a href="{ansicht}#modul-{modul._id}">Abbrechen</a>
								{#if fehler}
									<p class="fehler" id="note-{modul._id}-fehler">{fehler}</p>
								{/if}
							</form>
						</td>
					{:else}
						<td class="note" data-label="Note">
							{punkte === null ? '–' : formatiereZahl(modul.note)}
						</td>
						<td class="notenpunkte" data-label="Notenpunkte">
							{punkte === null ? '–' : formatierePunkte(notenpunkte(modul))}
						</td>
						<td
							class="punkte"
							class:plus={punkte > 0}
							class:minus={punkte < 0}
							class:offen={punkte === null}
							data-label="Plus/Minus"
						>
							{punkte === null ? 'noch offen' : formatierePlusMinus(punkte)}
						</td>
						<td class="aktion">
							{#if modul.nurNote}
								<a class="zahnrad" href="/noten/{modul._id}" aria-label="«{modul.name}» bearbeiten">
									<Icon name="einstellungen" groesse={20} />
								</a>
							{:else if punkte === null}
								<a href="{ansicht}&modul={modul._id}#modul-{modul._id}">
									Note eintragen<span class="nur-screenreader"> für {modul.name}</span>
								</a>
							{:else}
								<a
									class="zahnrad"
									href="{ansicht}&modul={modul._id}#modul-{modul._id}"
									aria-label="Note von «{modul.name}» ändern"
								>
									<Icon name="einstellungen" groesse={20} />
								</a>
							{/if}
						</td>
					{/if}
				</tr>
			{/each}
		</tbody>
	</table>
</details>

<style>
	.karte {
		border: 1px solid transparent;
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
	}

	summary {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--abstand-3);
		min-height: 48px;
		padding: var(--abstand-3) var(--abstand-4);
		cursor: pointer;
		list-style: none;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	/* Eigener Pfeil, weil das Flex-Layout den eingebauten entfernt */
	.pfeil {
		width: 8px;
		height: 8px;
		border-right: 2px solid currentColor;
		border-bottom: 2px solid currentColor;
		transform: rotate(-45deg);
	}

	details[open] .pfeil {
		transform: rotate(45deg);
	}

	h2 {
		font-size: 16px;
	}

	.meta {
		color: var(--farbe-text-gedaempft);
		font-size: 13px;
	}

	.rechts {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--abstand-3);
		margin-left: auto;
	}

	table {
		width: 100%;
		border-collapse: collapse;
	}

	th,
	td {
		padding: var(--abstand-2) var(--abstand-4);
		border-top: 1px solid var(--farbe-rand);
		text-align: left;
	}

	thead th {
		color: var(--farbe-text-gedaempft);
		font-size: 12px;
		font-weight: 600;
	}

	/* Feste Breiten, damit die Spalten aller Semester untereinander stehen */
	thead th:nth-child(2),
	thead th:nth-child(3) {
		width: 92px;
	}

	thead th:nth-child(4),
	thead th:nth-child(5) {
		width: 110px;
	}

	thead th:nth-child(6) {
		width: 140px;
	}

	.name {
		font-weight: 400;
	}

	.name span {
		margin-left: var(--abstand-2);
		overflow-wrap: anywhere;
	}

	tr.aktiv {
		background: var(--farbe-flaeche);
	}

	/* Die unterste Zeile folgt der Kartenrundung, sonst ragt ihr Hintergrund eckig darüber */
	tbody tr:last-child {
		border-radius: 0 0 var(--radius-karte) var(--radius-karte);
	}

	tbody tr:last-child > :first-child {
		border-bottom-left-radius: var(--radius-karte);
	}

	tbody tr:last-child > :last-child {
		border-bottom-right-radius: var(--radius-karte);
	}

	.note {
		font-weight: 600;
	}

	.punkte {
		font-weight: 600;
	}

	.plus {
		color: var(--farbe-erfolg);
	}

	.minus {
		color: var(--farbe-fehler);
	}

	.offen {
		color: var(--farbe-text-gedaempft);
		font-weight: 400;
	}

	.aktion {
		text-align: right;
	}

	.aktion a {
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

	form {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--abstand-3);
	}

	form input:not([type='hidden']) {
		width: 90px;
		padding: var(--abstand-2) var(--abstand-3);
		border: 1px solid var(--farbe-feldrand);
		border-radius: var(--radius-feld);
	}

	form input[aria-invalid='true'] {
		border-color: var(--farbe-fehler);
	}

	button {
		padding: var(--knopf-polster) var(--abstand-4);
		border: none;
		border-radius: var(--radius-knopf);
		background: var(--farbe-akzent);
		color: var(--farbe-text-auf-akzent);
		cursor: pointer;
	}

	.fehler {
		flex-basis: 100%;
		color: var(--farbe-fehler);
		font-size: 12px;
	}

	/* Handy: jede Zeile als Block, Name oben, darunter ECTS · Note · Punkte */
	@media (max-width: 767px) {
		thead {
			display: none;
		}

		table,
		tbody {
			display: block;
		}

		tr {
			display: flex;
			flex-wrap: wrap;
			align-items: center;
			column-gap: var(--abstand-4);
			padding: var(--abstand-2) var(--abstand-4);
			border-top: 1px solid var(--farbe-rand);
		}

		th,
		td {
			padding: var(--abstand-1) 0;
			border: none;
		}

		.name {
			flex-basis: 100%;
		}

		td[data-label]::before {
			content: attr(data-label) ' ';
			color: var(--farbe-text-gedaempft);
			font-size: 12px;
			font-weight: 400;
		}

		.aktion {
			margin-left: auto;
		}

		.formular {
			flex-basis: 100%;
		}
	}
</style>
