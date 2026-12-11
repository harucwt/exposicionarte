import { useEffect, useRef, useState } from 'react';
import GlassSurface from './GlassSurface.jsx';
import './PillNav.css';

export default function PillNav({
	items,
	activeHref,
	logo = 'EA',
	logoAlt = 'Exposición de arte',
	onItemClick,
	ariaLabel = 'Navegación principal'
}) {
	const [open, setOpen] = useState(false);
	const navRef = useRef(null);

	useEffect(() => {
		const closeOnOutsideClick = event => {
			if (!navRef.current?.contains(event.target)) setOpen(false);
		};
		document.addEventListener('pointerdown', closeOnOutsideClick);
		return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
	}, []);

	const handleClick = (event, item) => {
		setOpen(false);
		onItemClick?.(event, item);
	};

	return (
		<GlassSurface className="pill-nav" borderRadius={999} blur={22}>
			<nav ref={navRef} aria-label={ariaLabel}>
				<a className="pill-nav__logo" href="#home" aria-label={logoAlt}>
					{logo}
				</a>
				<button
					className="pill-nav__toggle"
					type="button"
					aria-expanded={open}
					aria-controls="pill-nav-menu"
					onClick={() => setOpen(value => !value)}
				>
					<span />
					<span />
				</button>
				<ul id="pill-nav-menu" className={`pill-nav__items${open ? ' is-open' : ''}`}>
					{items.map(item => (
						<li key={item.href}>
							<a
								className={activeHref === item.href ? 'is-active' : ''}
								href={item.href}
								aria-current={activeHref === item.href ? 'page' : undefined}
								onClick={event => handleClick(event, item)}
							>
								{item.label}
							</a>
						</li>
					))}
				</ul>
			</nav>
		</GlassSurface>
	);
}
