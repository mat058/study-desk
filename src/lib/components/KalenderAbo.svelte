<!--
	Kalender-Abo (US-27, D60): Link erstellen, kopieren, erneuern und beenden. Steht in den Einstellungen
	und im Fenster «Kalender abonnieren» im Kalender (10r).
	basis: Adresse der Einstellungen, wenn die Karte woanders steht. zurueck: Monat (JJJJ-MM), zu dem
	eine Aktion zurückführt; leer = Einstellungen.
-->
<script>
	import { onMount } from 'svelte';
	import Button from '#lib/components/Button.svelte';
	import Feld from '#lib/components/Feld.svelte';

	let { aboLink, basis = '', zurueck = '' } = $props();

	// «Link kopieren» braucht JavaScript, darum erst nach dem Laden zeigen
	let mitJs = $state(false);
	let kopiert = $state('');
	onMount(() => {
		mitJs = true;
	});

	async function kopiere() {
		try {
			await navigator.clipboard.writeText(aboLink);
			kopiert = 'Link kopiert.';
		} catch {
			kopiert = 'Kopieren ging nicht. Bitte den Link markieren und kopieren.';
		}
	}
</script>

<p class="text">
	Deine Termine erscheinen in Apple oder Google Kalender. Der Kalender liest nur: Änderungen machst
	du weiterhin in StudyDesk. Enthalten sind unerledigte Termine mit genauem Datum. Wie oft neu
	geladen wird, bestimmt das Kalender-Programm.
</p>
<p class="text"><strong>Wer den Link kennt, sieht diese Termine.</strong></p>

{#if aboLink}
	<div class="abo">
		<Feld
			name="aboLink"
			label="Dein Abo-Link"
			wert={aboLink}
			readonly
			onfocus={(ereignis) => ereignis.currentTarget.select()}
		/>
		<div class="aktionen">
			{#if mitJs}
				<Button type="button" onclick={kopiere}>Link kopieren</Button>
			{/if}
			<a href={aboLink.replace(/^https?:/, 'webcal:')}>In Kalender öffnen</a>
		</div>
		<p class="text" role="status">{kopiert}</p>
		<p class="text">
			Von Hand: Apple Kalender: Ablage → Neues Kalenderabonnement → Link einfügen. Google Kalender:
			Weitere Kalender → Per URL → Link einfügen.
		</p>
		<!-- details statt Rückfrage-Dialog: schützt vor Fehlklicks und geht ohne JavaScript -->
		<details>
			<summary>Link erneuern oder Abo beenden</summary>
			<p class="text">
				Der bisherige Link gilt dann sofort nicht mehr. Ein abonnierter Kalender bekommt keine
				Termine mehr.
			</p>
			<div class="aktionen">
				<form method="POST" action="{basis}?/aboErneuern">
					{#if zurueck}<input type="hidden" name="zurueck" value={zurueck} />{/if}
					<Button variante="gefahr">Link erneuern</Button>
				</form>
				<form method="POST" action="{basis}?/aboBeenden">
					{#if zurueck}<input type="hidden" name="zurueck" value={zurueck} />{/if}
					<Button variante="gefahr">Abo beenden</Button>
				</form>
			</div>
		</details>
	</div>
{:else}
	<form method="POST" action="{basis}?/aboErstellen">
		{#if zurueck}<input type="hidden" name="zurueck" value={zurueck} />{/if}
		<div class="knopf"><Button>Link erstellen</Button></div>
	</form>
{/if}

<style>
	form {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-4);
		margin-top: var(--abstand-4);
	}

	.text {
		margin-top: var(--abstand-2);
		color: var(--farbe-text-gedaempft);
	}

	.knopf {
		display: flex;
		justify-content: flex-end;
	}

	.abo {
		margin-top: var(--abstand-4);
	}

	.aktionen {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--abstand-4);
		margin-top: var(--abstand-3);
	}

	.aktionen form {
		margin-top: 0;
	}

	summary {
		margin-top: var(--abstand-3);
		padding: var(--abstand-2) 0;
		cursor: pointer;
	}
</style>
