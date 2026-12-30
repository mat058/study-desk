<!--
	Kanban der Abgaben (Mockup M05, D17, D43, D52): drei Spalten Offen · In Arbeit · Erledigt.
	Der Status wechselt mit demselben StatusButton wie in der Liste. Mit Maus und JavaScript lassen sich
	Karten zusätzlich in eine andere Spalte ziehen (natives HTML-Drag-and-drop, ohne Bibliothek).
	Ab 768 px nebeneinander, darunter untereinander.
	abgaben: Zeilen aus load, schon gefiltert und sortiert; die Spalten bildet gruppiereNachStatus.
	filter: geht mit dem Statuswechsel mit, damit man im Kanban bleibt.
-->
<script>
	import { SvelteSet } from 'svelte/reactivity';
	import { deserialize } from '$app/forms';
	import { refreshAll } from '$app/navigation';
	import Badge from '#lib/components/Badge.svelte';
	import BearbeitenLink from '#lib/components/BearbeitenLink.svelte';
	import StatusButton from '#lib/components/StatusButton.svelte';
	import TypMarke from '#lib/components/TypMarke.svelte';
	import Termin from '#lib/components/Termin.svelte';
	import Toast from '#lib/components/Toast.svelte';
	import { STATI } from '#lib/konstanten.js';
	import {
		ERLEDIGT_SICHTBAR,
		teileSpalte,
		gruppiereNachStatus,
		filterParameter,
		labelFuer,
		bearbeitenAdresse
	} from '#lib/abgaben.js';

	let { abgaben, filter } = $props();

	// Kopie zum Anzeigen: Beim Ziehen wird sie sofort geändert, neue Daten vom Server überschreiben sie
	let zeilen = $derived(abgaben);
	let spalten = $derived(gruppiereNachStatus(zeilen));
	// Erledigt kann lang werden: die ersten 5 sichtbar, der Rest aufklappbar (Mockup M05, Entscheid D43)
	let erledigt = $derived(teileSpalte(spalten.erledigt, ERLEDIGT_SICHTBAR));
	let weitereOffen = $state(false);

	// Ziehen nur mit Mauszeiger: Auf dem Touchscreen würde es das Scrollen stören. $effect läuft nur im
	// Browser, ohne JavaScript bleibt ziehbar also false.
	let ziehbar = $state(false);
	$effect(() => {
		const maus = window.matchMedia('(pointer: fine)');
		const merken = () => (ziehbar = maus.matches);
		merken();
		maus.addEventListener('change', merken);
		return () => maus.removeEventListener('change', merken);
	});

	let gezogen = $state(null); // die Karte, die gerade gezogen wird
	const speichert = new SvelteSet(); // IDs, deren neuer Status noch unterwegs ist
	let fehlermeldung = $state(null);

	const darfIn = (abgabe, status) => abgabe.stati.some((eintrag) => eintrag.wert === status);

	function ziehenBeginnt(event, abgabe) {
		gezogen = abgabe;
		event.dataTransfer.effectAllowed = 'move';
		// Firefox zieht nur, wenn Daten gesetzt sind
		event.dataTransfer.setData('text/plain', abgabe.titel);
	}

	// preventDefault heisst beim Drag-and-drop: «hier darf man loslassen»
	function ueberSpalte(event, status) {
		if (gezogen && darfIn(gezogen, status)) event.preventDefault();
	}

	function losgelassen(event, status) {
		if (!gezogen || !darfIn(gezogen, status)) return;
		event.preventDefault();
		const abgabe = gezogen;
		// Hier zurücksetzen: Die Karte verlässt ihre Spalte, «dragend» kommt dann nicht mehr sicher
		gezogen = null;
		if (abgabe.status !== status) verschiebe(abgabe, status);
	}

	function ersetze(neu) {
		zeilen = zeilen.map((zeile) => (zeile._id === neu._id ? neu : zeile));
	}

	// Karte sofort umsetzen, dann dieselbe Action wie die Status-Auswahl aufrufen
	async function verschiebe(abgabe, ziel) {
		fehlermeldung = null;
		speichert.add(abgabe._id);
		ersetze({ ...abgabe, status: ziel, statusLabel: labelFuer(STATI, ziel) });
		// Sonst läge die Karte unsichtbar unter «+ N weitere»
		if (spalten.erledigt.findIndex((zeile) => zeile._id === abgabe._id) >= ERLEDIGT_SICHTBAR) {
			weitereOffen = true;
		}

		const daten = filterParameter(filter);
		daten.set('id', abgabe._id);
		daten.set('von', abgabe.status);
		daten.set('ziel', ziel);
		try {
			const antwort = await fetch('/abgaben?/status', {
				method: 'POST',
				body: daten,
				headers: { accept: 'application/json', 'x-sveltekit-action': 'true' }
			});
			const ergebnis = deserialize(await antwort.text());
			if (ergebnis.type === 'error' || ergebnis.type === 'failure') throw new Error(ergebnis.type);
			// Lädt die Daten neu, inklusive einer Meldung der Action (Flash-Cookie)
			await refreshAll();
		} catch {
			ersetze(abgabe);
			fehlermeldung = {
				art: 'fehler',
				text: `Status von «${abgabe.titel}» konnte nicht bestätigt werden. Bitte Seite neu laden.`
			};
		} finally {
			speichert.delete(abgabe._id);
		}
	}
</script>

{#key fehlermeldung}
	<Toast flash={fehlermeldung} />
{/key}

<!-- Eine Karte; als Snippet, weil sie in der Spalte und im aufklappbaren Rest gleich aussieht -->
{#snippet karte(abgabe)}
	<!-- inert: Während des Speicherns ist die Karte gesperrt -->
	<li
		class="karte"
		class:speichert={speichert.has(abgabe._id)}
		draggable={ziehbar && !speichert.has(abgabe._id)}
		inert={speichert.has(abgabe._id)}
		ondragstart={(event) => ziehenBeginnt(event, abgabe)}
		ondragend={() => (gezogen = null)}
	>
		<div class="kopf">
			<a
				class="modul-link"
				href="/module/{abgabe.modul._id}"
				title={abgabe.modul.name}
				draggable="false"
			>
				<span aria-hidden="true">
					<Badge variante="modul" farbe={abgabe.modul.farbe}>{abgabe.modul.kuerzel}</Badge>
				</span>
				<span class="nur-screenreader">Modul {abgabe.modul.kuerzel} – {abgabe.modul.name}</span>
			</a>
			<Badge variante={abgabe.prioritaet}>{abgabe.prioLabel}</Badge>
		</div>
		<!-- Gleiches Ziel wie das Zahnrad. draggable="false": Sonst zöge man den Link statt der Karte -->
		<a class="titel" href={bearbeitenAdresse(abgabe._id, filter)} draggable="false"
			>{abgabe.titel}</a
		>
		<p class="details">
			<Termin {abgabe} />
			<span class="typ">· <TypMarke typ={abgabe.typ} /></span>
		</p>
		<div class="fuss">
			<BearbeitenLink {abgabe} href={bearbeitenAdresse(abgabe._id, filter)} />
			<StatusButton {abgabe} {filter} />
		</div>
	</li>
{/snippet}

<div class="kanban" class:ziehbar>
	{#each STATI as stand (stand.wert)}
		{@const karten = stand.wert === 'erledigt' ? erledigt.sichtbar : spalten[stand.wert]}
		<section
			class="spalte"
			class:gesperrt={gezogen && !darfIn(gezogen, stand.wert)}
			aria-labelledby="spalte-{stand.wert}"
			ondragover={(event) => ueberSpalte(event, stand.wert)}
			ondrop={(event) => losgelassen(event, stand.wert)}
		>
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
				<details bind:open={weitereOffen}>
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
		border-radius: var(--radius-karte);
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
		border: 2px dashed var(--farbe-feldrand);
		border-radius: var(--radius-karte);
		color: var(--farbe-text-gedaempft);
		text-align: center;
	}

	.karte {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-2);
		padding: var(--abstand-3);
		border: 1px solid transparent;
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
	}

	/* Alle Spalten gleich hoch, damit auch eine leere eine grosse Ablagefläche ist */
	.kanban.ziehbar {
		align-items: stretch;
	}

	.ziehbar .karte {
		cursor: grab;
	}

	.karte.speichert {
		opacity: 0.6;
	}

	/* Beim Ziehen: Spalten, die diesen Termin nicht annehmen */
	.spalte.gesperrt {
		opacity: 0.4;
	}

	.kopf,
	.fuss {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--abstand-2);
	}

	.modul-link {
		border-radius: var(--radius-knopf);
	}

	.modul-link:hover {
		opacity: 0.8;
	}

	.titel {
		color: inherit;
		font-weight: 500;
		text-decoration: none;
		overflow-wrap: anywhere;
	}

	.titel:hover {
		text-decoration: underline;
	}

	/* Handy: 44 px Trefffläche */
	@media (max-width: 767px) {
		.titel {
			display: flex;
			align-items: center;
			min-height: 44px;
		}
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

	details {
		margin-top: var(--abstand-3);
	}

	/* Dunkler Akzent: auf der grauen Spalte sonst unter 4.5:1 Kontrast */
	summary {
		color: var(--farbe-akzent-dunkel);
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
