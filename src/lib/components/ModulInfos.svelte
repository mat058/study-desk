<!--
	«Infos zum Modul» im Modul-Space (US-17): Leistungsnachweise, Sprache, Präsenzpflicht und eigene
	Notizen. Alles ist freiwillig, darum wird Leeres ausgeblendet. Module von früher haben die Felder
	noch gar nicht.
-->
<script>
	import { BEWERTUNGEN } from '#lib/validierung.js';

	let { modul } = $props();

	let nachweise = $derived(modul.leistungsnachweise ?? []);
	let hatInfos = $derived(
		nachweise.length > 0 || Boolean(modul.sprache || modul.praesenz || modul.notizen)
	);

	// Spalten der Tabelle; eine Spalte, die bei keinem Nachweis ausgefüllt ist, fällt weg.
	// 0 % ist eine Angabe und bleibt.
	const SPALTEN = [
		{ titel: 'Form', text: (n) => n.form },
		{
			titel: 'Bewertung',
			text: (n) =>
				n.bewertung ? BEWERTUNGEN.find((eintrag) => eintrag.wert === n.bewertung)?.label : ''
		},
		{
			titel: 'Gewicht',
			text: (n) => (typeof n.gewichtung === 'number' ? `${n.gewichtung} %` : '')
		},
		{ titel: 'Dauer', text: (n) => (n.dauer ? `${n.dauer} Min.` : '') }
	];

	let spalten = $derived(SPALTEN.filter((spalte) => nachweise.some((n) => spalte.text(n))));
</script>

{#if hatInfos}
	<section>
		<h2>Infos zum Modul</h2>

		<dl>
			{#if nachweise.length > 0}
				<div>
					<dt>Leistungsnachweise</dt>
					<dd>
						<table>
							<thead>
								<tr>
									<th scope="col">Bezeichnung</th>
									{#each spalten as spalte (spalte.titel)}
										<th scope="col">{spalte.titel}</th>
									{/each}
								</tr>
							</thead>
							<tbody>
								{#each nachweise as nachweis, i (i)}
									<tr>
										<th scope="row">{nachweis.name}</th>
										{#each spalten as spalte (spalte.titel)}
											<td data-spalte={spalte.titel}>{spalte.text(nachweis)}</td>
										{/each}
									</tr>
								{/each}
							</tbody>
						</table>
					</dd>
				</div>
			{/if}
			{#if modul.sprache}
				<div>
					<dt>Sprache</dt>
					<dd>{modul.sprache}</dd>
				</div>
			{/if}
			{#if modul.praesenz}
				<div>
					<dt>Präsenzpflicht</dt>
					<dd class="text">{modul.praesenz}</dd>
				</div>
			{/if}
			{#if modul.notizen}
				<div>
					<dt>Eigene Notizen</dt>
					<dd class="text">{modul.notizen}</dd>
				</div>
			{/if}
		</dl>
	</section>
{/if}

<style>
	section {
		margin-top: var(--abstand-6);
		margin-bottom: var(--abstand-6);
	}

	h2 {
		margin-bottom: var(--abstand-3);
		font-size: 16px;
	}

	dl {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-4);
		margin: 0;
		padding: var(--abstand-4);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-gross);
		background: var(--farbe-karte);
		/* Lange Wörter (z. B. Links in Notizen) dürfen die Karte nicht sprengen */
		overflow-wrap: anywhere;
	}

	dt {
		color: var(--farbe-text-gedaempft);
		font-size: 13px;
		font-weight: 500;
	}

	dd {
		margin: var(--abstand-1) 0 0;
	}

	.text {
		white-space: pre-line;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		text-align: left;
	}

	th,
	td {
		padding: var(--abstand-2) var(--abstand-3) var(--abstand-2) 0;
		vertical-align: top;
	}

	thead th {
		color: var(--farbe-text-gedaempft);
		font-size: 12px;
		font-weight: 500;
	}

	tbody th {
		font-weight: 400;
	}

	tbody tr {
		border-top: 1px solid var(--farbe-rand);
	}

	/* Auf dem Handy untereinander: die Spaltennamen stehen dann vor jedem Wert. Sie gehören so auch
	   zum vorgelesenen Text, falls ein Screenreader die Tabelle wegen display: block nicht mehr als
	   Tabelle erkennt. */
	@media (max-width: 599px) {
		thead {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}

		tbody,
		tr,
		th,
		td {
			display: block;
		}

		tr {
			padding: var(--abstand-2) 0;
		}

		th,
		td {
			padding: 0;
		}

		td {
			color: var(--farbe-text-gedaempft);
		}

		td::before {
			content: attr(data-spalte) ': ';
		}

		td:empty {
			display: none;
		}
	}
</style>
