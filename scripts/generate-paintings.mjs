import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const dataPath = `${projectRoot}src/data/paintings.json`;
const outputPath = `${projectRoot}src/paintings.js`;
const isValidImagePath = image =>
	typeof image === 'string' && image.split('/').every(segment =>
		segment && segment !== '.' && segment !== '..' && !/[\\\0-\x1f]/.test(segment)
	);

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
			const title = override.title || `Pintura ${id}`;
			const image = override.image || null;
			const additionalArtworks = override.additionalArtworks || [];
			const subtitle = override.subtitle || collection.title;
			const alt = override.alt || `Imagen provisional de ${title}`;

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
				...(override.artist ? { artist: override.artist } : {}),
				...(override.gradeSection ? { gradeSection: override.gradeSection } : {}),
				...(additionalArtworks.length ? { additionalArtworks } : {}),
				...(override.mergedInto ? { mergedInto: override.mergedInto } : {}),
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
