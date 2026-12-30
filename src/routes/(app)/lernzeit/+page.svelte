<!-- Lernzeit (Mockup M11): Sessions erfassen und ansehen (US-33 bis US-35) -->
<script>
	import SessionTabelle from '#lib/components/SessionTabelle.svelte';
	import LernTimer from '#lib/components/LernTimer.svelte';
	import WochenKarte from '#lib/components/WochenKarte.svelte';

	// form: Antwort einer Timer-Action nach einem Fehler ({ fehler, werte, meldung })
	let { data, form } = $props();
</script>

<svelte:head>
	<title>Lernzeit · StudyDesk</title>
</svelte:head>

<header>
	<div>
		<h1>Lernzeit</h1>
		<p class="unterzeile">
			Diese Woche {data.total}{#if data.ziel}&nbsp;· Ziel {data.ziel.stunden} h{/if}
		</p>
	</div>
	<a class="button" href="/lernzeit/neu">+ Session nachtragen</a>
</header>

<div class="oben">
	<LernTimer
		timer={data.timer}
		modulOptionen={data.modulOptionen}
		fehler={form?.fehler ?? {}}
		werte={form?.werte}
		meldung={form?.meldung}
	/>
	<WochenKarte zeilen={data.woche} ziel={data.ziel} semester={data.semester} />
</div>

<section class="karte">
	<h2>{data.alle ? 'Alle Sessions' : 'Letzte Sessions'}</h2>
	{#if data.sessions.length > 0}
		<SessionTabelle sessions={data.sessions} />
		{#if data.gekuerzt}
			<p class="mehr"><a href="/lernzeit?alle=1">Alle anzeigen ({data.anzahl})</a></p>
		{/if}
	{:else}
		<p class="leer">Noch keine Lernzeit erfasst.</p>
	{/if}
</section>

<style>
	header {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: flex-start;
		gap: var(--abstand-4);
		margin-bottom: var(--abstand-6);
	}

	.unterzeile {
		margin-top: var(--abstand-1);
		color: var(--farbe-text-gedaempft);
	}

	.oben {
		display: grid;
		gap: var(--abstand-4);
		margin-bottom: var(--abstand-4);
	}

	/* Timer schmal, Woche breit wie im Mockup; darunter auf schmalen Bildschirmen untereinander */
	@media (min-width: 1100px) {
		.oben {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.85fr);
		}
	}

	.button {
		padding: var(--knopf-polster) var(--abstand-4);
		border: 1px solid var(--farbe-feldrand);
		border-radius: var(--radius-knopf);
		background: var(--farbe-karte);
		color: var(--farbe-text);
		font-weight: 500;
		text-decoration: none;
	}

	.karte {
		padding: var(--abstand-4);
		border: 1px solid transparent;
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
	}

	h2 {
		margin-bottom: var(--abstand-3);
		font-size: 16px;
	}

	.mehr {
		margin-top: var(--abstand-3);
	}

	.leer {
		color: var(--farbe-text-gedaempft);
	}
</style>
