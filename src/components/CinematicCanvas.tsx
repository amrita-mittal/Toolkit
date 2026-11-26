import { useEffect, useRef } from 'react';

interface LightNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
}

export function CinematicCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationFrameId = 0;
    let width = 0;
    let height = 0;
    const pointer = { x: -9999, y: -9999 };
    const nodes: LightNode[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      nodes.length = 0;
      const count = Math.min(68, Math.max(28, Math.floor((width * height) / 18000)));
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.42,
          vy: (Math.random() - 0.5) * 0.42,
          radius: Math.random() * 1.7 + 1,
          alpha: Math.random() * 0.5 + 0.22,
        });
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };

    const handlePointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const drawFrame = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      // Subtle warm amber ambient glow sweep
      const sweepX = width * 0.72 + (prefersReducedMotion ? 0 : Math.sin(time * 0.0005) * 48);
      const sweepY = height * 0.36 + (prefersReducedMotion ? 0 : Math.cos(time * 0.0004) * 28);
      const gradient = ctx.createRadialGradient(
        sweepX,
        sweepY,
        10,
        sweepX,
        sweepY,
        Math.max(width, height) * 0.48
      );
      gradient.addColorStop(0, 'rgba(245, 158, 11, 0.14)');
      gradient.addColorStop(0.5, 'rgba(245, 158, 11, 0.04)');
      gradient.addColorStop(1, 'rgba(6, 7, 9, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Interactive ambient network lattice
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!prefersReducedMotion) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
        }

        const distPtr = Math.hypot(pointer.x - n.x, pointer.y - n.y);
        const nearCursor = distPtr < 190;

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dist = Math.hypot(n.x - m.x, n.y - m.y);
          if (dist < 155) {
            const lineAlpha = (1 - dist / 155) * (nearCursor ? 0.38 : 0.15);
            ctx.strokeStyle = nearCursor
              ? `rgba(245, 158, 11, ${lineAlpha})`
              : `rgba(226, 232, 240, ${lineAlpha})`;
            ctx.lineWidth = nearCursor ? 1.15 : 0.85;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = nearCursor
          ? 'rgba(251, 191, 36, 0.95)'
          : `rgba(244, 245, 247, ${n.alpha})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, nearCursor ? n.radius + 1.1 : n.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        animationFrameId = requestAnimationFrame(drawFrame);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    animationFrameId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
