<!--
	Landingpage (10r Teil G, Mockup M22). Öffentlich; wer unangemeldet «/» aufruft, landet hier.
	Das Foto ist dasselbe wie beim Login (siehe docs/sources.md), klar und ohne helle Schicht darüber.
	Die Aussagen in den drei Punkten beschreiben, was die App kann: ändert sich das, hier nachführen.
-->
<script>
	import hintergrund from '#lib/assets/login-hintergrund.webp';
	import Icon from '#lib/components/Icon.svelte';
	import PdfZuKalender from '#lib/components/PdfZuKalender.svelte';

	const punkte = [
		{
			icon: 'upload',
			titel: 'Semesterprogramm importieren',
			text: 'PDF hochladen, gefundene Termine prüfen, übernehmen. Du tippst nichts ab.'
		},
		{
			icon: 'calendar',
			titel: 'Termine planen',
			text: 'Als Liste, Kanban oder Kalender. Auf Wunsch auch in Apple oder Google Kalender.'
		},
		{
			icon: 'noten',
			titel: 'Noten im Griff',
			text: 'Gesamtschnitt über alle Semester, nach ECTS gewichtet, mit deinen Minuscredits.'
		}
	];
</script>

<svelte:head>
	<title>StudyDesk · Module, Termine und Noten an einem Ort</title>
	<meta
		name="description"
		content="StudyDesk liest die Termine aus deinem Semesterprogramm, zeigt, was als Nächstes ansteht, und rechnet deinen Schnitt aus."
	/>
</svelte:head>

<div class="seite">
	<!-- <main> umfasst Bühne und die drei Punkte, damit der Sprung zum Hauptinhalt beides erreicht -->
	<main>
		<div class="buehne" style:background-image="url({hintergrund})">
			<header class="spalte">
				<span class="logo">StudyDesk</span>
				<a class="anmelden" href="/login">Anmelden</a>
			</header>

			<div class="spalte inhalt">
				<div>
					<h1>Module, Termine und Noten an einem Ort</h1>
					<p class="einleitung">
						StudyDesk liest die Termine aus deinem Semesterprogramm, zeigt dir, was als Nächstes
						ansteht, und rechnet deinen Schnitt aus.
					</p>
					<a class="knopf" href="/registrieren">Konto erstellen</a>
				</div>
				<PdfZuKalender />
			</div>
		</div>

		<section class="spalte punkte" aria-label="Was StudyDesk kann">
			{#each punkte as { icon, titel, text } (titel)}
				<div>
					<span class="symbol"><Icon name={icon} groesse={32} /></span>
					<h2>{titel}</h2>
					<p>{text}</p>
				</div>
			{/each}
		</section>
	</main>

	<footer>
		<div class="spalte fuss">
			<p>Studienprojekt im Modul Prototyping · Foto: Martin Porter, Unsplash</p>
			<a href="/datenschutz">Datenschutz</a>
		</div>
	</footer>
</div>

<style>
	.seite {
		background: var(--farbe-karte);
		font-size: 16px;
	}

	/* Gemeinsame Spalte für alle Abschnitte */
	.spalte {
		max-width: 1920px;
		margin-inline: auto;
		padding-inline: clamp(var(--abstand-6), 5vw, 96px);
	}

	.buehne {
		/* Hell wie der Nebel, damit der dunkle Text auch ohne Foto lesbar ist */
		background-color: var(--farbe-neutral-bg);
		/* Am oberen Rand ausrichten: Dort ist Himmel, so bleibt der Kopf immer lesbar */
		background-position: center top;
		background-size: cover;
	}

	header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding-block: var(--abstand-6);
	}

	.logo {
		font-size: 24px;
		font-weight: 700;
	}

	.anmelden {
		padding-block: var(--abstand-3);
		color: var(--farbe-text);
		font-weight: 500;
		text-decoration: none;
	}

	.inhalt {
		display: grid;
		gap: var(--abstand-8);
		align-items: center;
		padding-block: var(--abstand-8) calc(var(--abstand-8) * 3);
	}

	h1 {
		max-width: 800px;
		font-size: clamp(32px, 4.2vw, 80px);
		letter-spacing: -0.02em;
		line-height: 1.1;
	}

	.einleitung {
		max-width: 34em;
		margin-block: var(--abstand-6) var(--abstand-8);
		font-size: clamp(17px, 1.5vw, 22px);
	}

	.knopf {
		display: block;
		padding: var(--abstand-4) var(--abstand-8);
		border-radius: var(--radius-gross);
		background: var(--farbe-akzent);
		color: var(--farbe-text-auf-akzent);
		font-weight: 500;
		text-align: center;
		text-decoration: none;
	}

	.knopf:hover {
		background: var(--farbe-akzent-dunkel);
	}

	.punkte {
		display: grid;
		gap: var(--abstand-8);
		padding-block: calc(var(--abstand-8) * 2);
	}

	.symbol {
		display: block;
		color: var(--farbe-akzent);
	}

	h2 {
		margin-block: var(--abstand-3) var(--abstand-2);
		font-size: 22px;
	}

	.punkte p,
	.fuss {
		color: var(--farbe-text-gedaempft);
	}

	footer {
		border-top: 1px solid var(--farbe-rand);
	}

	.fuss {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--abstand-3);
		padding-block: var(--abstand-8);
		font-size: 14px;
	}

	/* Handy: Ausschnitt nach links, damit der Text im Nebel steht (M22) */
	@media (max-width: 767px) {
		.buehne {
			background-position: 20% top;
		}
	}

	@media (min-width: 640px) {
		.knopf {
			display: inline-block;
		}
	}

	@media (min-width: 900px) {
		/* Proportion des Mockups: Eine flachere Bühne schiebt den Wald hinter den Text */
		.buehne {
			min-height: min(56.25vw, 1080px);
		}

		.inhalt {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		}

		.punkte {
			grid-template-columns: repeat(3, 1fr);
		}
	}
</style>
