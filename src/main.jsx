import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import FlexCarousel from './FlexCarousel.jsx';
import GhostFibers from './GhostFibers.jsx';
import PillNav from './PillNav.jsx';
import { collections } from './paintings.js';
import './main.css';

const navigationItems = [
	{ label: 'Home', href: '#home' },
	{ label: 'Mapa', href: '#mapa' },
	{ label: 'Créditos', href: '#creditos' }
];

const categoryItems = collections.map((collection, index) => ({
	id: collection.id,
	src: `./categorias/${String(index + 1).padStart(2, '0')}.svg`,
	alt: `Categoría ${collection.title}`,
	title: collection.title,
	subtitle: `${collection.count} obras`,
	href: `./categorias/${collection.id}.html`
}));

function App() {
	const [activeHref, setActiveHref] = useState('#home');

	useEffect(() => {
		const syncHash = () => setActiveHref(window.location.hash || '#home');
		syncHash();
		window.addEventListener('hashchange', syncHash);
		return () => window.removeEventListener('hashchange', syncHash);
	}, []);

	return (
		<>
			<header className="site-header">
				<PillNav
					items={navigationItems}
					activeHref={activeHref}
					onItemClick={(_event, item) => setActiveHref(item.href)}
				/>
			</header>

			<main id="home" className="exhibition-home">
				<section className="category-carousel" aria-label="Categorías de la exposición">
					<GhostFibers
						className="category-carousel__fibers"
						glowColor="#8b5cf6"
						lineColor="#dfd1fc"
						layers={3}
						twist={1.2}
						threads={72}
						fiberStyle="dots"
						depthOfField={0.85}
						hoverEffect="focus"
						intro
						mouseInteraction
					/>
					<FlexCarousel
						items={categoryItems}
						preset="liquid"
						intro="rise"
						cardHeight={0.5}
						gap={12}
						squeeze={0.2}
						focusOnClick
						captions
						fit="natural"
						radius={0}
						lensWidth={0.74}
						lensHeight={1.18}
						tilt={62}
						roundness={1}
						bend={0}
						reach={0}
						curl="none"
						dispersion={0}
						liquid={0}
						followCursor={false}
						autoplay={false}
						captureWheel
						onSelect={(_index, item) => {
							window.location.href = item.href;
						}}
					/>
				</section>

				<section id="mapa" className="map-section" aria-labelledby="map-title">
					<h2 id="map-title" className="visually-hidden">
						Mapa de la exposición
					</h2>
					<img
						className="map-section__image"
						src="./pinturas/plano-referencia.png"
						alt="Plano de referencia del recorrido de la exposición"
					/>
				</section>

				<section id="creditos" className="info-section" aria-labelledby="credits-title">
					<p className="eyebrow">Créditos</p>
					<h2 id="credits-title">Créditos</h2>
					<p>
						(creditos o no se que poner aca)
					</p>
				</section>
			</main>
		</>
	);
}

createRoot(document.getElementById('root')).render(<App />);
