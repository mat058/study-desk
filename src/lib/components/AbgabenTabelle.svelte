<!--
	Liste der Abgaben (Mockup M04): Tabelle ab 768 px, darunter Karten (gleiches Markup, nur CSS).
	Jede Zeile hat einen Status-Button (StatusButton.svelte, US-12), derselbe wie im Kanban.
	abgaben: Zeilen, wie sie +page.server.js aufbereitet (mit Labels, Modul und Zustand).
	filter: { status, modulId, ansicht } – geht mit, damit die Liste nach dem Klick gleich gefiltert bleibt.
	zurueck: optional, z. B. «/module/<id>» im Modul-Space; der Server prüft es (ruecksprungZiel, AP 8).
	mitModul: Modul-Spalte zeigen (im Modul-Space nicht nötig). Das Badge führt zum Modul-Space (US-06).
-->
<script>
	import Badge from '#lib/components/Badge.svelte';
	import StatusButton from '#lib/components/StatusButton.svelte';

	let { abgaben, filter, zurueck = '', mitModul = true } = $props();
</script>

<!-- Rahmen mit waagrechtem Scrollen als Sicherheitsnetz, falls eine Zeile doch zu breit wird -->
<div class="rahmen">
	<table class:ohne-modul={!mitModul}>
		<thead>
			<tr>
				<th scope="col">Titel</th>
				{#if mitModul}
					<th scope="col">Modul</th>
				{/if}
				<th scope="col">Typ</th>
				<th scope="col">Deadline</th>
				<th scope="col">Prio</th>
				<th scope="col">Status</th>
				<th scope="col"><span class="nur-screenreader">Aktion</span></th>
			</tr>
		</thead>
		<tbody>
			{#each abgaben as abgabe (abgabe._id)}
				<tr class:erledigt={abgabe.zustand === 'erledigt'}>
					<td class="titel">
						{abgabe.titel}
						{#if abgabe.notiz}
							<span class="notiz">{abgabe.notiz}</span>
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
					<td class="typ">{abgabe.typLabel}</td>
					<td class="deadline">
						{#if abgabe.datum === ''}
							<Badge variante="ohne-termin">Termin offen</Badge>
						{:else}
							<span class="datum" class:rot={abgabe.zustand === 'ueberfaellig'}>
								{abgabe.datumKurz}{#if abgabe.zeit !== '23:59'}&nbsp;{abgabe.zeit}{/if}
							</span>
							{#if abgabe.zustand === 'ueberfaellig'}
								<Badge variante="ueberfaellig">Überfällig</Badge>
							{:else if abgabe.zustand === 'heute'}
								<Badge variante="heute">Heute</Badge>
							{/if}
						{/if}
					</td>
					<td class="prio">
						<Badge variante={abgabe.prioritaet}>{abgabe.prioLabel}</Badge>
					</td>
					<td class="status">
						<StatusButton {abgabe} {filter} {zurueck} />
					</td>
					<td class="aktion">
						<!-- Aus dem Modul-Space (zurueck gesetzt) führt «Bearbeiten» danach wieder dorthin -->
						<a
							href="/abgaben/{abgabe._id}{zurueck ? '?von=modul' : ''}"
							aria-label="«{abgabe.titel}» bearbeiten">Bearbeiten</a
						>
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.rahmen {
		overflow-x: auto;
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-gross);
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

	tbody tr:last-child td {
		border-bottom: none;
	}

	.titel {
		font-weight: 500;
	}

	/* Notiz der Abgabe als zweite Zeile unter dem Titel (US-14) */
	.notiz {
		display: block;
		color: var(--farbe-text-gedaempft);
		font-size: 12px;
		font-weight: 400;
	}

	.typ {
		color: var(--farbe-text-gedaempft);
	}

	/* Datum bleibt auf einer Zeile, das Badge darf darunter rutschen */
	.datum {
		margin-right: var(--abstand-1);
		white-space: nowrap;
	}

	/* Überfällig: rot und fett, dazu das Badge (nicht nur über die Farbe, Mockup-Befund 5) */
	.rot {
		color: var(--farbe-fehler);
		font-weight: 600;
	}

	.modul-link {
		display: inline-block;
		border-radius: var(--radius-klein);
	}

	.modul-link:hover {
		opacity: 0.8;
	}

	.aktion {
		white-space: nowrap;
	}

	.aktion a {
		color: var(--farbe-akzent);
		font-weight: 500;
		text-decoration: none;
	}

	.aktion a:hover {
		text-decoration: underline;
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

	/* Handy: jede Zeile wird zu einer Karte */
	@media (max-width: 767px) {
		table,
		tbody,
		tr,
		td {
			display: block;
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

		/* Karte: Titel / Modul + Typ / Deadline / Prio + Status + Bearbeiten */
		tr {
			display: grid;
			grid-template-columns: auto auto 1fr;
			align-items: center;
			gap: var(--abstand-2) var(--abstand-3);
			margin-bottom: var(--abstand-3);
			padding: var(--abstand-4);
			border: 1px solid var(--farbe-rand);
			border-radius: var(--radius-gross);
			background: var(--farbe-karte);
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
