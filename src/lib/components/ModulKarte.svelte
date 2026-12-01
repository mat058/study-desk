<!--
	Karte für ein Modul in der Übersicht (Mockup M07): Farbbalken links, Name, «PT · 6 ECTS», Dozierende.
	Die Zeile «2 offen · nächste 22.11.» und der Fortschrittsbalken kommen mit AP 6 (Abgaben).
	Die ganze Karte ist klickbar: Der Link im Namen wird mit ::after über die Karte gelegt.
-->
<script>
	// mitSemester: bei «Alle Semester» steht das Semester auf der Karte, sonst ist es aus dem Kopf klar
	let { modul, mitSemester = false } = $props();

	// «PT · 6 ECTS» bzw. «PT · 6 ECTS · HS26»; als Liste mit join, damit die Trennzeichen immer Abstand haben
	let meta = $derived(
		[modul.kuerzel, `${modul.ects} ECTS`, mitSemester ? modul.semester : null]
			.filter(Boolean)
			.join(' · ')
	);

	// Die Farbe kommt aus der Datenbank; nur ein echter Hex-Wert wird in den Style übernommen
	let farbe = $derived(/^#[0-9a-f]{6}$/i.test(modul.farbe) ? modul.farbe : '#64748b');
</script>

<article class="karte" style:--modul-farbe={farbe}>
	<h2><a href="/module/{modul._id}">{modul.name}</a></h2>
	<p class="meta">{meta}</p>
	{#if modul.dozierende}
		<p class="dozierende">{modul.dozierende}</p>
	{/if}
	<p class="status">noch keine Abgaben</p>
</article>

<style>
	.karte {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--abstand-1);
		padding: var(--abstand-4);
		border: 1px solid var(--farbe-rand);
		border-left: 6px solid var(--modul-farbe);
		border-radius: var(--radius-gross);
		background: var(--farbe-karte);
	}

	.karte:hover {
		border-color: var(--modul-farbe);
	}

	h2 {
		font-size: 16px;
	}

	h2 a {
		color: inherit;
		text-decoration: none;
	}

	/* Macht die ganze Karte zur Klickfläche */
	h2 a::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	.meta,
	.dozierende {
		margin: 0;
		color: var(--farbe-text-gedaempft);
	}

	.dozierende {
		font-size: 12px;
	}

	.status {
		margin: var(--abstand-2) 0 0;
		color: var(--farbe-text-gedaempft);
	}
</style>
