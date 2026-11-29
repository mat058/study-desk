<!-- Konto erstellen (Mockup M02, US-01) -->
<script>
	import { enhance } from '$app/forms';
	import AuthKarte from '#lib/components/AuthKarte.svelte';
	import Feld from '#lib/components/Feld.svelte';
	import Button from '#lib/components/Button.svelte';

	// form: Antwort der Action nach einem Fehler ({ fehler, werte })
	let { form } = $props();
</script>

<svelte:head>
	<title>Konto erstellen · StudyDesk</title>
</svelte:head>

<AuthKarte titel="Konto erstellen">
	<form
		method="POST"
		novalidate
		use:enhance={({ formElement }) =>
			async ({ update }) => {
				await update({ reset: false });
				// Beide Passwortfelder nach einem Fehler leeren
				for (const feld of formElement.querySelectorAll('input[type="password"]')) {
					feld.value = '';
				}
			}}
	>
		<Feld
			name="name"
			label="Name"
			placeholder="Matteo Rotzer"
			autocomplete="name"
			wert={form?.werte?.name}
			fehler={form?.fehler?.name}
		/>
		<Feld
			name="email"
			label="E-Mail"
			type="email"
			placeholder="name@students.zhaw.ch"
			autocomplete="email"
			wert={form?.werte?.email}
			fehler={form?.fehler?.email}
		/>
		<Feld
			name="passwort"
			label="Passwort"
			type="password"
			placeholder="mind. 8 Zeichen"
			autocomplete="new-password"
			fehler={form?.fehler?.passwort}
		/>
		<Feld
			name="passwortWiederholung"
			label="Passwort wiederholen"
			type="password"
			autocomplete="new-password"
			fehler={form?.fehler?.passwortWiederholung}
		/>
		<Button breit>Konto erstellen</Button>
	</form>

	{#snippet fuss()}
		Schon ein Konto? <a href="/login">Anmelden</a>
	{/snippet}
</AuthKarte>

<style>
	form {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-4);
	}
</style>
