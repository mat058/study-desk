<!-- Primär-Button im Stil des Mockups (Akzentgrün, volle Breite auf Wunsch). -->
<script>
	let { type = 'submit', breit = false, children } = $props();
</script>

<button {type} class:breit>
	{@render children()}
</button>

<style>
	button {
		padding: var(--abstand-2) var(--abstand-4);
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

	.breit {
		width: 100%;
	}
</style>
