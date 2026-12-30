<!--
	«Letzte Sessions» (Mockup M11): Tabelle ab 768 px, darunter Karten (gleiches Markup, nur CSS).
	sessions: aufbereitete Zeilen aus +page.server.js.
-->
<script>
	import Badge from '#lib/components/Badge.svelte';

	let { sessions } = $props();
</script>

<table>
	<thead>
		<tr>
			<th scope="col">Datum</th>
			<th scope="col">Modul</th>
			<th scope="col">Notiz</th>
			<th scope="col">Dauer</th>
			<th scope="col">Art</th>
			<th scope="col"><span class="nur-screenreader">Aktion</span></th>
		</tr>
	</thead>
	<tbody>
		{#each sessions as session (session._id)}
			<tr>
				<td class="datum">{session.datumText}</td>
				<td class="modul">
					<span aria-hidden="true">
						<Badge variante="modul" farbe={session.modul.farbe}>{session.modul.kuerzel}</Badge>
					</span>
					<span class="nur-screenreader">{session.modul.kuerzel} – {session.modul.name}</span>
				</td>
				<td class="notiz">{session.notiz}</td>
				<td class="dauer">{session.dauer}</td>
				<td class="art">{session.art}</td>
				<td class="aktion">
					<a href="/lernzeit/{session._id}">
						Bearbeiten<span class="nur-screenreader">
							: {session.datumText}, {session.modul.kuerzel}, {session.dauer}</span
						>
					</a>
				</td>
			</tr>
		{/each}
	</tbody>
</table>

<style>
	table {
		width: 100%;
		border-collapse: collapse;
	}

	th,
	td {
		padding: var(--abstand-3) var(--abstand-2);
		border-bottom: 1px solid var(--farbe-rand);
		text-align: left;
	}

	th {
		color: var(--farbe-text-gedaempft);
		font-size: 12px;
		font-weight: 600;
	}

	tbody tr:last-child td {
		border-bottom: none;
	}

	.datum,
	.dauer,
	.aktion {
		white-space: nowrap;
	}

	.notiz {
		width: 100%;
		/* break-word statt anywhere: In der Tabelle brechen Wörter so nicht mitten durch */
		overflow-wrap: break-word;
	}

	.dauer {
		font-weight: 600;
	}

	.art {
		color: var(--farbe-text-gedaempft);
	}

	.aktion {
		text-align: right;
	}

	/* Handy: jede Zeile wird zu einer Karte (Datum, Modul, Dauer / Notiz / Art, Bearbeiten) */
	@media (max-width: 767px) {
		table,
		tbody,
		td {
			display: block;
		}

		thead {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}

		tr {
			display: grid;
			grid-template-columns: auto auto minmax(0, 1fr);
			align-items: center;
			gap: var(--abstand-1) var(--abstand-3);
			padding: var(--abstand-3) 0;
			border-bottom: 1px solid var(--farbe-rand);
		}

		tr:last-child {
			border-bottom: none;
		}

		td {
			padding: 0;
			border: none;
		}

		.datum,
		.modul,
		.dauer {
			grid-row: 1;
		}

		.dauer {
			grid-column: 3;
			justify-self: end;
		}

		.notiz {
			grid-column: 1 / -1;
			width: auto;
			overflow-wrap: anywhere;
		}

		.notiz:empty {
			display: none;
		}

		.art {
			grid-column: 1 / 3;
		}

		/* 44 px Trefffläche */
		.aktion {
			grid-column: 3;
			justify-self: end;
		}

		.aktion a {
			display: inline-flex;
			align-items: center;
			min-height: 44px;
		}
	}
</style>
