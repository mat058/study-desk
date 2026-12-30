<!--
	«Infos zum Modul» im Modul-Space (US-17, D66): die Angaben zum Modul, die früher im Seitenkopf standen,
	dazu Sprache, Präsenzpflicht und eigene Notizen. Was freiwillig und leer ist, wird ausgeblendet.
	Die Leistungsnachweise stehen bei den Terminen (10r).
-->
<script>
	import { mailtoAdresse } from '#lib/module.js';

	let { modul } = $props();
</script>

<section>
	<h2>Infos zum Modul</h2>

	<dl>
		<div>
			<dt>Kürzel</dt>
			<dd>{modul.kuerzel}</dd>
		</div>
		<div>
			<dt>ECTS</dt>
			<dd>{modul.ects}</dd>
		</div>
		<div>
			<dt>Semester</dt>
			<dd>{modul.semester}</dd>
		</div>
		{#if modul.sprache}
			<div>
				<dt>Sprache</dt>
				<dd>{modul.sprache}</dd>
			</div>
		{/if}
		{#if modul.dozierende}
			<div>
				<dt>Dozierende</dt>
				<dd>{modul.dozierende}</dd>
			</div>
		{/if}
		{#if modul.dozierendeEmail}
			<div>
				<dt>E-Mail Dozierende</dt>
				<dd><a href={mailtoAdresse(modul.dozierendeEmail)}>{modul.dozierendeEmail}</a></dd>
			</div>
		{/if}
		{#if modul.praesenz}
			<div>
				<dt>Präsenzpflicht</dt>
				<dd class="text">{modul.praesenz}</dd>
			</div>
		{/if}
		{#if modul.notizen}
			<div class="breit">
				<dt>Eigene Notizen</dt>
				<dd class="text">{modul.notizen}</dd>
			</div>
		{/if}
	</dl>
</section>

<style>
	section {
		margin-top: var(--abstand-6);
		margin-bottom: var(--abstand-6);
		padding: var(--abstand-6);
		border: 1px solid transparent;
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
		box-shadow: var(--schatten-karte);
	}

	h2 {
		margin-bottom: var(--abstand-4);
		font-size: 16px;
	}

	dl {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr));
		gap: var(--abstand-4);
		margin: 0;
		/* Lange Wörter (z. B. Links in Notizen) dürfen die Karte nicht sprengen */
		overflow-wrap: anywhere;
	}

	.breit {
		grid-column: 1 / -1;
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
