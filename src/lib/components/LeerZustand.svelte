<!--
	Leer-Zustand: kurzer Text und eine Aktion, wenn es noch nichts anzuzeigen gibt (Mockup M19).
	aktion: optionales Snippet mit dem Button oder Link, z. B. «+ Modul hinzufügen».
-->
<script>
	let { titel, text, aktion = undefined } = $props();
</script>

<div class="leer">
	<h2>{titel}</h2>
	<p>{text}</p>
	{#if aktion}
		{@render aktion()}
	{/if}
</div>

<style>
	.leer {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--abstand-3);
		padding: var(--abstand-8);
		border: 2px dashed var(--farbe-feldrand);
		border-radius: var(--radius-karte);
		text-align: center;
	}

	p {
		margin: 0;
		color: var(--farbe-text-gedaempft);
	}
</style>
