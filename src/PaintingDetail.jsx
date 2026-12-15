import { createRoot } from 'react-dom/client';
import FlipCard from './FlipCard.jsx';
import { paintings } from './paintings.js';
import './painting-detail.css';

const paintingId = window.location.pathname.match(/(\d{3})\.html$/)?.[1];
const painting = paintings.find(item => item.id === paintingId);

if (!painting) {
	throw new Error(`No painting is registered for page ${window.location.pathname}.`);
}

const imageSrcs = [painting.image, ...(painting.additionalImages || [])]
	.filter(Boolean)
	.map(image => `./${image}`);

function PaintingDetail() {
	const categoryHref = `../categorias/${painting.collectionId}.html`;

	return (
		<>
			<a className="painting-back" href={categoryHref}>Volver a la categoría</a>
			<main className="painting-page">
				<header className="painting-heading">
					<p className="painting-number">Catálogo · {painting.id}</p>
					<h1>{painting.title}</h1>
				</header>

				<section className="painting-card-section" aria-label={`Tarjeta de ${painting.title}`}>
					<FlipCard
						className="painting-flip-card"
						ariaLabel={`Tarjeta de ${painting.title}. Pulsa o arrastra para ver la ficha técnica.`}
						front={
							imageSrcs.length > 1 ? (
								<div className="painting-art-pair">
									{imageSrcs.map((src, index) => (
										<img
											key={src}
											className="painting-art"
											src={src}
											alt={index === 0 ? painting.alt : `Pintura adicional de ${painting.artist || painting.title}`}
										/>
									))}
								</div>
							) : (
								<img
									className="painting-art"
									src={imageSrcs[0] || './placeholder.svg'}
									alt={painting.alt}
								/>
							)
						}
						back={
							<div className="painting-card-back">
								<p className="card-eyebrow">Ficha técnica</p>
								<dl className="painting-facts">
									<div><dt>Artista</dt><dd>{painting.artist || 'Por definir'}</dd></div>
									{painting.gradeSection && (
										<div><dt>Grado y sección</dt><dd>{painting.gradeSection}</dd></div>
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
					<p className="card-hint">Haz clic o arrastra la tarjeta para voltearla</p>
				</section>
			</main>
		</>
	);
}

createRoot(document.getElementById('painting-root')).render(<PaintingDetail />);
