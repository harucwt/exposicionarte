import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import GhostFibers from './GhostFibers.jsx';
import PillNav from './PillNav.jsx';
import { collections, paintingsByCollection } from './paintings.js';
import './main.css';

const navigationItems = [
	{ label: 'Home', href: '#home' },
	{ label: 'About', href: '#about' },
	{ label: 'Mapa', href: '#mapa' }
];

function PaintingCard({ painting, accent }) {
	const image = painting.image ? `./pinturas/${painting.image}` : './pinturas/placeholder.svg';

	return (
		<a className="painting-card" href={painting.href} style={{ '--card-accent': accent }}>
			<div className="painting-card__image">
				<img src={image} alt={painting.alt} loading="lazy" />
				<span>{painting.id}</span>
			</div>
			<div className="painting-card__copy">
				<h3>{painting.title}</h3>
				<p>{painting.subtitle}</p>
			</div>
		</a>
	);
}

function CollectionSection({ collection, index }) {
	const items = paintingsByCollection[collection.id];

	return (
		<section
			className="collection-section"
			id={collection.id}
			aria-labelledby={`${collection.id}-title`}
			style={{ '--section-accent': collection.accent }}
		>
			<header className="collection-section__header">
				<p>Sección {String(index + 1).padStart(2, '0')}</p>
				<h2 id={`${collection.id}-title`}>{collection.title}</h2>
				<div>
					<span>{items.length} obras</span>
					<p>{collection.description}</p>
				</div>
			</header>
			<div className="painting-grid">
				{items.map(painting => (
					<PaintingCard key={painting.id} painting={painting} accent={collection.accent} />
				))}
			</div>
		</section>
	);
}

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
			<div className="fibers-layer" aria-hidden="true">
				<GhostFibers
					glowColor="#8b5cf6"
					lineColor="#dfd1fc"
					secondaryColor="#6f4ac5"
					threads={72}
					twist={1.2}
					speed={0.42}
					volume={0.7}
					mouseInteraction
					hoverEffect="focus"
					pulseOnClick
					intro
				/>
			</div>

			<header className="site-header">
				<PillNav
					items={navigationItems}
					activeHref={activeHref}
					logo="EA"
					logoAlt="Ir al inicio"
					onItemClick={(_event, item) => setActiveHref(item.href)}
				/>
			</header>

			<main id="home" className="exhibition-home">
				<section className="hero" aria-labelledby="hero-title">
					<p className="eyebrow">Exposición colectiva · 2026</p>
					<h1 id="hero-title">
						El color como
						<span>lenguaje visual</span>
					</h1>
					<p>
						Cinco recorridos para observar cómo el color construye paisajes, emociones,
						formas y nuevas formas de mirar.
					</p>
					<a href="#descubriendo-el-color">Explorar la colección</a>
				</section>

				<div className="collection-list">
					{collections.map((collection, index) => (
						<CollectionSection key={collection.id} collection={collection} index={index} />
					))}
				</div>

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
