<!--
	Mehrzeiliges Textfeld mit Beschriftung und Fehlermeldung, gleich aufgebaut wie Feld.svelte.
-->
<script>
	let { name, label, wert = '', fehler = '', ...rest } = $props();

	let fehlerId = $derived(`${name}-fehler`);
</script>

<div class="textfeld">
	<label for={name}>{label}</label>
	<textarea
		id={name}
		{name}
		rows="3"
		aria-invalid={fehler ? 'true' : undefined}
		aria-describedby={fehler ? fehlerId : undefined}
		{...rest}>{wert}</textarea
	>
	{#if fehler}
		<p class="fehler" id={fehlerId}>{fehler}</p>
	{/if}
</div>

<style>
	.textfeld {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-1);
	}

	label {
		font-weight: 500;
	}

	textarea {
		padding: var(--abstand-2) var(--abstand-3);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-klein);
		background: var(--farbe-karte);
		color: var(--farbe-text);
		resize: vertical;
	}

	textarea::placeholder {
		color: var(--farbe-text-gedaempft);
		opacity: 0.7;
	}

	textarea[aria-invalid='true'] {
		border-color: var(--farbe-fehler);
	}

	.fehler {
		color: var(--farbe-fehler);
		font-size: 12px;
	}
</style>
