<!--
	Rückfrage vor dem Löschen (Mockup M14) als native <dialog>.
	Der Browser übernimmt, was sonst viel Code braucht: Hintergrund abdunkeln, Fokus im Dialog halten,
	Escape zum Schliessen. Der Dialog öffnet sich per JavaScript (showModal); ohne JavaScript
	lässt sich nicht löschen (bekannte Grenze, D37).
	- «Abbrechen» ist ein Formular mit method="dialog": es schliesst nur den Dialog.
	- «Endgültig löschen» schickt ein POST an die Action (aktion, z. B. «?/loeschen»).
	Wird in AP 6 auch für Abgaben benutzt.
-->
<script>
	// triggerText: Beschriftung des Buttons, der die Rückfrage öffnet
	let { triggerText, titel, text, bestaetigenText = 'Endgültig löschen', aktion } = $props();

	// Eigene IDs pro Instanz, falls eine Seite mehrere Rückfragen hat
	const id = $props.id();
	let dialog;
</script>

<button type="button" class="ausloeser" onclick={() => dialog.showModal()}>{triggerText}</button>

<dialog bind:this={dialog} aria-labelledby="{id}-titel" aria-describedby="{id}-text">
	<h2 id="{id}-titel">{titel}</h2>
	<p id="{id}-text">{text}</p>
	<div class="knoepfe">
		<form method="dialog">
			<button class="abbrechen">Abbrechen</button>
		</form>
		<form method="POST" action={aktion}>
			<button class="gefahr">{bestaetigenText}</button>
		</form>
	</div>
</dialog>

<style>
	button {
		padding: var(--knopf-polster) var(--abstand-4);
		border-radius: var(--radius-knopf);
		font: inherit;
		font-weight: 500;
		cursor: pointer;
	}

	/* Löschen ist rot abgesetzt, damit man es nicht mit «Speichern» verwechselt (Mockup-Regel 9) */
	.ausloeser,
	.gefahr {
		border: 1px solid var(--farbe-fehler);
		background: var(--farbe-karte);
		color: var(--farbe-fehler);
	}

	.ausloeser:hover,
	.gefahr:hover {
		background: var(--farbe-fehler-bg);
	}

	.abbrechen {
		border: 1px solid var(--farbe-feldrand);
		background: var(--farbe-karte);
		color: var(--farbe-text);
	}

	.abbrechen:hover {
		background: var(--farbe-flaeche);
	}

	dialog {
		width: min(440px, calc(100vw - 2 * var(--abstand-4)));
		padding: var(--abstand-6);
		border: none;
		border-radius: var(--radius-karte);
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
		color: var(--farbe-text);
	}

	dialog::backdrop {
		background: rgba(0, 0, 0, 0.45);
	}

	p {
		margin: var(--abstand-2) 0 var(--abstand-4);
		color: var(--farbe-text-gedaempft);
	}

	.knoepfe {
		display: flex;
		justify-content: flex-end;
		gap: var(--abstand-3);
	}
</style>
