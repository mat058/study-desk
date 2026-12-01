<script>
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import Toast from '#lib/components/Toast.svelte';

	let { data, children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}

<!-- Nach dem Inhalt: Der Toast ist fest positioniert (sieht man oben rechts), im Tab-Ablauf soll aber
     der Skip-Link der erste Stopp bleiben. Screenreader hören die Meldung über role="status"/"alert". -->
<Toast flash={data.flash} />
