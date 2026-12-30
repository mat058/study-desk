<!--
	Mehrzeiliges Textfeld mit Beschriftung und Fehlermeldung, wie Feld.svelte aufgebaut.
	Gebraucht für die Notiz im Termin-Formular und in den Termin-Details (D53).
	...rest: weitere Attribute für das <textarea>, z. B. maxlength, placeholder.
-->
<script>
	let { name, label, wert = '', fehler = '', ...rest } = $props();

	let fehlerId = $derived(`${name}-fehler`);
</script>

<div class="feld">
	<label for={name}>{label}</label>
	<textarea
		id={name}
		{name}
		rows="3"
		aria-invalid={fehler ? 'true' : undefined}
		aria-describedby={fehler ? fehlerId : undefined}
		{...rest}>{wert ?? ''}</textarea
	>
	{#if fehler}
		<p class="fehler" id={fehlerId}>{fehler}</p>
	{/if}
</div>

<style>
	.feld {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-1);
	}

	label {
		font-weight: 500;
	}

	textarea {
		padding: var(--abstand-2) var(--abstand-3);
		border: 1px solid var(--farbe-feldrand);
		border-radius: var(--radius-feld);
		background: var(--farbe-karte);
		color: var(--farbe-text);
		font: inherit;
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
		margin: 0;
		color: var(--farbe-fehler);
		font-size: 12px;
	}
</style>
