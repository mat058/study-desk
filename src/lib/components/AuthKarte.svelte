<!--
	Weisse Karte für Login und Registrieren (Mockup M01, M02).
	Der Hintergrund mit dem Foto kommt aus dem (auth)-Layout.
	titel: Überschrift der Karte · fuss: Link zur anderen Seite unter dem Formular
-->
<script>
	let { titel, fuss, children } = $props();
</script>

<section class="karte">
	<h1>{titel}</h1>
	{@render children()}
	<p class="fuss">{@render fuss()}</p>
	<p class="fuss klein"><a href="/datenschutz">Datenschutz</a></p>
</section>

<style>
	.karte {
		display: flex;
		flex-direction: column;
		gap: var(--abstand-4);
		width: 100%;
		max-width: 400px;
		padding: var(--abstand-8);
		border-radius: var(--radius-karte);
		background: var(--farbe-karte);
		box-shadow: 0 8px 32px rgba(0, 0, 0, 0.25);
	}

	.fuss {
		color: var(--farbe-text-gedaempft);
		text-align: center;
	}

	.klein {
		font-size: 12px;
	}
</style>
