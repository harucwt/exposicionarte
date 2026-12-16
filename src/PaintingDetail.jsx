import { useEffect, useState } from 'react';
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
	const [editableDetails, setEditableDetails] = useState(null);
	const [metadataError, setMetadataError] = useState('');
	const [deviceTiltEnabled, setDeviceTiltEnabled] = useState(false);
	const [motionError, setMotionError] = useState('');
	const [supportsDeviceOrientation] = useState(
		() => typeof window.DeviceOrientationEvent !== 'undefined'
	);
	const categoryHref = `../categorias/${painting.collectionId}.html`;
	const artist = editableDetails ? editableDetails.artist : painting.artist || '';
	const title = painting.editableConfig
		? artist || `Pintura ${painting.id}`
		: artist || painting.title;

	const toggleDeviceTilt = async () => {
		if (deviceTiltEnabled) {
			setDeviceTiltEnabled(false);
			setMotionError('');
			return;
		}

		setMotionError('');
		try {
			const requestPermission = window.DeviceOrientationEvent.requestPermission;
			if (typeof requestPermission === 'function') {
				const permission = await requestPermission.call(window.DeviceOrientationEvent);
				if (permission !== 'granted') {
					setMotionError('No se concedió permiso para usar el movimiento del dispositivo.');
					return;
				}
			}
			setDeviceTiltEnabled(true);
		} catch (error) {
			console.error(error);
			setMotionError('No se pudo activar el movimiento. Revisa los permisos del navegador.');
		}
	};

	useEffect(() => {
		if (!painting.editableConfig) return undefined;

		let active = true;
		const configUrl = `./${painting.editableConfig}`;
		fetch(configUrl, { cache: 'no-store' })
			.then(response => {
				if (!response.ok) {
					throw new Error(`Failed to load painting ${painting.id} metadata: ${response.status}`);
				}
				return response.text();
			})
			.then(markup => {
				const config = new DOMParser().parseFromString(markup, 'text/html');
				const getMetaContent = name =>
					config.querySelector(`meta[name="${name}"]`)?.content.trim() || '';
				if (active) {
					setEditableDetails({
						artist: getMetaContent('painting-artist'),
						gradeSection: getMetaContent('painting-grade-section')
					});
				}
			})
			.catch(error => {
				console.error(error);
				if (active) setMetadataError('No se pudo cargar la ficha editable de esta pintura.');
			});

		return () => {
			active = false;
		};
	}, []);

	return (
		<>
			<a className="painting-back" href={categoryHref}>Volver a la categoría</a>
			<main className="painting-page">
				<header className="painting-heading">
					<p className="painting-number">Catálogo · {painting.id}</p>
					<h1>{title}</h1>
				</header>

				<section
					className={`painting-card-section${artworks.length === 1 ? ' painting-card-section--single' : ''}`}
					aria-label={`Tarjetas de ${title}`}
				>
					{supportsDeviceOrientation && (
						<button
							className="motion-toggle"
							type="button"
							aria-pressed={deviceTiltEnabled}
							onClick={toggleDeviceTilt}
						>
							{deviceTiltEnabled ? 'Desactivar movimiento' : 'Mover con el dispositivo'}
						</button>
					)}
					{artworks.map((artwork, index) => {
						const artworkKey = artwork.image || `placeholder-${index}`;
						const gradeSection = editableDetails
							? editableDetails.gradeSection
							: artwork.gradeSection;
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
								deviceTilt={deviceTiltEnabled}
								ariaLabel={`Tarjeta ${index + 1} de ${artworks.length} de ${title}. Pulsa o arrastra para ver la ficha técnica.`}
								front={
									<img
										className="painting-art"
										src={artwork.image ? `./${artwork.image}` : './placeholder.svg'}
										alt={painting.editableConfig
											? `Pintura de ${title}`
											: artwork.alt || `Pintura de ${artist || title}`}
										onLoad={handleArtworkLoad}
									/>
								}
								back={
									<div className="painting-card-back">
										<p className="card-eyebrow">Ficha técnica</p>
										<dl className="painting-facts">
											<div><dt>Artista</dt><dd>{artist || 'Por definir'}</dd></div>
											{gradeSection && (
												<div><dt>Grado y sección</dt><dd>{gradeSection}</dd></div>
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
					<p className="card-hint">
						{deviceTiltEnabled
							? 'Inclina el dispositivo para inspeccionar la pintura. Toca la tarjeta para voltearla.'
							: 'Haz clic o arrastra la tarjeta para voltearla'}
					</p>
					{metadataError && <p role="alert">{metadataError}</p>}
					{motionError && <p className="motion-error" role="alert">{motionError}</p>}
				</section>
			</main>
		</>
	);
}

createRoot(document.getElementById('painting-root')).render(<PaintingDetail />);
