import { access, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const dataPath = `${projectRoot}src/data/paintings.json`;
const outputPath = `${projectRoot}src/paintings.js`;
const editableConfigDirectory = resolve(projectRoot, 'pinturas/pendientes-zona-2');
const isValidImagePath = image =>
	typeof image === 'string' && image.split('/').every(segment =>
		segment && segment !== '.' && segment !== '..' && !/[\\\0-\x1f]/.test(segment)
	);

function readMetaContent(html, name, paintingId) {
	const matches = [...html.matchAll(new RegExp(
		`<meta\\s+name="${name}"\\s+content="([^"]*)"\\s*\\/?>`,
		'gi'
	))];
	if (matches.length !== 1) {
		throw new Error(`Expected one "${name}" meta tag in editable painting ${paintingId}.`);
	}
	return matches[0][1]
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&amp;/g, '&')
		.trim();
}

async function readEditablePainting(paintingId) {
	const configPath = resolve(editableConfigDirectory, `${paintingId}.html`);
	let html;
	try {
		html = await readFile(configPath, 'utf8');
	} catch (error) {
		if (error.code === 'ENOENT') {
			throw new Error(`Missing editable painting configuration: ${configPath}`);
		}
		throw error;
	}

	const visibleValue = readMetaContent(html, 'painting-visible', paintingId).toLowerCase();
	if (visibleValue !== 'true' && visibleValue !== 'false') {
		throw new Error(`Painting ${paintingId} visibility must be "true" or "false".`);
	}

	const image = readMetaContent(html, 'painting-image', paintingId);
	if (!isValidImagePath(image) || !image.startsWith('imagenes/Zona 2/')) {
		throw new Error(`Invalid image filename for editable painting ${paintingId}.`);
	}
	await access(resolve(projectRoot, 'pinturas', image));

	return {
		visible: visibleValue === 'true',
		artist: readMetaContent(html, 'painting-artist', paintingId),
		gradeSection: readMetaContent(html, 'painting-grade-section', paintingId),
		image
	};
}

export async function generatePaintings() {
	const data = JSON.parse(await readFile(dataPath, 'utf8'));
	const seenCollectionIds = new Set();
	const paintings = [];

	for (const collection of data.collections) {
		if (!/^[a-z0-9-]+$/.test(collection.id) || seenCollectionIds.has(collection.id)) {
			throw new Error(`Invalid or duplicate collection ID: ${collection.id}`);
		}
		if (!Number.isInteger(collection.count) || collection.count < 1) {
			throw new Error(`Invalid painting count for ${collection.id}`);
		}
		seenCollectionIds.add(collection.id);

		for (let index = 1; index <= collection.count; index++) {
			const id = String(paintings.length + 1).padStart(3, '0');
			const override = data.overrides?.[id] ?? {};
			const editablePainting = collection.editableStartId &&
				Number(id) >= collection.editableStartId
				? await readEditablePainting(id)
				: null;
			const artist = override.artist || editablePainting?.artist;
			const title = override.title || artist || `Pintura ${id}`;
			const image = override.image || editablePainting?.image || null;
			const additionalArtworks = override.additionalArtworks || [];
			const subtitle = override.subtitle || collection.title;
			const alt = override.alt || (editablePainting
				? `Pintura de ${artist || title}`
				: `Imagen provisional de ${title}`);

			if ((image && !isValidImagePath(image)) ||
				!Array.isArray(additionalArtworks) || additionalArtworks.some(artwork =>
					!artwork || !isValidImagePath(artwork.image) || typeof artwork.gradeSection !== 'string'
				)) {
				throw new Error(`Invalid image filename for painting ${id}`);
			}

			paintings.push({
				id,
				collectionId: collection.paintingCollectionId || collection.id,
				title,
				...(artist ? { artist } : {}),
				...(override.gradeSection || editablePainting?.gradeSection
					? { gradeSection: override.gradeSection || editablePainting.gradeSection }
					: {}),
				...(additionalArtworks.length ? { additionalArtworks } : {}),
				...(override.mergedInto ? { mergedInto: override.mergedInto } : {}),
				visible: editablePainting?.visible ?? override.visible !== false,
				subtitle,
				alt,
				image,
				src: `./pinturas/${image || 'placeholder.svg'}`,
				href: `./pinturas/${id}.html`
			});
		}
	}

	const output = `export const collections = ${JSON.stringify(data.collections, null, 2)};\n\nexport const paintings = ${JSON.stringify(paintings, null, 2)};\n\nexport const paintingsByCollection = Object.fromEntries(\n\tcollections.map(collection => [\n\t\tcollection.id,\n\t\tpaintings.filter(painting => painting.collectionId === collection.id)\n\t])\n);\n`;

	await writeFile(outputPath, output, 'utf8');
	console.log(`Generated ${paintings.length} paintings across ${data.collections.length} collections.`);
	return { collections: data.collections, paintings };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	await generatePaintings();
}
