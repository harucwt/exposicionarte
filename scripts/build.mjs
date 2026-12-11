import { build } from 'esbuild';
import { generatePaintings } from './generate-paintings.mjs';
import { generatePaintingPages } from './generate-painting-pages.mjs';
import { generateCategoryPages } from './generate-category-pages.mjs';

await generatePaintings();
const { paintings } = await import('../src/paintings.js');
await generatePaintingPages(paintings);
await generateCategoryPages(paintings);
await build({
	entryPoints: ['src/main.jsx'],
	bundle: true,
	minify: true,
	format: 'iife',
	jsx: 'automatic',
	target: ['es2019'],
	outfile: 'menu.bundle.js',
	loader: { '.css': 'css' }
});

await build({
	entryPoints: ['src/PaintingDetail.jsx'],
	bundle: true,
	minify: true,
	format: 'iife',
	jsx: 'automatic',
	target: ['es2019'],
	outfile: 'painting-detail.bundle.js',
	loader: { '.css': 'css' }
});
