<!--
	Ein Formularfeld mit Beschriftung und Fehlermeldung darunter.
	Das Label hängt über for/id am Feld, die Fehlermeldung über aria-describedby:
	So liest ein Screenreader beides vor, und der Fehler steht nicht nur über die Farbe da.
	wert: vorbefüllter Text (bei Passwörtern leer lassen, sie kommen nie vom Server zurück).
-->
<script>
	let {
		name,
		label,
		type = 'text',
		wert = '',
		fehler = '',
		autocomplete = undefined,
		placeholder = undefined
	} = $props();

	let fehlerId = $derived(`${name}-fehler`);
</script>

<div class="feld">
	<label for={name}>{label}</label>
	<input
		id={name}
		{name}
		{type}
		value={wert}
		{autocomplete}
		{placeholder}
		aria-invalid={fehler ? 'true' : undefined}
		aria-describedby={fehler ? fehlerId : undefined}
	/>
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

	input {
		padding: var(--abstand-2) var(--abstand-3);
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-klein);
		background: var(--farbe-karte);
		color: var(--farbe-text);
	}

	input::placeholder {
		color: var(--farbe-text-gedaempft);
		opacity: 0.7;
	}

	input[aria-invalid='true'] {
		border-color: var(--farbe-fehler);
	}

	.fehler {
		color: var(--farbe-fehler);
		font-size: 12px;
	}
</style>
