import adapter from '@sveltejs/adapter-netlify';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { configDefaults } from 'vitest/config';

export default defineConfig({
	test: {
		// Unter .claude/ liegen Worktrees paralleler Sessions; deren Tests gehören nicht zu diesem Stand
		exclude: [...configDefaults.exclude, '.claude/**']
	},
	plugins: [
		sveltekit({
			compilerOptions: {
				// Runes-Modus für das Projekt erzwingen (ausser Libraries)
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// Deployment auf Netlify (gemäss Tutorial SW7)
			adapter: adapter({
				edge: false,
				split: false,
				publish: 'build'
			})
		})
	]
});
