<!--
	Aufgeklappte Details eines Termins im Modul-Space (D53): Ort und Hinweis aus dem PDF zum Lesen,
	Bewertung und eigene Notiz zum direkt Ändern. Alles andere ändert man im Formular (Zahnrad).
	abgabe: gespeicherter Termin (detailsVon in +page.server.js).
	werte, fehler: nach einem Fehler die Eingaben und Meldungen aus der Action «angaben».
	Die Texte aus dem PDF werden nur über {...} ausgegeben, nie als HTML.
-->
<script>
	import BewertungFelder from '#lib/components/BewertungFelder.svelte';
	import TextFeld from '#lib/components/TextFeld.svelte';
	import Button from '#lib/components/Button.svelte';
	import { istBewertbar, hatErgebnis } from '#lib/konstanten.js';
	import { nachweisText } from '#lib/module.js';

	// nachweis: der sicher zugeordnete Leistungsnachweis (ordneNachweise), sonst undefined
	let { abgabe, werte = undefined, fehler = {}, schliessenHref, nachweis = undefined } = $props();

	let angaben = $derived(nachweis ? nachweisText(nachweis) : '');

	let felder = $derived(werte ?? abgabe);
	// Das «termin» in der Adresse hält die Details nach einem Fehler offen, der Anker springt zur Zeile
	let action = $derived(`?/angaben&termin=${abgabe._id}#termin-${abgabe._id}`);

	// Nach einem Fehler direkt ins erste fehlerhafte Feld
	let formular;
	$effect(() => {
		if (Object.keys(fehler).length > 0) {
			formular.querySelector('[aria-invalid="true"]')?.focus();
		}
	});
</script>

<div class="details">
	{#if abgabe.ort || abgabe.hinweis || angaben}
		<dl>
			{#if angaben}
				<dt>Leistungsnachweis</dt>
				<dd>{angaben}</dd>
			{/if}
			{#if abgabe.ort}
				<dt>Ort</dt>
				<dd>{abgabe.ort}</dd>
			{/if}
			{#if abgabe.hinweis}
				<dt>Hinweis aus dem PDF</dt>
				<dd>{abgabe.hinweis}</dd>
			{/if}
		</dl>
	{/if}

	<form
		bind:this={formular}
		method="POST"
		{action}
		aria-label="Angaben zu «{abgabe.titel}»"
		novalidate
	>
		<input type="hidden" name="id" value={abgabe._id} />

		{#if istBewertbar(abgabe.typ)}
			<BewertungFelder
				werte={felder}
				{fehler}
				mitErgebnis
				ohneErgebnis={!hatErgebnis(abgabe.typ)}
			/>
		{/if}

		<TextFeld
			name="notiz"
			label="Eigene Notiz"
			maxlength="2000"
			wert={felder.notiz}
			fehler={fehler.notiz}
		/>

		<div class="knoepfe">
			<a
				href={schliessenHref}
				data-sveltekit-reset="false"
				data-sveltekit-replacestate
				aria-label="Details zu «{abgabe.titel}» schliessen">Schliessen</a
			>
			<Button>Speichern</Button>
		</div>
	</form>
</div>

<style>
	.details {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-4);
		max-width: 480px;
		font-weight: 400;
	}

	dl {
		display: grid;
		gap: var(--abstand-1);
		margin: 0;
	}

	dt {
		color: var(--farbe-text-gedaempft);
		font-size: 12px;
		font-weight: 600;
	}

	/* Ein langes Wort aus dem PDF darf die Tabelle nicht aufdrücken */
	dd {
		margin: 0 0 var(--abstand-2);
		overflow-wrap: anywhere;
	}

	form {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-4);
	}

	.knoepfe {
		display: flex;
		justify-content: flex-end;
		align-items: center;
		gap: var(--abstand-4);
	}

	.knoepfe a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: var(--farbe-text-gedaempft);
	}
</style>
