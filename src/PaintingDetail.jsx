import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import FlipCard from './FlipCard.jsx';
import { paintings } from './paintings.js';
import './painting-detail.css';

const paintingId = window.location.pathname.match(/(\d{3})\.html$/)?.[1];
const painting = paintings.find(item => item.id === paintingId);

if (!painting) {
	throw new Error(`No painting is registered for page ${window.location.pathname}.`);
}

const artworks = [
	...(painting.image ? [{
		image: painting.image,
		alt: painting.alt,
		gradeSection: painting.gradeSection
	}] : []),
	...(painting.additionalArtworks || [])
];

if (artworks.length === 0) {
	artworks.push({ image: null, alt: painting.alt, gradeSection: painting.gradeSection });
}

function PaintingDetail() {
	const [artworkAspectRatios, setArtworkAspectRatios] = useState({});
	const categoryHref = `../categorias/${painting.collectionId}.html`;

	return (
		<>
			<a className="painting-back" href={categoryHref}>Volver a la categoría</a>
			<main className="painting-page">
				<header className="painting-heading">
					<p className="painting-number">Catálogo · {painting.id}</p>
					<h1>{painting.title}</h1>
				</header>

				<section className="painting-card-section" aria-label={`Tarjetas de ${painting.title}`}>
					{artworks.map((artwork, index) => {
						const artworkKey = artwork.image || `placeholder-${index}`;
						const handleArtworkLoad = event => {
							const { naturalWidth, naturalHeight } = event.currentTarget;
							if (!naturalWidth || !naturalHeight) return;
							const aspectRatio = naturalWidth / naturalHeight;
							setArtworkAspectRatios(current => (
								current[artworkKey] === aspectRatio
									? current
									: { ...current, [artworkKey]: aspectRatio }
							));
						};

						return (
							<FlipCard
								key={artworkKey}
								className="painting-flip-card"
								aspectRatio={artworkAspectRatios[artworkKey]}
								ariaLabel={`Tarjeta ${index + 1} de ${artworks.length} de ${painting.title}. Pulsa o arrastra para ver la ficha técnica.`}
								front={
									<img
										className="painting-art"
										src={artwork.image ? `./${artwork.image}` : './placeholder.svg'}
										alt={artwork.alt || `Pintura de ${painting.artist || painting.title}`}
										onLoad={handleArtworkLoad}
									/>
								}
								back={
									<div className="painting-card-back">
										<p className="card-eyebrow">Ficha técnica</p>
										<dl className="painting-facts">
											<div><dt>Artista</dt><dd>{painting.artist || 'Por definir'}</dd></div>
											{artwork.gradeSection && (
												<div><dt>Grado y sección</dt><dd>{artwork.gradeSection}</dd></div>
											)}
										</dl>
									</div>
								}
								axis="y"
								flipOnClick
								draggable
								tilt
								tiltMax={12}
								glare
								glareOpacity={0.18}
								hoverScale={1.02}
								perspective={1100}
								stiffness={170}
								damping={20}
								width={360}
								height={460}
								radius={4}
								background="#171020"
								color="#f7f1fb"
								shadow
								shadowColor="#000000"
								shadowOpacity={0.48}
							/>
						);
					})}
					<p className="card-hint">Haz clic o arrastra la tarjeta para voltearla</p>
				</section>
			</main>
		</>
	);
}

createRoot(document.getElementById('painting-root')).render(<PaintingDetail />);
