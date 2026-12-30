<!--
	«Infos zum Modul» im Modul-Space (US-17): Sprache, Präsenzpflicht und eigene Notizen. Alles ist
	freiwillig, darum wird Leeres ausgeblendet. Die Leistungsnachweise stehen bei den Terminen (10r).
-->
<script>
	let { modul } = $props();

	let hatInfos = $derived(Boolean(modul.sprache || modul.praesenz || modul.notizen));
</script>

{#if hatInfos}
	<section>
		<h2>Infos zum Modul</h2>

		<dl>
			{#if modul.sprache}
				<div>
					<dt>Sprache</dt>
					<dd>{modul.sprache}</dd>
				</div>
			{/if}
			{#if modul.praesenz}
				<div>
					<dt>Präsenzpflicht</dt>
					<dd class="text">{modul.praesenz}</dd>
				</div>
			{/if}
			{#if modul.notizen}
				<div>
					<dt>Eigene Notizen</dt>
					<dd class="text">{modul.notizen}</dd>
				</div>
			{/if}
		</dl>
	</section>
{/if}

<style>
	section {
		margin-top: var(--abstand-6);
		margin-bottom: var(--abstand-6);
	}

	h2 {
		margin-bottom: var(--abstand-3);
		font-size: 16px;
	}

	dl {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-4);
		margin: 0;
		padding: var(--abstand-4);
		border: 1px solid transparent;
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
		/* Lange Wörter (z. B. Links in Notizen) dürfen die Karte nicht sprengen */
		overflow-wrap: anywhere;
	}

	dt {
		color: var(--farbe-text-gedaempft);
		font-size: 13px;
		font-weight: 500;
	}

	dd {
		margin: var(--abstand-1) 0 0;
	}

	.text {
		white-space: pre-line;
	}
</style>
