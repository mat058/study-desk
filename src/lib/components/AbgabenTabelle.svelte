<!--
	Liste der Abgaben (Mockup M04): Tabelle ab 768 px, darunter Karten (gleiches Markup, nur CSS).
	Jede Zeile hat einen Status-Button (StatusButton.svelte, US-12), derselbe wie im Kanban.
	abgaben: Zeilen, wie sie +page.server.js aufbereitet (mit Labels, Modul und Zustand).
	filter: { status, modulId, ansicht } – geht mit, damit die Liste nach dem Klick gleich gefiltert bleibt.
	zurueck: optional, z. B. «/module/<id>» im Modul-Space; der Server prüft es (ruecksprungZiel, AP 8).
	mitModul: Modul-Spalte zeigen (im Modul-Space nicht nötig). Das Badge führt zum Modul-Space (US-06).
	Ohne diese Spalte steht die Bewertung («60 % · 5.5») unter dem Titel.
	darunter: optional, steht in derselben Karte unter der Tabelle (die Übungsgruppe, D68).
	eingebettet: Die Tabelle steckt selbst in so einer Karte, ohne eigenen Rahmen und sichtbaren Kopf.
	Ohne Modul-Spalte sind die Spalten fest, damit beide Tabellen untereinander stehen.
	details, offenId: nur im Modul-Space (D53). Dann ist der Titel ein Link, der unter der Zeile die
	Details auf- und zuklappt («?termin=<id>», geht ohne JavaScript). zurueck muss dann gesetzt sein.
-->
<script>
	import Badge from '#lib/components/Badge.svelte';
	import BearbeitenLink from '#lib/components/BearbeitenLink.svelte';
	import StatusButton from '#lib/components/StatusButton.svelte';
	import TypMarke from '#lib/components/TypMarke.svelte';
	import Termin from '#lib/components/Termin.svelte';
	import { bearbeitenAdresse } from '#lib/abgaben.js';

	let {
		abgaben,
		filter,
		zurueck = '',
		mitModul = true,
		details = undefined,
		offenId = '',
		sortierung = undefined,
		darunter = undefined,
		eingebettet = false
	} = $props();
</script>

<!-- Spaltenkopf zum Sortieren (10r); ohne `sortierung` (Modul-Space) nur Text. Auf dem Handy ist die
     Kopfzeile unsichtbar, dort darf kein Link den Fokus bekommen -->
{#snippet kopf(sort, text)}
	{@const spalte = sortierung?.[sort]}
	<th scope="col" aria-sort={spalte?.aria}>
		{#if spalte}
			<a href={spalte.adresse} data-sveltekit-reset="false" data-sveltekit-replacestate>
				{text}
				<span class="pfeil-sort" class:inaktiv={!spalte.aria} aria-hidden="true">
					{spalte.aria === 'ascending' ? '▲' : spalte.aria === 'descending' ? '▼' : '↕'}
				</span>
			</a>
		{/if}
		<span class="kopftext" class:mit-link={spalte}>{text}</span>
	</th>
{/snippet}

<!-- Rahmen mit waagrechtem Scrollen als Sicherheitsnetz, falls eine Zeile doch zu breit wird -->
<div class="rahmen" class:eingebettet>
	<table class:ohne-modul={!mitModul}>
		{#if !mitModul}
			<colgroup>
				<col />
				<col class="spalte-typ" />
				<col class="spalte-datum" />
				<col class="spalte-prio" />
				<col class="spalte-status" />
				<col class="spalte-aktion" />
			</colgroup>
		{/if}
		<thead>
			<tr>
				<th scope="col">Titel</th>
				{#if mitModul}
					{@render kopf('modul', 'Modul')}
				{/if}
				<th scope="col">Typ</th>
				{@render kopf('datum', 'Datum')}
				{@render kopf('prioritaet', 'Prio')}
				<th scope="col">Status</th>
				<th scope="col"><span class="nur-screenreader">Aktion</span></th>
			</tr>
		</thead>
		<tbody>
			{#each abgaben as abgabe (abgabe._id)}
				{@const offen = abgabe._id === offenId}
				<!-- Das Bearbeiten führt danach wieder hierher: in den Modul-Space (zurueck gesetzt) oder in
				     dieselbe gefilterte Liste (H3) -->
				{@const bearbeiten = zurueck
					? `/abgaben/${abgabe._id}?von=modul`
					: bearbeitenAdresse(abgabe._id, filter)}
				<tr id="termin-{abgabe._id}" class:offen class:erledigt={abgabe.zustand === 'erledigt'}>
					<td class="titel">
						{#if details}
							<!-- Mit JavaScript bleiben Scrollposition und Fokus beim Auf- und Zuklappen -->
							<a
								class="titel-link"
								href={offen
									? `${zurueck}#termin-${abgabe._id}`
									: `?termin=${abgabe._id}#termin-${abgabe._id}`}
								aria-expanded={offen}
								data-sveltekit-reset="false"
								data-sveltekit-replacestate
							>
								<span class="pfeil" aria-hidden="true">{offen ? '▾' : '▸'}</span>
								<span>{abgabe.titel}</span>
							</a>
						{:else}
							<!-- Gleiches Ziel wie das Zahnrad -->
							<a class="titel-bearbeiten" href={bearbeiten}>{abgabe.titel}</a>
						{/if}
						<!-- Ort und Notiz stehen bei offenen Details schon dort -->
						{#if abgabe.ort && !offen}
							<span class="zusatz">{abgabe.ort}</span>
						{/if}
						{#if !mitModul && abgabe.bewertungText}
							<span class="zusatz">{abgabe.bewertungText}</span>
						{/if}
						{#if abgabe.notiz && !offen}
							<span class="zusatz">{abgabe.notiz}</span>
						{/if}
					</td>
					{#if mitModul}
						<td class="modul">
							<!-- Badge als Link in den Modul-Space; für Screenreader der volle Modulname -->
							<a class="modul-link" href="/module/{abgabe.modul._id}" title={abgabe.modul.name}>
								<span aria-hidden="true">
									<Badge variante="modul" farbe={abgabe.modul.farbe}>{abgabe.modul.kuerzel}</Badge>
								</span>
								<!-- Der sichtbare Text (Kürzel) steht auch im Namen (WCAG «Label in Name») -->
								<span class="nur-screenreader"
									>Modul {abgabe.modul.kuerzel} – {abgabe.modul.name}</span
								>
							</a>
						</td>
					{/if}
					<td class="typ"><TypMarke typ={abgabe.typ} /></td>
					<td class="deadline">
						<Termin {abgabe} />
					</td>
					<td class="prio">
						<Badge variante={abgabe.prioritaet}>{abgabe.prioLabel}</Badge>
					</td>
					<td class="status">
						<StatusButton {abgabe} {filter} {zurueck} />
					</td>
					<td class="aktion">
						<BearbeitenLink {abgabe} href={bearbeiten} />
					</td>
				</tr>
				{#if details && offen}
					<tr class="details-zeile">
						<td colspan={mitModul ? 7 : 6}>{@render details()}</td>
					</tr>
				{/if}
			{/each}
		</tbody>
	</table>
	{@render darunter?.()}
</div>

<style>
	.rahmen {
		/* Sonst verbreitern die unsichtbaren Screenreader-Texte am rechten Rand die ganze Seite */
		position: relative;
		overflow-x: auto;
		border: 1px solid transparent;
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
	}

	table {
		width: 100%;
		border-collapse: collapse;
	}

	th {
		padding: var(--abstand-3);
		border-bottom: 1px solid var(--farbe-rand);
		color: var(--farbe-text-gedaempft);
		font-size: 12px;
		font-weight: 600;
		text-align: left;
	}

	td {
		padding: var(--abstand-3);
		border-bottom: 1px solid var(--farbe-rand);
		vertical-align: middle;
	}

	th a {
		display: inline-block;
		padding-block: var(--abstand-1);
		color: inherit;
		text-decoration: none;
		white-space: nowrap;
	}

	th a:hover {
		color: var(--farbe-text);
		text-decoration: underline;
	}

	/* Zeigt, dass sich auch die anderen Spalten sortieren lassen */
	.pfeil-sort.inaktiv {
		opacity: 0.45;
	}

	.kopftext.mit-link {
		display: none;
	}

	tbody tr:last-child td {
		border-bottom: none;
	}

	.titel {
		font-weight: 500;
	}

	/* Titel als Link zum Bearbeiten: sieht aus wie im Dashboard */
	/* break-word statt anywhere: In der Tabelle brechen Wörter so nicht mitten durch */
	.titel-bearbeiten {
		color: inherit;
		text-decoration: none;
		overflow-wrap: break-word;
	}

	.titel-bearbeiten:hover {
		text-decoration: underline;
	}

	/* Titel als Knopf zum Aufklappen: sieht aus wie Text, der Pfeil zeigt, dass mehr kommt */
	.titel-link {
		display: flex;
		align-items: baseline;
		gap: var(--abstand-2);
		color: inherit;
		text-decoration: none;
		overflow-wrap: anywhere;
	}

	.titel-link:hover {
		text-decoration: underline;
	}

	.pfeil {
		color: var(--farbe-text-gedaempft);
	}

	/* Die offene Zeile und ihre Details gehören zusammen: keine Linie dazwischen */
	tr.offen td {
		border-bottom: none;
	}

	/* Ort, Bewertung und Notiz als eigene Zeilen unter dem Titel (US-14) */
	/* overflow-wrap: ein langes Wort darf die Tabelle nicht aufdrücken */
	.zusatz {
		display: block;
		color: var(--farbe-text-gedaempft);
		font-size: 12px;
		font-weight: 400;
		overflow-wrap: anywhere;
	}

	.typ {
		color: var(--farbe-text-gedaempft);
	}

	.modul-link {
		display: inline-block;
		border-radius: var(--radius-knopf);
	}

	.modul-link:hover {
		opacity: 0.8;
	}

	.aktion {
		white-space: nowrap;
	}

	/* Erledigte Zeilen ausgegraut (US-12); Kontrast bleibt lesbar, darum Textfarbe statt Transparenz */
	tr.erledigt .titel,
	tr.erledigt .typ,
	tr.erledigt .deadline {
		color: var(--farbe-text-gedaempft);
	}

	tr.erledigt .titel {
		font-weight: 400;
	}

	/* Die Übungstabelle in der Karte der anderen Termine hat keinen eigenen Rahmen (D68) */
	@media (min-width: 768px) {
		.rahmen.eingebettet {
			overflow: visible;
			border: none;
			box-shadow: none;
			border-radius: 0;
			background: transparent;
		}
	}

	/* Zwischen Handy und 1100 px: Der Titel bleibt lesbar, lieber scrollt die Tabelle waagrecht */
	@media (min-width: 768px) and (max-width: 1099px) {
		.ohne-modul .titel-link {
			min-width: 9rem;
		}
	}

	/* Feste Anteile: Die Übungen stehen so genau unter den anderen Terminen. Erst ab 1100 px, darunter
	   wäre der Platz zu knapp; dort richtet sich jede Tabelle nach ihrem Inhalt und zeigt ihren Kopf */
	@media (min-width: 1100px) {
		table.ohne-modul {
			table-layout: fixed;
		}

		.spalte-typ {
			width: 17%;
		}

		.spalte-datum {
			width: 19%;
		}

		.spalte-prio {
			width: 11%;
		}

		.spalte-status {
			width: 16%;
		}

		.spalte-aktion {
			width: 9%;
		}

		.ohne-modul td {
			overflow-wrap: anywhere;
		}

		.eingebettet thead {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
	}

	/* Handy: jede Zeile wird zu einer Karte */
	@media (max-width: 767px) {
		table,
		tbody,
		tr,
		td {
			display: block;
		}

		colgroup {
			display: none;
		}

		th a {
			display: none;
		}

		.kopftext.mit-link {
			display: inline;
		}

		.rahmen {
			overflow: visible;
			border: none;
			background: transparent;
		}

		thead {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}

		/* Karte: Titel / Modul + Typ / Deadline / Prio + Status + Zahnrad */
		tr {
			display: grid;
			grid-template-columns: auto auto minmax(0, 1fr);
			align-items: center;
			gap: var(--abstand-2) var(--abstand-3);
			margin-bottom: var(--abstand-3);
			padding: var(--abstand-4);
			border: 1px solid transparent;
			box-shadow: var(--schatten-karte);
			border-radius: var(--radius-karte);
			background: var(--farbe-karte);
			/* Die Kopfzeile der App bleibt oben stehen und würde die angesprungene Karte verdecken */
			scroll-margin-top: 80px;
		}

		/* Offene Karte: Die Details hängen ohne Lücke darunter */
		tr.offen {
			margin-bottom: 0;
			border-bottom: none;
			border-radius: var(--radius-karte) var(--radius-karte) 0 0;
		}

		tr.details-zeile {
			display: block;
			border-top: none;
			border-radius: 0 0 var(--radius-karte) var(--radius-karte);
		}

		/* 44 px Trefffläche (WCAG Zielgrösse) */
		.titel-bearbeiten {
			display: flex;
			align-items: center;
			min-height: 44px;
			overflow-wrap: anywhere;
		}

		.titel-link {
			align-items: center;
			min-height: 44px;
		}

		td {
			padding: 0;
			border: none;
		}

		.titel,
		.deadline {
			grid-column: 1 / -1;
		}

		.modul,
		.prio {
			grid-column: 1;
		}

		.typ {
			grid-column: 2 / -1;
		}

		/* Im Modul-Space ohne Modul-Spalte: Typ beginnt links */
		.ohne-modul .typ {
			grid-column: 1 / -1;
		}

		.status {
			grid-column: 2;
		}

		.aktion {
			grid-column: 3;
			justify-self: end;
		}
	}
</style>
