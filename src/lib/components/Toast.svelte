<!--
	Toast: kurze Rückmeldung nach einer Form Action (grün = Erfolg, rot = Fehler).
	Die Meldung kommt aus dem Flash-Cookie (src/lib/server/flash.js, gelesen in +layout.server.js).
	Wird einmal im Root-Layout eingebaut, damit auch /login nach dem Abmelden eine Meldung zeigen kann (D36).

	- Nicht nur über die Farbe erkennbar: Icon + Text + Rolle (Erfolg role="status", Fehler role="alert").
	- Erfolg verschwindet nach 5 Sekunden, ein Fehler bleibt bis zum Klick auf «×» (man darf ihn nicht verpassen).
	- Kein Fokus-Raub: Der Toast nimmt dem User den Fokus nicht weg, der Button ist per Tab erreichbar.
	- Ohne JavaScript ist der Toast sichtbar (serverseitig gerendert), nur Schliessen und Ausblenden brauchen JS.
-->
<script>
	import Icon from '#lib/components/Icon.svelte';

	const ERFOLG_SEKUNDEN = 5;

	let { flash } = $props();

	// Merkt sich, für welche Meldung der User (oder der Timer) den Toast geschlossen hat.
	// $state.raw: gespeichert wird das Objekt selbst, nicht ein Proxy davon, damit der Vergleich mit
	// === unten stimmt. Kommt später ein neues flash-Objekt, ist es ein anderes und der Toast erscheint wieder.
	let geschlossenFuer = $state.raw(null);

	const sichtbar = $derived(Boolean(flash) && geschlossenFuer !== flash);
	const istFehler = $derived(flash?.art === 'fehler');

	// Timer nur für Erfolg. Bei einem neuen flash räumt die Rückgabefunktion den alten Timer weg
	// und der neue startet bei 0.
	$effect(() => {
		if (flash?.art !== 'erfolg') return;
		const meldung = flash;
		const timer = setTimeout(() => {
			geschlossenFuer = meldung;
		}, ERFOLG_SEKUNDEN * 1000);
		return () => clearTimeout(timer);
	});

	function schliessen() {
		geschlossenFuer = flash;
	}
</script>

{#if sichtbar}
	<div
		class="toast"
		class:fehler={istFehler}
		class:erfolg={!istFehler}
		role={istFehler ? 'alert' : 'status'}
	>
		<Icon name={istFehler ? 'circle-alert' : 'circle-check'} groesse={20} />
		<p>{flash.text}</p>
		<button type="button" aria-label="Meldung schliessen" onclick={schliessen}>
			<Icon name="x" />
		</button>
	</div>
{/if}

<style>
	/* Über Sidebar (z-index 5) und Skip-Link (10) */
	.toast {
		position: fixed;
		top: var(--abstand-4);
		right: var(--abstand-4);
		z-index: 20;
		display: flex;
		align-items: center;
		gap: var(--abstand-3);
		width: max-content;
		max-width: min(380px, calc(100vw - 2 * var(--abstand-4)));
		padding: var(--abstand-3) var(--abstand-3) var(--abstand-3) var(--abstand-4);
		border: 1px solid currentColor;
		border-radius: var(--radius-gross);
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
	}

	.erfolg {
		background: var(--farbe-erfolg-bg);
		color: var(--farbe-erfolg);
	}

	.fehler {
		background: var(--farbe-fehler-bg);
		color: var(--farbe-fehler);
	}

	p {
		flex: 1;
		margin: 0;
		overflow-wrap: anywhere; /* lange Wörter (z. B. ein langer Name) sprengen den Toast nicht */
	}

	button {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		padding: 0;
		border: none;
		border-radius: var(--radius-klein);
		background: transparent;
		color: inherit;
		cursor: pointer;
	}

	button:hover {
		background: rgba(0, 0, 0, 0.08);
	}

	button:focus-visible {
		outline: 2px solid currentColor;
		outline-offset: 2px;
	}

	/* Handy: volle Breite, aber unter der Kopfzeile, damit der Menü-Button nicht verdeckt wird */
	@media (max-width: 767px) {
		.toast {
			top: calc(var(--kopfzeile-hoehe) + var(--abstand-2));
			right: var(--abstand-2);
			left: var(--abstand-2);
			width: auto;
			max-width: none;
		}
	}

	/* Einblenden von oben, nur wenn der User keine reduzierte Bewegung eingestellt hat */
	@media (prefers-reduced-motion: no-preference) {
		.toast {
			animation: einblenden 0.2s ease-out;
		}

		@keyframes einblenden {
			from {
				opacity: 0;
				transform: translateY(-8px);
			}
		}
	}
</style>
