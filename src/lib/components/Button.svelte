<!-- Primär-Button im Stil des Mockups (Akzentgrün, volle Breite auf Wunsch). -->
<script>
	// ...rest: weitere Attribute für das <button>, z. B. formaction
	let { type = 'submit', breit = false, disabled = false, children, ...rest } = $props();
</script>

<button {type} {disabled} class:breit {...rest}>
	{@render children()}
</button>

<style>
	button {
		padding: var(--knopf-polster) var(--abstand-4);
		border: none;
		border-radius: var(--radius-klein);
		background: var(--farbe-akzent);
		color: var(--farbe-text-auf-akzent);
		font-weight: 500;
		cursor: pointer;
	}

	button:hover {
		background: var(--farbe-akzent-dunkel);
	}

	button:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.breit {
		width: 100%;
	}
</style>
