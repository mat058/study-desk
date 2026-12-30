<!--
	Auswahlfeld (<select>) mit Beschriftung und Fehlermeldung, gleiches Aussehen und gleiche
	Zugänglichkeit wie Feld.svelte (Label über for/id, Fehler über aria-describedby).
	optionen: Liste von { wert, label }; wert: die vorgewählte Option.
-->
<script>
	let { name, label, optionen, wert = '', fehler = '', required = false, ...rest } = $props();

	let fehlerId = $derived(`${name}-fehler`);
</script>

<div class="feld">
	<label for={name}
		>{label}{#if required}&nbsp;*{/if}</label
	>
	<select
		id={name}
		{name}
		aria-required={required ? 'true' : undefined}
		aria-invalid={fehler ? 'true' : undefined}
		aria-describedby={fehler ? fehlerId : undefined}
		{...rest}
	>
		{#each optionen as option (option.wert)}
			<option value={option.wert} selected={option.wert === wert}>{option.label}</option>
		{/each}
	</select>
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

	/* width/min-width: Ein langer Optionstext (Modulname) darf das Grid nicht aufdrücken */
	select {
		width: 100%;
		min-width: 0;
		padding: var(--abstand-2) var(--abstand-3);
		border: 1px solid var(--farbe-feldrand);
		border-radius: var(--radius-feld);
		background: var(--farbe-karte);
		color: var(--farbe-text);
		font: inherit;
	}

	select[aria-invalid='true'] {
		border-color: var(--farbe-fehler);
	}

	.fehler {
		color: var(--farbe-fehler);
		font-size: 12px;
	}
</style>
