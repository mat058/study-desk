<!--
	«Infos zum Modul» im Modul-Space (US-17): Leistungsnachweise, Sprache, Präsenzpflicht und eigene
	Notizen. Alles ist freiwillig, darum wird Leeres ausgeblendet. Module von früher haben die Felder
	noch gar nicht.
-->
<script>
	import { BEWERTUNGEN } from '#lib/validierung.js';

	let { modul } = $props();

	let nachweise = $derived(modul.leistungsnachweise ?? []);
	let hatInfos = $derived(
		nachweise.length > 0 || Boolean(modul.sprache || modul.praesenz || modul.notizen)
	);

	// «schriftlich · Note · 60 % · 90 Min.», ohne die leeren Teile. 0 % ist eine Angabe und bleibt.
	function angaben(nachweis) {
		const bewertung = BEWERTUNGEN.find((eintrag) => eintrag.wert === nachweis.bewertung);
		return [
			nachweis.form,
			nachweis.bewertung ? bewertung?.label : '',
			typeof nachweis.gewichtung === 'number' ? `${nachweis.gewichtung} %` : '',
			nachweis.dauer ? `${nachweis.dauer} Min.` : ''
		]
			.filter(Boolean)
			.join(' · ');
	}
</script>

{#if hatInfos}
	<section>
		<h2>Infos zum Modul</h2>

		<dl>
			{#if nachweise.length > 0}
				<div>
					<dt>Leistungsnachweise</dt>
					<dd>
						<ul>
							{#each nachweise as nachweis, i (i)}
								<li>
									<span class="name">{nachweis.name}</span>
									<span class="angaben">{angaben(nachweis)}</span>
								</li>
							{/each}
						</ul>
					</dd>
				</div>
			{/if}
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
		border: 1px solid var(--farbe-rand);
		border-radius: var(--radius-gross);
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

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		justify-content: space-between;
		gap: var(--abstand-3);
		padding: var(--abstand-2) 0;
	}

	li + li {
		border-top: 1px solid var(--farbe-rand);
	}

	.angaben {
		color: var(--farbe-text-gedaempft);
		text-align: right;
	}

	@media (max-width: 479px) {
		li {
			flex-direction: column;
			gap: var(--abstand-1);
		}

		.angaben {
			text-align: left;
		}
	}
</style>
