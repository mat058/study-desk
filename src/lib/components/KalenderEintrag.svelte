<!--
	Ein Termin im Kalender (10i, D50): ein kurzer Knopf in der Modulfarbe. Er öffnet ein kleines Fenster
	mit Termin, Status-Auswahl und Zahnrad. Das Fenster ist ein natives popover wie die Status-Auswahl:
	Es geht mit der Tastatur, mit Escape und ohne JavaScript.
	abgabe: Zeile aus bereiteZeileAuf. filter: geht mit Status-Wechsel und Bearbeiten mit, damit man
	wieder im selben Monat landet.
-->
<script>
	import Badge from '#lib/components/Badge.svelte';
	import BearbeitenLink from '#lib/components/BearbeitenLink.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import StatusButton from '#lib/components/StatusButton.svelte';
	import Termin from '#lib/components/Termin.svelte';
	import TypMarke from '#lib/components/TypMarke.svelte';
	import { TYPEN } from '#lib/konstanten.js';
	import { sichereFarbe } from '#lib/module.js';
	import { filterParameter, labelFuer } from '#lib/abgaben.js';
	import { setzeUnterKnopf, haltImFenster, schliessePopover } from '#lib/popover.js';

	let { abgabe, filter } = $props();

	let icon = $derived(TYPEN.find((typ) => typ.wert === abgabe.typ)?.icon ?? '');
	// idZusatz: Der Termin steht an mehreren Tagen (ganze Woche), dann müssen die IDs verschieden sein
	let zusatz = $derived(abgabe.idZusatz ?? '');
	let fensterId = $derived(`fenster-${abgabe._id}${zusatz}`);
	// Was Farbe und Zeichen zeigen, auch als Text für Screenreader. «Erledigt» steht schon im Status.
	let zustandText = $derived.by(() => {
		if (!abgabe.rueckstand) return '';
		return abgabe.zustand === 'vorbei' ? 'Verpasst' : 'Überfällig';
	});

	let knopf;
	let fenster;

	function vorDemOeffnen(event) {
		if (event.newState === 'open') setzeUnterKnopf(knopf, fenster);
	}

	function nachDemOeffnen(event) {
		if (event.newState === 'open') haltImFenster(knopf, fenster);
	}
</script>

<svelte:window
	onscroll={() => schliessePopover(fenster)}
	onresize={() => schliessePopover(fenster)}
/>

<!-- Die Id ist der Anker, zu dem man nach einem Statuswechsel zurückspringt -->
<button
	bind:this={knopf}
	type="button"
	id="termin-{abgabe._id}{zusatz}"
	class="eintrag {abgabe.rueckstand ? 'ueberfaellig' : abgabe.zustand}"
	class:uebung={abgabe.typ === 'uebung'}
	style:--farbe={sichereFarbe(abgabe.modul.farbe)}
	popovertarget={fensterId}
	title="{abgabe.modul.kuerzel} · {abgabe.titel} ({abgabe.statusLabel})"
>
	<Icon name={icon} groesse={14} />
	{#if abgabe.rueckstand}
		<Icon name="circle-alert" groesse={14} />
	{:else if abgabe.zustand === 'erledigt'}
		<span aria-hidden="true">✓</span>
	{/if}
	<!-- Eigenes Zeichen, sonst sähe man den Wechsel auf «In Arbeit» im Kalender nicht -->
	{#if abgabe.status === 'in-arbeit'}
		<span aria-hidden="true">◐</span>
	{/if}
	<span class="text">{abgabe.modul.kuerzel} · {abgabe.titel}</span>
	<span class="nur-screenreader">
		, {labelFuer(TYPEN, abgabe.typ)}, {abgabe.statusLabel}{zustandText
			? `, ${zustandText}`
			: ''}{abgabe.ganzeWoche ? ', ganze Woche' : ''}
	</span>
</button>

<div
	bind:this={fenster}
	id={fensterId}
	class="fenster"
	popover="auto"
	role="group"
	aria-label="{abgabe.typLabel} «{abgabe.titel}»"
	onbeforetoggle={vorDemOeffnen}
	ontoggle={nachDemOeffnen}
>
	<div class="kopf">
		<strong>{abgabe.titel}</strong>
		<button
			type="button"
			class="schliessen"
			popovertarget={fensterId}
			popovertargetaction="hide"
			aria-label="Schliessen"
		>
			<Icon name="x" groesse={16} />
		</button>
	</div>
	<p>
		<a class="modul-link" href="/module/{abgabe.modul._id}">
			<Badge variante="modul" farbe={abgabe.modul.farbe}>{abgabe.modul.kuerzel}</Badge>
			<span class="nur-screenreader">Modul {abgabe.modul.name}</span>
		</a>
		<TypMarke typ={abgabe.typ} />
	</p>
	<p><Termin {abgabe} /></p>
	{#if abgabe.ort}
		<p class="ort">{abgabe.ort}</p>
	{/if}
	<div class="fuss">
		<StatusButton {abgabe} {filter} idZusatz={zusatz} />
		<BearbeitenLink {abgabe} href="/abgaben/{abgabe._id}?{filterParameter(filter)}" />
	</div>
</div>

<style>
	.eintrag {
		display: flex;
		align-items: center;
		gap: var(--abstand-1);
		width: 100%;
		padding: 2px var(--abstand-1);
		border: 1px solid transparent;
		border-left: 3px solid var(--farbe);
		border-radius: var(--radius-klein);
		background: color-mix(in srgb, var(--farbe) 18%, white);
		color: var(--farbe-text);
		font-size: 12px;
		text-align: left;
		cursor: pointer;
		scroll-margin-top: 80px;
	}

	.eintrag:hover {
		border-color: var(--farbe);
	}

	/* Übungen sind dezenter als Prüfungen und Abgaben (viele pro Semester) */
	.uebung {
		background: var(--farbe-karte);
	}

	/* Eine Zeile pro Termin, der volle Titel steht im Fenster und im Tooltip */
	.text {
		min-width: 0;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.ueberfaellig {
		border-color: var(--farbe-fehler);
		border-left-color: var(--farbe);
		background: var(--farbe-fehler-bg);
		color: var(--farbe-fehler);
		font-weight: 600;
	}

	/* Vergangene Präsenzpflicht: nur ausgegraut */
	.erledigt,
	.vorbei {
		color: var(--farbe-text-gedaempft);
	}

	.erledigt .text {
		text-decoration: line-through;
	}

	.fenster {
		width: min(20rem, calc(100vw - 16px));
		padding: var(--abstand-3);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
		color: var(--farbe-text);
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
		font-size: 14px;
		overflow-wrap: anywhere;
	}

	/* Nur im offenen Zustand: ein `display` ohne diese Bedingung würde das Fenster immer zeigen */
	.fenster:popover-open {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-2);
	}

	.kopf,
	.fuss {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--abstand-2);
	}

	p {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--abstand-2);
		margin: 0;
	}

	.ort {
		color: var(--farbe-text-gedaempft);
		font-size: 13px;
	}

	.schliessen {
		display: inline-grid;
		flex-shrink: 0;
		place-items: center;
		width: 44px;
		height: 44px;
		border: none;
		border-radius: var(--radius-knopf);
		background: transparent;
		color: var(--farbe-text-gedaempft);
		cursor: pointer;
	}

	.schliessen:hover {
		background: var(--farbe-flaeche);
	}

	/* Tagesliste (wie in AbgabenKalender): grosse Trefffläche auch auf dem Tablet */
	@media (max-width: 1023px) {
		.eintrag {
			min-height: 44px;
			font-size: 14px;
		}
	}
</style>
