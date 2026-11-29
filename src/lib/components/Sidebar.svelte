<!--
	Eine Sidebar für alle Seiten der (app)-Gruppe (Mockup M03/M04, Befunde 2, 2a, 2b).
	Der aktive Eintrag wird aus der aktuellen Adresse abgeleitet, nicht von Hand gesetzt.
-->
<script>
	import { page } from '$app/state';
	import Icon from '#lib/components/Icon.svelte';
	import { NAV_EINTRAEGE, istAktiv, initialen } from '#lib/navigation.js';

	// name: angemeldeter User. Bis AP 3 (Login) ein Platzhalter, danach aus data.user
	let { name = 'Max Muster' } = $props();
</script>

<aside class="sidebar">
	<a class="logo" href="/">StudyDesk</a>

	<nav aria-label="Hauptnavigation">
		<ul>
			{#each NAV_EINTRAEGE as eintrag (eintrag.pfad)}
				<li>
					<!-- aria-current sagt Screenreadern, auf welcher Seite man ist; das CSS nutzt es für die Markierung -->
					<a
						href={eintrag.pfad}
						aria-current={istAktiv(eintrag.pfad, page.url.pathname) ? 'page' : undefined}
					>
						<Icon name={eintrag.icon} />
						{eintrag.titel}
					</a>
				</li>
			{/each}
		</ul>
	</nav>

	<div class="user">
		<span class="avatar" aria-hidden="true">{initialen(name)}</span>
		<div>
			<p class="user-name">{name}</p>
			<!-- Abmelden per POST, nicht per Link: ein Link könnte schon beim Vorladen abmelden. Endpunkt folgt in AP 3 -->
			<form method="POST" action="/abmelden">
				<button type="submit">Abmelden</button>
			</form>
		</div>
	</div>
</aside>

<style>
	.sidebar {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-6);
		height: 100%;
		padding: var(--abstand-6) var(--abstand-4);
		background: var(--farbe-sidebar);
		color: var(--farbe-sidebar-text);
	}

	/* Fokusrahmen hell, weil das Akzentgrün auf dem dunklen Hintergrund kaum sichtbar ist */
	.sidebar :focus-visible {
		outline-color: var(--farbe-icon);
	}

	.logo {
		font-size: 20px;
		font-weight: 700;
		color: inherit;
		text-decoration: none;
	}

	ul {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	nav a {
		display: flex;
		align-items: center;
		gap: var(--abstand-3);
		padding: var(--abstand-2) var(--abstand-3);
		border-radius: var(--radius-klein);
		color: inherit;
		text-decoration: none;
	}

	nav a :global(svg) {
		color: var(--farbe-icon);
	}

	nav a:hover {
		background: var(--farbe-sidebar-hover);
	}

	/* Aktiver Eintrag: Akzent-Hintergrund wie im Mockup */
	nav a[aria-current='page'] {
		background: var(--farbe-akzent);
		font-weight: 500;
	}

	nav a[aria-current='page'] :global(svg) {
		color: var(--farbe-sidebar-text);
	}

	/* User unten: margin-top auto schiebt den Block ans Ende der Spalte */
	.user {
		display: flex;
		align-items: center;
		gap: var(--abstand-3);
		margin-top: auto;
	}

	.avatar {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border-radius: 50%;
		background: var(--farbe-akzent);
		font-size: 12px;
		font-weight: 600;
	}

	.user-name {
		font-weight: 500;
	}

	/* Button sieht aus wie ein Link, bleibt aber ein Formular-Button */
	form button {
		padding: 0;
		border: none;
		background: none;
		color: var(--farbe-sidebar-text-gedaempft);
		font-size: 12px;
		cursor: pointer;
	}

	form button:hover {
		color: var(--farbe-sidebar-text);
		text-decoration: underline;
	}
</style>
