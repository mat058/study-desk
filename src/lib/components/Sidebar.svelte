<!--
	Eine Sidebar für alle Seiten der (app)-Gruppe (Mockup M03/M04, Befunde 2, 2a, 2b).
	Der aktive Eintrag wird aus der aktuellen Adresse abgeleitet, nicht von Hand gesetzt.
-->
<script>
	import { page } from '$app/state';
	import { afterNavigate } from '$app/navigation';
	import Icon from '#lib/components/Icon.svelte';
	import { NAV_EINTRAEGE, eintragAdresse, istAktiv } from '#lib/navigation.js';
	import { initialen } from '#lib/name.js';

	// name: Name des angemeldeten Users (aus data.user, das (app)/+layout.server.js liefert)
	let { name } = $props();

	// Nur auf schmalen Bildschirmen (< 768 px) wichtig: ist das Menü aufgeklappt?
	let offen = $state(false);
	let menueButton;

	// Nach jedem Seitenwechsel das Menü wieder zuklappen
	afterNavigate(() => {
		offen = false;
	});

	// Escape schliesst das Menü und setzt den Fokus zurück auf den Button
	function beiTaste(event) {
		if (offen && event.key === 'Escape') {
			offen = false;
			menueButton.focus();
		}
	}
</script>

<svelte:window onkeydown={beiTaste} />

<!-- aria-current sagt Screenreadern, auf welcher Seite man ist; das CSS nutzt es für die Markierung -->
{#snippet navLink(eintrag)}
	<a
		class="eintrag"
		href={eintragAdresse(eintrag)}
		aria-current={istAktiv(eintrag, page.url) ? 'page' : undefined}
	>
		<Icon name={eintrag.icon} />
		{eintrag.titel}
	</a>
{/snippet}

<aside class="sidebar" class:offen>
	<div class="kopf">
		<a class="logo" href="/">StudyDesk</a>
		<!-- Nur unter 768 px sichtbar. aria-expanded sagt Screenreadern, ob das Menü offen ist -->
		<button
			class="menue-button"
			type="button"
			aria-label="Menü"
			aria-expanded={offen}
			aria-controls="sidebar-menue"
			onclick={() => (offen = !offen)}
			bind:this={menueButton}
		>
			<Icon name={offen ? 'x' : 'menu'} groesse={20} />
		</button>
	</div>

	<div class="menue" id="sidebar-menue">
		<nav aria-label="Hauptnavigation">
			<ul>
				{#each NAV_EINTRAEGE as eintrag (eintrag.titel)}
					<li>{@render navLink(eintrag)}</li>
				{/each}
			</ul>
		</nav>

		<div class="user">
			<span class="avatar" aria-hidden="true">{initialen(name)}</span>
			<div>
				<p class="user-name">{name}</p>
				<!-- Abmelden per POST, nicht per Link: ein Link könnte schon beim Vorladen abmelden (Endpunkt: abmelden/+server.js) -->
				<form method="POST" action="/abmelden">
					<button type="submit">Abmelden</button>
				</form>
			</div>
		</div>
		<a class="datenschutz" href="/datenschutz">Datenschutz</a>
	</div>
</aside>

<style>
	.sidebar {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-6);
		height: 100%;
		overflow-y: auto; /* in niedrigen Fenstern scrollen statt den User-Block abzuschneiden */
		padding: var(--abstand-6) var(--abstand-4);
		/* Liegt links, oben und unten am Rand an, nur rechts gerundet (D66) */
		border-radius: 0 24px 24px 0;
		background: var(--farbe-sidebar);
		color: var(--farbe-sidebar-text);
	}

	/* Fokusrahmen hell, weil das Akzentgrün auf dem dunklen Hintergrund kaum sichtbar ist */
	.sidebar :focus-visible {
		outline-color: var(--farbe-icon);
	}

	.kopf {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	/* Navigation und User; flex: 1, damit der User-Block unten steht */
	.menue {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: var(--abstand-6);
	}

	/* Auf dem Desktop gibt es keinen Menü-Button */
	.menue-button {
		display: none;
		place-items: center;
		width: 40px;
		height: 40px;
		padding: 0;
		border: none;
		border-radius: var(--radius-knopf);
		background: none;
		color: inherit;
		cursor: pointer;
	}

	.menue-button:hover {
		background: var(--farbe-sidebar-hover);
	}

	/* Schmale Bildschirme: Kopfzeile mit Menü-Button, Menü nur wenn aufgeklappt */
	@media (max-width: 767px) {
		.sidebar {
			gap: var(--abstand-4);
			padding: var(--abstand-2) var(--abstand-4);
			border-radius: 0;
		}

		.menue-button {
			display: grid;
		}

		.menue {
			display: none;
			padding-bottom: var(--abstand-4);
		}

		.sidebar.offen .menue {
			display: flex;
		}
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

	.eintrag {
		display: flex;
		align-items: center;
		gap: var(--abstand-3);
		padding: var(--abstand-2) var(--abstand-3);
		border-radius: var(--radius-feld);
		color: inherit;
		text-decoration: none;
	}

	.eintrag :global(svg) {
		color: var(--farbe-icon);
	}

	.eintrag:hover {
		background: var(--farbe-sidebar-hover);
	}

	/* Aktiver Eintrag: heller Hintergrund, dazu fett, damit er nicht nur über die Farbe erkennbar ist
	   (Barrierefreiheit) */
	.eintrag[aria-current='page'] {
		background: var(--farbe-icon);
		color: var(--farbe-sidebar);
		font-weight: 700;
	}

	.eintrag[aria-current='page'] :global(svg) {
		color: var(--farbe-sidebar);
	}

	/* User unten: margin-top auto schiebt ihn ans Ende der Spalte */
	.user {
		margin-top: auto;
		display: flex;
		align-items: center;
		gap: var(--abstand-3);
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

	.datenschutz {
		color: var(--farbe-sidebar-text-gedaempft);
		font-size: 12px;
		text-decoration: none;
	}

	.datenschutz:hover {
		color: var(--farbe-sidebar-text);
		text-decoration: underline;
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

	/* Ab 768 px grosszügiger; die Handy-Kopfzeile darunter bleibt kompakt. :global(svg) wegen Icon.svelte */
	@media (min-width: 768px) {
		.sidebar {
			padding: var(--abstand-8) 20px var(--abstand-6);
		}

		/* Logo bündig mit den Icons der Einträge */
		.logo {
			padding-left: 14px;
			font-size: 22px;
		}

		.eintrag {
			padding: 11px 14px;
			font-size: 15px;
		}

		.eintrag :global(svg) {
			flex: none;
			width: 20px;
			height: 20px;
		}

		.avatar {
			width: 36px;
			height: 36px;
		}
	}
</style>
