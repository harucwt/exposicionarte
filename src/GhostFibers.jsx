import { useEffect, useRef } from 'react';
import './GhostFibers.css';

const palette = ['#8b5cf6', '#d8b4fe', '#6d28d9', '#f0abfc'];

export default function GhostFibers({
	glowColor = '#8b5cf6',
	lineColor = '#dfd1fc',
	speed = 0.5,
	threads = 72,
	mouseInteraction = true,
	paused = false,
	className = '',
	...rest
}) {
	const containerRef = useRef(null);
	const canvasRef = useRef(null);

	useEffect(() => {
		const canvas = canvasRef.current;
		const container = containerRef.current;
		if (!canvas || !container) return undefined;

		const context = canvas.getContext('2d');
		if (!context) return undefined;

		let frame = 0;
		let width = 0;
		let height = 0;
		let pointerX = 0.5;
		let pointerY = 0.5;
		let time = 0;
		let last = performance.now();

		const resize = () => {
			const rect = container.getBoundingClientRect();
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			width = rect.width;
			height = rect.height;
			canvas.width = Math.round(width * dpr);
			canvas.height = Math.round(height * dpr);
			canvas.style.width = `${width}px`;
			canvas.style.height = `${height}px`;
			context.setTransform(dpr, 0, 0, dpr, 0, 0);
		};

		const onPointerMove = event => {
			const rect = container.getBoundingClientRect();
			pointerX = (event.clientX - rect.left) / Math.max(rect.width, 1);
			pointerY = (event.clientY - rect.top) / Math.max(rect.height, 1);
		};

		const draw = now => {
			const delta = Math.min((now - last) / 1000, 0.05);
			last = now;
			if (!paused) time += delta * speed;
			context.clearRect(0, 0, width, height);
			context.globalCompositeOperation = 'lighter';

			const count = Math.max(24, Math.min(120, Math.round(threads)));
			for (let index = 0; index < count; index++) {
				const ratio = index / count;
				const phase = ratio * Math.PI * 8 + time * (0.22 + ratio * 0.18);
				const baseY = height * (0.18 + ratio * 0.64);
				const bend = (pointerX - 0.5) * 70 * (mouseInteraction ? 1 : 0);
				const gradient = context.createLinearGradient(0, baseY, width, baseY);
				gradient.addColorStop(0, 'rgba(9, 7, 17, 0)');
				gradient.addColorStop(0.28, index % 3 === 0 ? glowColor : lineColor);
				gradient.addColorStop(0.72, palette[index % palette.length]);
				gradient.addColorStop(1, 'rgba(9, 7, 17, 0)');
				context.strokeStyle = gradient;
				context.globalAlpha = 0.12 + (index % 7) * 0.018;
				context.lineWidth = index % 11 === 0 ? 1.35 : 0.65;
				context.beginPath();
				for (let x = -40; x <= width + 40; x += 28) {
					const distance = x / Math.max(width, 1);
					const y =
						baseY +
						Math.sin(phase + distance * 5.2) * (24 + ratio * 38) +
						Math.cos(distance * 8 - time * 0.32) * 18 +
						(pointerY - 0.5) * 34 +
						bend * Math.sin(distance * Math.PI);
					if (x === -40) context.moveTo(x, y);
					else context.lineTo(x, y);
				}
				context.stroke();
			}

			context.globalCompositeOperation = 'source-over';
			context.globalAlpha = 1;
			frame = requestAnimationFrame(draw);
		};

		const resizeObserver = new ResizeObserver(resize);
		resizeObserver.observe(container);
		window.addEventListener('pointermove', onPointerMove, { passive: true });
		resize();
		frame = requestAnimationFrame(draw);

		return () => {
			cancelAnimationFrame(frame);
			resizeObserver.disconnect();
			window.removeEventListener('pointermove', onPointerMove);
		};
	}, [glowColor, lineColor, mouseInteraction, paused, speed, threads]);

	return (
		<div
			ref={containerRef}
			className={`ghost-fibers-container${className ? ` ${className}` : ''}`}
			{...rest}
		>
			<canvas ref={canvasRef} className="ghost-fibers-canvas" aria-hidden="true" />
		</div>
	);
}
