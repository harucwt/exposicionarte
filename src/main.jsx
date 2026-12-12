import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import FlexCarousel from './FlexCarousel.jsx';
import GhostFibers from './GhostFibers.jsx';
import PillNav from './PillNav.jsx';
import { collections } from './paintings.js';
import './main.css';

const navigationItems = [
	{ label: 'Home', href: '#home' },
	{ label: 'About', href: '#about' },
	{ label: 'Mapa', href: '#mapa' }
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
						bend={0.34}
						reach={0.38}
						curl="twist"
						dispersion={0.45}
						liquid={0}
						followCursor={false}
						autoplay={false}
						captureWheel
						onSelect={(_index, item) => {
							window.location.href = item.href;
						}}
					/>
				</section>

				<section id="about" className="info-section" aria-labelledby="about-title">
					<p className="eyebrow">About</p>
					<h2 id="about-title">Una exposición hecha para mirar de otra manera</h2>
					<p>
						Esta muestra reúne obras organizadas por recorridos cromáticos. Cada sección
						propone una conversación distinta entre color, paisaje, abstracción, emoción
						y aprendizaje.
					</p>
				</section>

				<section id="mapa" className="map-section" aria-labelledby="map-title">
					<header>
						<p className="eyebrow">Mapa</p>
						<h2 id="map-title">Recorrido de la exposición</h2>
					</header>
					<div className="map-route">
						{collections.map((collection, index) => (
							<a key={collection.id} href={`#${collection.id}`}>
								<span>{String(index + 1).padStart(2, '0')}</span>
								<strong>{collection.title}</strong>
							</a>
						))}
					</div>
				</section>
			</main>
		</>
	);
}

createRoot(document.getElementById('root')).render(<App />);
