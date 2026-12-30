<!--
	Einstellungen (Mockup M16, M18, D59, D60): Name, Passwort, Noten-Grenzen, Wochenziel, Kalender-Abo, Konto
	löschen. Einzelne Formulare, die auch ohne JavaScript gehen. Der Anker im action-Ziel führt nach einem Fehler zur richtigen Karte.
	Das Demo-Konto ist auf dem Server gesperrt (ausser beim Kalender-Abo); die deaktivierten Knöpfe
	zeigen es nur an.
-->
<script>
	import Feld from '#lib/components/Feld.svelte';
	import Button from '#lib/components/Button.svelte';
	import Meldung from '#lib/components/Meldung.svelte';
	import KalenderAbo from '#lib/components/KalenderAbo.svelte';
	import AuswahlFeld from '#lib/components/AuswahlFeld.svelte';
	import { GRENZE_ASSESSMENT, GRENZE_HAUPTSTUDIUM, grenzeFeldText } from '#lib/noten.js';

	// form: Antwort einer Action nach einem Fehler ({ bereich, fehler, werte, meldung })
	let { data, form } = $props();

	// Sperrt den Knopf, solange der Passwortwechsel läuft (scrypt dauert): Ein Doppelklick schickte
	// sonst zweimal, und die zweite Antwort meldet, das Passwort sei inzwischen geändert
	let speichert = $state(false);

	// Fehler gehören nur zu der Karte, deren Formular abgeschickt wurde
	const antwort = (bereich) => (form?.bereich === bereich ? form : undefined);

	const grenzeText = (feld, gespeichert) =>
		grenzeFeldText(antwort('grenzen')?.werte, feld, gespeichert);
</script>

<svelte:head>
	<title>Einstellungen · StudyDesk</title>
</svelte:head>

<div class="formularseite">
	<h1>Einstellungen</h1>
	{#if data.istDemo}
		<p class="hinweis">
			Das ist das Demo-Konto. Name, Passwort, Noten-Angaben, Wochenziel und Konto lassen sich hier
			nicht ändern.
		</p>
	{/if}

	<section class="karte" id="profil" aria-labelledby="profil-titel">
		<h2 id="profil-titel">Profil</h2>
		<form method="POST" action="?/name#profil" novalidate>
			{#if antwort('name')?.meldung}<Meldung>{antwort('name').meldung}</Meldung>{/if}
			<Feld
				name="name"
				label="Name"
				autocomplete="name"
				wert={antwort('name')?.werte?.name ?? data.user.name}
				fehler={antwort('name')?.fehler?.name}
			/>
			<div>
				<p class="label">E-Mail</p>
				<p class="email">{data.user.email}</p>
			</div>
			<div class="knopf"><Button disabled={data.istDemo}>Speichern</Button></div>
		</form>
	</section>

	<section class="karte" id="passwort" aria-labelledby="passwort-titel">
		<h2 id="passwort-titel">Passwort ändern</h2>
		<p class="text">
			Danach wirst du auf allen anderen Geräten abgemeldet.
			{#if data.aboLink}
				Dein Kalender-Abo-Link gilt weiter; erneuern kannst du ihn unter «Kalender-Abo».
			{/if}
		</p>
		<form method="POST" action="?/passwort#passwort" novalidate onsubmit={() => (speichert = true)}>
			{#if antwort('passwort')?.meldung}<Meldung>{antwort('passwort').meldung}</Meldung>{/if}
			<!-- Ohne name, wird also nicht gesendet: hilft Passwort-Managern, das Konto zuzuordnen -->
			<input type="text" autocomplete="username" value={data.user.email} readonly hidden />
			<Feld
				name="aktuellesPasswort"
				label="Aktuelles Passwort"
				type="password"
				autocomplete="current-password"
				fehler={antwort('passwort')?.fehler?.aktuellesPasswort}
			/>
			<Feld
				name="neuesPasswort"
				label="Neues Passwort"
				type="password"
				placeholder="mind. 8 Zeichen"
				autocomplete="new-password"
				fehler={antwort('passwort')?.fehler?.neuesPasswort}
			/>
			<Feld
				name="neuesPasswortWiederholung"
				label="Neues Passwort wiederholen"
				type="password"
				autocomplete="new-password"
				fehler={antwort('passwort')?.fehler?.neuesPasswortWiederholung}
			/>
			<div class="knopf"><Button disabled={data.istDemo || speichert}>Passwort ändern</Button></div>
		</form>
	</section>

	<section class="karte" id="noten" aria-labelledby="noten-titel">
		<h2 id="noten-titel">Noten</h2>
		<form method="POST" action="?/assessment#noten" novalidate>
			{#if antwort('assessment')?.meldung}<Meldung>{antwort('assessment').meldung}</Meldung>{/if}
			<AuswahlFeld
				name="assessmentBis"
				label="Assessment bis und mit"
				optionen={[
					{ wert: '', label: 'Noch offen' },
					...data.semesterOptionen.map((s) => ({ wert: s, label: s }))
				]}
				wert={data.assessmentBis}
				fehler={antwort('assessment')?.fehler?.assessmentBis}
			/>
			<div class="knopf"><Button disabled={data.istDemo}>Assessment speichern</Button></div>
		</form>
		<p class="text">
			Höchstens erlaubte Minuscredits. Leer gilt der Standard der ZHAW School of Management and Law.
		</p>
		<form method="POST" action="?/grenzen#noten" novalidate>
			{#if antwort('grenzen')?.meldung}<Meldung>{antwort('grenzen').meldung}</Meldung>{/if}
			<Feld
				name="minusAssessment"
				label="Assessment"
				inputmode="decimal"
				placeholder={String(GRENZE_ASSESSMENT)}
				wert={grenzeText('minusAssessment', data.minusGrenzen.assessment)}
				fehler={antwort('grenzen')?.fehler?.minusAssessment}
			/>
			<Feld
				name="minusHauptstudium"
				label="Hauptstudium"
				inputmode="decimal"
				placeholder={String(GRENZE_HAUPTSTUDIUM)}
				wert={grenzeText('minusHauptstudium', data.minusGrenzen.hauptstudium)}
				fehler={antwort('grenzen')?.fehler?.minusHauptstudium}
			/>
			<div class="knopf"><Button disabled={data.istDemo}>Grenzen speichern</Button></div>
		</form>
	</section>

	<section class="karte" id="lernzeit" aria-labelledby="lernzeit-titel">
		<h2 id="lernzeit-titel">Lernzeit</h2>
		<p class="text">Freiwillig. Ohne Ziel zeigt «Lernzeit» nur die gelernte Zeit.</p>
		<form method="POST" action="?/wochenziel#lernzeit" novalidate>
			{#if antwort('wochenziel')?.meldung}<Meldung>{antwort('wochenziel').meldung}</Meldung>{/if}
			<Feld
				name="wochenziel"
				label="Wochenziel in Stunden"
				inputmode="decimal"
				wert={antwort('wochenziel')?.werte?.wochenziel ?? data.wochenzielStunden ?? ''}
				fehler={antwort('wochenziel')?.fehler?.wochenziel}
			/>
			<div class="knopf"><Button disabled={data.istDemo}>Ziel speichern</Button></div>
		</form>
	</section>

	<section class="karte" id="kalender-abo" aria-labelledby="abo-titel">
		<h2 id="abo-titel">Kalender-Abo</h2>
		<KalenderAbo aboLink={data.aboLink} />
	</section>

	<section class="karte gefahr" id="konto-loeschen" aria-labelledby="loeschen-titel">
		<h2 id="loeschen-titel">Konto löschen</h2>
		<p class="text">
			Gelöscht werden dein Konto mit allen Modulen, Terminen, Noten und Anmeldungen. Das kann nicht
			rückgängig gemacht werden. Zur Bestätigung gibst du dein Passwort ein.
		</p>
		<form method="POST" action="?/loeschen#konto-loeschen" novalidate>
			{#if antwort('loeschen')?.meldung}<Meldung>{antwort('loeschen').meldung}</Meldung>{/if}
			<input type="text" autocomplete="username" value={data.user.email} readonly hidden />
			<Feld
				name="passwortLoeschen"
				label="Aktuelles Passwort"
				type="password"
				autocomplete="current-password"
				fehler={antwort('loeschen')?.fehler?.passwortLoeschen}
			/>
			<div class="knopf">
				<Button variante="gefahr" disabled={data.istDemo}>Konto endgültig löschen</Button>
			</div>
		</form>
	</section>
</div>

<style>
	.karte {
		margin-top: var(--abstand-6);
		padding: var(--abstand-6);
		border: 1px solid transparent;
		box-shadow: var(--schatten-karte);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
	}

	.gefahr {
		border-color: var(--farbe-fehler);
	}

	form {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-4);
		margin-top: var(--abstand-4);
	}

	.hinweis,
	.text {
		margin-top: var(--abstand-2);
		color: var(--farbe-text-gedaempft);
	}

	.label {
		font-weight: 500;
	}

	.email {
		color: var(--farbe-text-gedaempft);
		overflow-wrap: anywhere;
	}

	.knopf {
		display: flex;
		justify-content: flex-end;
	}
</style>
