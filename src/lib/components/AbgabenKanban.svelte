<!--
	Kanban der Abgaben (Mockup M05, D17, D43): drei Spalten Offen · In Arbeit · Erledigt.
	Kein Drag & Drop (D18): Der Status wechselt mit demselben StatusButton wie in der Liste, danach
	steht die Karte in der nächsten Spalte. Ab 768 px nebeneinander, darunter untereinander.
	spalten: { offen, 'in-arbeit', erledigt } aus gruppiereNachStatus, jede Spalte sortiert wie die Liste.
	filter: geht mit dem Status-Button mit, damit man nach dem Klick im Kanban bleibt.
-->
<script>
	import Badge from '#lib/components/Badge.svelte';
	import StatusButton from '#lib/components/StatusButton.svelte';
	import { STATI } from '#lib/konstanten.js';
	import { ERLEDIGT_SICHTBAR, teileSpalte } from '#lib/abgaben.js';

	let { spalten, filter } = $props();

	// Erledigt kann lang werden: die ersten 5 sichtbar, der Rest aufklappbar (Mockup M05, Entscheid D43)
	let erledigt = $derived(teileSpalte(spalten.erledigt, ERLEDIGT_SICHTBAR));
</script>

<!-- Eine Karte; als Snippet, weil sie in der Spalte und im aufklappbaren Rest gleich aussieht -->
{#snippet karte(abgabe)}
	<li class="karte">
		<div class="kopf">
			<a class="modul-link" href="/module/{abgabe.modul._id}" title={abgabe.modul.name}>
				<span aria-hidden="true">
					<Badge variante="modul" farbe={abgabe.modul.farbe}>{abgabe.modul.kuerzel}</Badge>
				</span>
				<span class="nur-screenreader">Modul {abgabe.modul.kuerzel} – {abgabe.modul.name}</span>
			</a>
			<Badge variante={abgabe.prioritaet}>{abgabe.prioLabel}</Badge>
		</div>
		<!-- Titel führt zum Bearbeiten; der Name enthält den sichtbaren Titel (wie «Bearbeiten» in der Liste) -->
		<a class="titel" href="/abgaben/{abgabe._id}" aria-label="«{abgabe.titel}» bearbeiten"
			>{abgabe.titel}</a
		>
		<p class="details">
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
			<span class="typ">· {abgabe.typLabel}</span>
		</p>
		<div class="fuss">
			<StatusButton {abgabe} {filter} zeigeNaechsten />
		</div>
	</li>
{/snippet}

<div class="kanban">
	{#each STATI as stand (stand.wert)}
		{@const karten = stand.wert === 'erledigt' ? erledigt.sichtbar : spalten[stand.wert]}
		<section class="spalte" aria-labelledby="spalte-{stand.wert}">
			<h2 id="spalte-{stand.wert}">
				{stand.label}
				<span class="zaehler">
					<span class="nur-screenreader">·</span>
					{spalten[stand.wert].length}
					<span class="nur-screenreader">
						{spalten[stand.wert].length === 1 ? 'Eintrag' : 'Einträge'}
					</span>
				</span>
			</h2>

			{#if spalten[stand.wert].length === 0}
				<p class="leer">Keine Einträge</p>
			{:else}
				<ul>
					{#each karten as abgabe (abgabe._id)}
						{@render karte(abgabe)}
					{/each}
				</ul>
			{/if}

			{#if stand.wert === 'erledigt' && erledigt.weitere.length > 0}
				<!-- <details> klappt ohne JavaScript auf und zu -->
				<details>
					<summary>+ {erledigt.weitere.length} weitere anzeigen</summary>
					<ul>
						{#each erledigt.weitere as abgabe (abgabe._id)}
							{@render karte(abgabe)}
						{/each}
					</ul>
				</details>
			{/if}
		</section>
	{/each}
</div>

<style>
	.kanban {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		align-items: start;
		gap: var(--abstand-4);
	}

	.spalte {
		padding: var(--abstand-3);
		border-radius: var(--radius-gross);
		background: var(--farbe-neutral-bg);
	}

	h2 {
		display: flex;
		align-items: center;
		gap: var(--abstand-2);
		margin: 0 0 var(--abstand-3);
		font-size: 15px;
	}

	.zaehler {
		min-width: 22px;
		padding: 0 var(--abstand-2);
		border-radius: 999px;
		background: var(--farbe-karte);
		font-size: 12px;
		font-weight: 600;
		text-align: center;
	}

	ul {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.leer {
		margin: 0;
		padding: var(--abstand-4);
		border: 2px dashed var(--farbe-rand);
		border-radius: var(--radius-gross);
		color: var(--farbe-text-gedaempft);
		text-align: center;
	}

	.karte {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-2);
		padding: var(--abstand-3);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-gross);
		background: var(--farbe-karte);
	}

	.kopf,
	.fuss {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--abstand-2);
	}

	.fuss {
		justify-content: flex-end;
	}

	.modul-link {
		border-radius: var(--radius-klein);
	}

	.modul-link:hover {
		opacity: 0.8;
	}

	.titel {
		color: var(--farbe-text);
		font-weight: 500;
		text-decoration: none;
	}

	.titel:hover {
		color: var(--farbe-akzent);
		text-decoration: underline;
	}

	.details {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--abstand-1);
		margin: 0;
		color: var(--farbe-text-gedaempft);
		font-size: 13px;
	}

	/* Überfällig: rot und fett, dazu das Badge (nicht nur über die Farbe, Mockup-Befund 5) */
	.rot {
		color: var(--farbe-fehler);
		font-weight: 600;
	}

	details {
		margin-top: var(--abstand-3);
	}

	summary {
		color: var(--farbe-akzent);
		font-size: 13px;
		font-weight: 500;
		cursor: pointer;
	}

	details[open] summary {
		margin-bottom: var(--abstand-3);
	}

	/* Handy: Spalten untereinander statt waagrecht scrollen */
	@media (max-width: 767px) {
		.kanban {
			grid-template-columns: 1fr;
		}
	}
</style>
