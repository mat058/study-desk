<!--
	Meldungskasten in einem Formular (Mockup M01: roter Kasten bei falschem Login).
	role="alert" lässt Screenreader die Meldung sofort vorlesen, wenn sie erscheint.
-->
<script>
	let { art = 'fehler', children } = $props();
</script>

<p class="meldung {art}" role={art === 'fehler' ? 'alert' : 'status'}>
	{@render children()}
</p>

<style>
	.meldung {
		padding: var(--abstand-2) var(--abstand-3);
		border-radius: var(--radius-klein);
		text-align: center;
	}

	.fehler {
		background: var(--farbe-fehler-bg);
		color: var(--farbe-fehler);
	}

	.erfolg {
		background: var(--farbe-erfolg-bg);
		color: var(--farbe-erfolg);
	}
</style>
