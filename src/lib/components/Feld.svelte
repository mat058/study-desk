<!--
	Ein Formularfeld mit Beschriftung und Fehlermeldung darunter.
	Das Label hängt über for/id am Feld, die Fehlermeldung über aria-describedby:
	So liest ein Screenreader beides vor, und der Fehler steht nicht nur über die Farbe da.
	wert: vorbefüllter Text (bei Passwörtern leer lassen, sie kommen nie vom Server zurück).
	required: Pflichtfeld. Zeigt ein Sternchen im Label und sagt es dem Screenreader (aria-required).
	Geprüft wird trotzdem auf dem Server (Formulare haben novalidate), so sehen alle Fehler gleich aus.
	...rest: weitere Attribute für das <input>, z. B. min, max, inputmode.
-->
<script>
	let {
		name,
		label,
		type = 'text',
		wert = '',
		fehler = '',
		required = false,
		autocomplete = undefined,
		placeholder = undefined,
		...rest
	} = $props();

	let fehlerId = $derived(`${name}-fehler`);
</script>

<div class="feld">
	<label for={name}
		>{label}{#if required}&nbsp;*{/if}</label
	>
	<input
		id={name}
		{name}
		{type}
		value={wert}
		{autocomplete}
		{placeholder}
		aria-required={required ? 'true' : undefined}
		aria-invalid={fehler ? 'true' : undefined}
		aria-describedby={fehler ? fehlerId : undefined}
		{...rest}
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
		border: 1px solid var(--farbe-feldrand);
		border-radius: var(--radius-feld);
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
