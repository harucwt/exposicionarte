import { useId } from 'react';
import './GlassSurface.css';

export default function GlassSurface({
	children,
	className = '',
	style,
	borderRadius = 999,
	backgroundOpacity = 0.12,
	blur = 18
}) {
	const id = useId().replace(/:/g, '');

	return (
		<div
			className={`glass-surface ${className}`}
			style={{
				...style,
				'--glass-radius': `${borderRadius}px`,
				'--glass-opacity': backgroundOpacity,
				'--glass-blur': `${blur}px`,
				'--glass-filter-id': `url(#glass-${id})`
			}}
		>
			<svg className="glass-surface__filter" aria-hidden="true">
				<defs>
					<filter id={`glass-${id}`} x="-20%" y="-20%" width="140%" height="140%">
						<feGaussianBlur stdDeviation="0.6" />
					</filter>
				</defs>
			</svg>
			<span className="glass-surface__shine" aria-hidden="true" />
			<div className="glass-surface__content">{children}</div>
		</div>
	);
}
