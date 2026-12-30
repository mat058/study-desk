<!--
	Modul-Space (Mockup M08, US-06, US-14): Kopf mit Modulfarbe, Mini-Kennzahlen und alle Abgaben des Moduls
	mit Status-Button und Notizen.
	Unter den Terminen stehen die «Infos zum Modul» (US-17).
	Ein Klick auf den Titel klappt die Details auf (D53). Der Status-Button führt danach wieder hierher (ruecksprungZiel, AP 8).
	Bewusst nicht (Erweiterungen, keine toten Links, D33/D41): Archivieren,
	To-dos am Modul, Modulnote mit «Einstellen» (M15).
-->
<script>
	import { sichereFarbe, mailtoAdresse, ordneNachweise } from '#lib/module.js';
	import KpiKarte from '#lib/components/KpiKarte.svelte';
	import AbgabenTabelle from '#lib/components/AbgabenTabelle.svelte';
	import UebungenGruppe from '#lib/components/UebungenGruppe.svelte';
	import { teileUebungen } from '#lib/abgaben.js';
	import LeerZustand from '#lib/components/LeerZustand.svelte';
	import TerminDetails from '#lib/components/TerminDetails.svelte';
	import ModulInfos from '#lib/components/ModulInfos.svelte';
	import NachweisListe from '#lib/components/NachweisListe.svelte';

	let { data, form } = $props();

	// «PT · 6 ECTS · HS26» (alles Pflichtfelder)
	let unterzeile = $derived(
		[data.modul.kuerzel, `${data.modul.ects} ECTS`, data.modul.semester].join(' · ')
	);

	let farbe = $derived(sichereFarbe(data.modul.farbe));
	let hierher = $derived(`/module/${data.modul._id}`);
	let neueAbgabe = $derived(`/abgaben/neu?modul=${data.modul._id}`);
	// Ab drei Übungen stehen sie zusammengeklappt unter den anderen Terminen (10l)
	let gruppen = $derived(teileUebungen(data.abgaben));
	let nachweise = $derived(ordneNachweise(data.modul.leistungsnachweise, data.abgaben));
	// Im Space sieht man immer alle Abgaben des Moduls, auch erledigte
	let filter = $derived({ status: 'alle', modulId: data.modul._id });
</script>

<svelte:head>
	<title>{data.modul.name} · StudyDesk</title>
</svelte:head>

<a class="zurueck" href="/module">← Alle Module</a>

<header style:--modul-farbe={farbe}>
	<div>
		<h1>{data.modul.name}</h1>
		<p class="unterzeile">{unterzeile}</p>
		{#if data.modul.dozierende}
			<p class="dozierende">{data.modul.dozierende}</p>
		{/if}
		{#if data.modul.dozierendeEmail}
			<p class="dozierende">
				<a href={mailtoAdresse(data.modul.dozierendeEmail)}>{data.modul.dozierendeEmail}</a>
			</p>
		{/if}
	</div>
	<div class="knoepfe">
		<a class="button zweitrangig" href="/module/{data.modul._id}/import">Semesterplan importieren</a
		>
		<a class="button zweitrangig" href="/module/{data.modul._id}/bearbeiten">Bearbeiten</a>
		<a class="button" href={neueAbgabe}>+ Termin</a>
	</div>
</header>

<div class="kennzahlen">
	<KpiKarte titel="Offen" wert={data.zaehler.offen} untertitel="inkl. in Arbeit" ton="blau" />
	<KpiKarte
		titel="Überfällig"
		wert={data.zaehler.ueberfaellig}
		warnung={data.zaehler.ueberfaellig > 0}
		ton={data.zaehler.ueberfaellig > 0 ? 'rot' : ''}
	/>
	<KpiKarte
		titel="Erledigt"
		wert="{data.zaehler.erledigt} / {data.zaehler.gesamt}"
		ton="gruen"
		anteil={data.zaehler.gesamt > 0 ? data.zaehler.erledigt / data.zaehler.gesamt : 0}
	/>
</div>

<section>
	<h2>Termine</h2>
	{#if data.abgaben.length > 0}
		{#snippet details()}
			<!-- Nach einem Fehler gelten die Eingaben aus der Action, sonst der gespeicherte Stand -->
			<TerminDetails
				abgabe={data.offen}
				nachweis={nachweise.zuTermin.get(data.offen._id)}
				werte={form?.id === data.offen._id ? form.werte : undefined}
				fehler={form?.id === data.offen._id ? form.fehler : undefined}
				schliessenHref="{hierher}#termin-{data.offen._id}"
			/>
		{/snippet}
		{#if gruppen.rest.length > 0}
			<AbgabenTabelle
				abgaben={gruppen.rest}
				{filter}
				zurueck={hierher}
				mitModul={false}
				offenId={data.offen?._id}
				{details}
			/>
		{/if}
		{#if gruppen.uebungen.length > 0}
			<UebungenGruppe
				abgaben={gruppen.uebungen}
				{filter}
				zurueck={hierher}
				offenId={data.offen?._id}
				{details}
			/>
		{/if}
	{:else}
		<LeerZustand
			titel="Noch keine Termine in diesem Modul"
			text="Erfasse den ersten Termin – das Modul ist im Formular schon gewählt."
		>
			{#snippet aktion()}
				<a class="button" href={neueAbgabe}>+ Termin</a>
			{/snippet}
		</LeerZustand>
	{/if}
	{#if nachweise.ohne.length > 0}
		<NachweisListe nachweise={nachweise.ohne} href={neueAbgabe} />
	{/if}
</section>

<ModulInfos modul={data.modul} />

<style>
	.zurueck {
		display: inline-block;
		margin-bottom: var(--abstand-4);
		color: var(--farbe-text-gedaempft);
		text-decoration: none;
	}

	header {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: flex-start;
		gap: var(--abstand-4);
		margin-bottom: var(--abstand-6);
		padding-left: var(--abstand-4);
		border-left: 6px solid var(--modul-farbe);
	}

	.unterzeile,
	.dozierende {
		margin: var(--abstand-1) 0 0;
		color: var(--farbe-text-gedaempft);
	}

	.knoepfe {
		display: flex;
		gap: var(--abstand-3);
	}

	.button {
		display: inline-block;
		padding: var(--knopf-polster) var(--abstand-4);
		border: 1px solid var(--farbe-akzent);
		border-radius: var(--radius-knopf);
		background: var(--farbe-akzent);
		color: var(--farbe-text-auf-akzent);
		font-weight: 500;
		text-decoration: none;
	}

	.button:hover {
		background: var(--farbe-akzent-dunkel);
	}

	.button.zweitrangig {
		border-color: var(--farbe-rand);
		background: var(--farbe-karte);
		color: var(--farbe-text);
	}

	.button.zweitrangig:hover {
		background: var(--farbe-flaeche);
	}

	.kennzahlen {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: var(--abstand-4);
		margin-bottom: var(--abstand-6);
	}

	section h2 {
		margin-bottom: var(--abstand-3);
		font-size: 16px;
	}

	@media (max-width: 767px) {
		.knoepfe {
			flex-direction: column;
			width: 100%;
		}

		.knoepfe .button {
			text-align: center;
		}

		.kennzahlen {
			gap: var(--abstand-2);
		}
	}
</style>
