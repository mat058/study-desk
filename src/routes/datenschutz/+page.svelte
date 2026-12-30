<!--
	Datenschutz (10m, D57). Öffentlich: liegt ausserhalb von (app) und (auth), damit die Seite ohne
	Login UND angemeldet erreichbar ist.
	Die Aussagen zum Verhalten der App sind im Code belegt (MongoDB Atlas steht nur in der
	Projektdoku): db.js (gespeicherte Daten), auth.js (scrypt), session.js und flash.js (Cookies),
	ki-import.js (PDF an Claude), ics.js (Kalender-Abo), konto-loeschen.js (Löschen). Ändert sich dort etwas, diese Seite
	nachführen.
-->
<svelte:head>
	<title>Datenschutz · StudyDesk</title>
</svelte:head>

<main>
	<a href="/">← Zurück zu StudyDesk</a>
	<h1>Datenschutz</h1>
	<p>StudyDesk ist ein Studienprojekt an der ZHAW (Modul Prototyping) und kein Angebot der ZHAW.</p>

	<h2>Welche Daten gespeichert werden</h2>
	<ul>
		<li>Dein Name, deine E-Mail-Adresse und dein Passwort, dieses nur als Hash (scrypt)</li>
		<li>
			Deine Module, Termine, Notizen und Noten, falls eingetragen auch Name und E-Mail der
			Dozierenden
		</li>
		<li>Deine Lernsessions, dein Wochenziel und ein laufender Lern-Timer</li>
		<li>
			Deine eigenen Minuscredit-Grenzen und, falls erstellt, der Schlüssel deines Kalender-Abos
		</li>
		<li>Wie viele PDF-Importe du pro Semester gemacht hast</li>
		<li>Deine aktiven Anmeldungen (Sessions) mit Ablaufdatum und der Wahl «Angemeldet bleiben»</li>
	</ul>

	<h2>Wo die Daten liegen</h2>
	<p>
		Die Datenbank läuft bei MongoDB Atlas, die App bei Netlify. Die Datenbank und die
		Serverfunktionen der App stehen in den USA.
	</p>

	<h2>PDF-Import mit KI</h2>
	<p>
		Lädst du ein Semesterprogramm oder eine Modulbeschreibung hoch, geht das PDF zum Auslesen an
		Claude (Anthropic). StudyDesk speichert die Datei nicht. Module und Termine werden erst
		gespeichert, wenn du sie nach der Vorschau übernimmst.
	</p>

	<h2>Kalender-Abo</h2>
	<p>
		Das Abo ist freiwillig. Erstellst du unter «Einstellungen» oder im Kalender einen Link, kann
		jeder, der ihn kennt, deine unerledigten Termine mit Datum lesen (Modul-Kürzel, Typ, Titel, Ort,
		Zeit), aber keine Notizen und Noten. Halte den Link geheim. Er lässt sich jederzeit erneuern
		oder beenden. Trägst du ihn in Apple oder Google Kalender ein, speichert dieser Anbieter die
		Termine bei sich.
	</p>

	<h2>Cookies</h2>
	<p>StudyDesk setzt nur zwei technisch nötige Cookies, kein Tracking:</p>
	<ul>
		<li><code>session</code> hält dich angemeldet, mit «Angemeldet bleiben» 30 Tage.</li>
		<li>
			<code>flash</code> zeigt eine Meldung nach einer Aktion und gilt höchstens 60 Sekunden.
		</li>
	</ul>

	<h2>Konto löschen und Fragen</h2>
	<p>
		Dein Konto und alle deine Daten löschst du selbst unter «Einstellungen». Bei Fragen oder wenn du
		dein Passwort vergessen hast, schreib an Matteo Rotzer, <a
			class="im-text"
			href="mailto:rotzemat@students.zhaw.ch">rotzemat@students.zhaw.ch</a
		>.
	</p>
</main>

<style>
	main {
		max-width: 640px;
		margin-inline: auto;
		padding: var(--abstand-8) var(--abstand-4);
	}

	h1 {
		margin: var(--abstand-4) 0 var(--abstand-2);
	}

	h2 {
		margin: var(--abstand-6) 0 var(--abstand-2);
	}

	ul {
		margin: 0;
		padding-left: var(--abstand-6);
	}
</style>
