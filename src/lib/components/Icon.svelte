<!--
	Icons von Lucide (https://lucide.dev), ISC-Lizenz, Copyright Lucide Icons and Contributors.
	Lizenztext: docs/03-decide/mockup-review/icons/LICENSE-lucide.txt, Eintrag in docs/sources.md.
	Pfade aus den SVG-Dateien in docs/03-decide/mockup-review/icons/ übernommen, ohne feste Farbe
	und ohne Hintergrund-Kachel (Mockup-Befund 2). Die Farbe kommt über currentColor vom Elternelement.
	Ein neues Icon: Pfade aus der Lucide-Datei als weiteren {:else if}-Zweig einfügen.
-->
<script>
	// name: welches Icon, groesse: Breite und Höhe in Pixel
	let { name, groesse = 16 } = $props();
</script>

<!-- aria-hidden: Das Icon ist Schmuck, der Text daneben sagt, worum es geht -->
<svg
	xmlns="http://www.w3.org/2000/svg"
	width={groesse}
	height={groesse}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="2"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	focusable="false"
>
	{#if name === 'dashboard'}
		<!-- layout-dashboard -->
		<rect width="7" height="9" x="3" y="3" rx="1" />
		<rect width="7" height="5" x="14" y="3" rx="1" />
		<rect width="7" height="9" x="14" y="12" rx="1" />
		<rect width="7" height="5" x="3" y="16" rx="1" />
	{:else if name === 'abgaben'}
		<!-- list-checks -->
		<path d="M13 5h8" />
		<path d="M13 12h8" />
		<path d="M13 19h8" />
		<path d="m3 17 2 2 4-4" />
		<path d="m3 7 2 2 4-4" />
	{:else if name === 'calendar'}
		<!-- calendar: Menüpunkt «Kalender» -->
		<path d="M8 2v3" />
		<path d="M16 2v3" />
		<rect x="3" y="3" width="18" height="18" rx="2" />
		<path d="M3 9h18" />
	{:else if name === 'module'}
		<!-- book-open -->
		<path d="M12 5v16" />
		<path
			d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z"
		/>
	{:else if name === 'timer'}
		<!-- timer: Menüpunkt «Lernzeit» -->
		<line x1="10" x2="14" y1="2" y2="2" />
		<line x1="12" x2="15" y1="14" y2="11" />
		<circle cx="12" cy="14" r="8" />
	{:else if name === 'noten'}
		<!-- chart-column -->
		<path d="M3 3v16a2 2 0 0 0 2 2h16" />
		<path d="M18 17V9" />
		<path d="M13 17V5" />
		<path d="M8 17v-3" />
	{:else if name === 'einstellungen'}
		<!-- settings -->
		<path
			d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"
		/>
		<circle cx="12" cy="12" r="3" />
	{:else if name === 'menu'}
		<!-- menu: Menü-Button auf schmalen Bildschirmen -->
		<path d="M4 5h16" />
		<path d="M4 12h16" />
		<path d="M4 19h16" />
	{:else if name === 'x'}
		<!-- x: Menü schliessen -->
		<path d="M18 6 6 18" />
		<path d="m6 6 12 12" />
	{:else if name === 'upload'}
		<!-- upload: Ablagefläche beim PDF-Import -->
		<path d="M12 3v12" />
		<path d="m17 8-5-5-5 5" />
		<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
	{:else if name === 'circle-check'}
		<!-- circle-check: Erfolgs-Toast -->
		<circle cx="12" cy="12" r="10" />
		<path d="m16 9-5.5 5.5L8 12" />
	{:else if name === 'file-up'}
		<!-- file-up: Typ «Abgabe» -->
		<path
			d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"
		/>
		<path d="M14 2v5a1 1 0 0 0 1 1h5" />
		<path d="M12 12v6" />
		<path d="m15 15-3-3-3 3" />
	{:else if name === 'graduation-cap'}
		<!-- graduation-cap: Typ «Prüfung» -->
		<path
			d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"
		/>
		<path d="M22 10v6" />
		<path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />
	{:else if name === 'presentation'}
		<!-- presentation: Typ «Präsentation» -->
		<path d="M2 3h20" />
		<path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3" />
		<path d="m7 21 5-5 5 5" />
	{:else if name === 'pencil'}
		<!-- pencil: Typ «Übung» -->
		<path
			d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"
		/>
		<path d="m15 5 4 4" />
	{:else if name === 'user-check'}
		<!-- user-check: Typ «Präsenzpflicht» -->
		<path d="m16 11 2 2 4-4" />
		<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
		<circle cx="9" cy="7" r="4" />
	{:else if name === 'chevron-right'}
		<!-- chevron-right: Kennzahl-Block, der zu einer Seite führt -->
		<path d="m9 18 6-6-6-6" />
	{:else if name === 'circle-alert'}
		<!-- circle-alert: Fehler-Toast -->
		<circle cx="12" cy="12" r="10" />
		<line x1="12" x2="12" y1="8" y2="12" />
		<line x1="12" x2="12.01" y1="16" y2="16" />
	{/if}
</svg>

<style>
	svg {
		flex-shrink: 0; /* in Flex-Zeilen nicht zusammendrücken */
	}
</style>
