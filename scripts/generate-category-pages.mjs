import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const pagesDirectory = resolve(projectRoot, 'categorias');

function escapeHtml(value) {
	return String(value).replace(/[&<>"']/g, character => ({
		'&': '&amp;',
		'<': '&lt;',
		'>': '&gt;',
		'"': '&quot;',
		"'": '&#39;'
	})[character]);
}

function pageTemplate(collection, paintings) {
	const title = escapeHtml(collection.title);
	const description = escapeHtml(collection.description);
	const cards = paintings.map(painting => {
		const image = painting.image || 'placeholder.svg';
		const editableMetadata = painting.editableConfig
			? ` data-editable-metadata="../pinturas/${escapeHtml(painting.editableConfig)}" data-painting-id="${escapeHtml(painting.id)}"`
			: '';
		return `
				<a class="painting-card" href="../pinturas/${painting.id}.html"${editableMetadata}>
					<div class="painting-card__image">
						<img src="../pinturas/${escapeHtml(image)}" alt="${escapeHtml(painting.alt)}" loading="lazy">
						<span>${painting.id}</span>
					</div>
					<div class="painting-card__copy">
						<h2>${escapeHtml(painting.title)}</h2>
						<p>${escapeHtml(painting.subtitle)}</p>
					</div>
				</a>`;
	}).join('\n');
	const metadataScript = paintings.some(painting => painting.editableConfig)
		? `
	<script>
		for (const card of document.querySelectorAll('[data-editable-metadata]')) {
			const updateCard = async () => {
				const response = await fetch(card.dataset.editableMetadata, { cache: 'no-store' });
				if (!response.ok) {
					throw new Error(\`Failed to load editable painting \${card.dataset.paintingId}: \${response.status}\`);
				}
				const config = new DOMParser().parseFromString(await response.text(), 'text/html');
				const artist = config.querySelector('meta[name="painting-artist"]')?.content.trim();
				const title = artist || \`Pintura \${card.dataset.paintingId}\`;
				card.querySelector('.painting-card__copy h2').textContent = title;
				card.querySelector('.painting-card__image img').alt = \`Pintura de \${title}\`;
			};
			updateCard().catch(error => console.error(error));
		}
	</script>`
		: '';

	return `<!doctype html>
<html lang="es">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
	<meta name="theme-color" content="#090711">
	<meta name="description" content="${description}">
	<title>${title} | Exposición de Arte</title>
	<link rel="stylesheet" href="./categoria.css">
</head>
<body>
	<header class="category-header">
		<a class="category-back" href="../index.html">Volver al carrusel</a>
		<p>Exposición colectiva · 2026</p>
		<h1>${title}</h1>
		<p class="category-description">${description}</p>
		<span>${paintings.length} obras</span>
	</header>
	<main class="painting-grid" aria-label="Pinturas de ${title}">
${cards}
	</main>${metadataScript}
</body>
</html>
`;
}

function redirectPageTemplate(collection) {
	const title = escapeHtml(collection.title);
	const target = `./${collection.redirectTo}.html`;
	return `<!doctype html>
<html lang="es">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
	<meta http-equiv="refresh" content="0; url=${target}">
	<meta name="theme-color" content="#090711">
	<title>${title} | Exposición de Arte</title>
</head>
<body>
	<p>Esta zona está incluida en <a href="${target}">${escapeHtml(collection.redirectTo)}</a>.</p>
	<script>window.location.replace(${JSON.stringify(target)});</script>
</body>
</html>
`;
}

export async function generateCategoryPages(paintings, collections) {
	await mkdir(pagesDirectory, { recursive: true });

	for (const collection of collections) {
		if (collection.redirectTo) {
			await writeFile(
				resolve(pagesDirectory, `${collection.id}.html`),
				redirectPageTemplate(collection),
				'utf8'
			);
			continue;
		}
		if (collection.hidden) continue;

		const collectionItems = paintings.filter(painting =>
			painting.collectionId === collection.id && !painting.mergedInto
		);
		const illustratedItems = collectionItems.filter(painting => painting.image);
		const items = illustratedItems.length ? illustratedItems : collectionItems;
		await writeFile(
			resolve(pagesDirectory, `${collection.id}.html`),
			pageTemplate(collection, items),
			'utf8'
		);
	}

	console.log(`Generated ${collections.length} category pages.`);
}
