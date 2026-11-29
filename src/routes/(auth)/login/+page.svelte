<!-- Anmelden (Mockup M01, US-02) -->
<script>
	import { enhance } from '$app/forms';
	import AuthKarte from '#lib/components/AuthKarte.svelte';
	import Feld from '#lib/components/Feld.svelte';
	import Button from '#lib/components/Button.svelte';
	import Meldung from '#lib/components/Meldung.svelte';

	// form: Antwort der Action nach einem Fehler ({ fehler, werte })
	let { form } = $props();
</script>

<svelte:head>
	<title>Anmelden · StudyDesk</title>
</svelte:head>

<AuthKarte titel="StudyDesk">
	<!-- novalidate: Die Prüfung macht der Server, damit der Fehler immer gleich aussieht -->
	<form
		method="POST"
		novalidate
		use:enhance={({ formElement }) =>
			async ({ update }) => {
				await update({ reset: false });
				// Das Passwort nach einem Fehler nie stehen lassen
				formElement.querySelector('input[type="password"]').value = '';
			}}
	>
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
			autocomplete="current-password"
			fehler={form?.fehler?.passwort}
		/>
		<label class="bleiben">
			<input type="checkbox" name="angemeldetBleiben" checked={form?.werte?.angemeldetBleiben} />
			Angemeldet bleiben
		</label>
		{#if form?.fehler?.formular}
			<Meldung>{form.fehler.formular}</Meldung>
		{/if}
		<Button breit>Anmelden</Button>
	</form>

	{#snippet fuss()}
		Noch kein Konto? <a href="/registrieren">Registrieren</a>
	{/snippet}
</AuthKarte>

<style>
	form {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-4);
	}

	.bleiben {
		display: flex;
		align-items: center;
		gap: var(--abstand-2);
	}
</style>
