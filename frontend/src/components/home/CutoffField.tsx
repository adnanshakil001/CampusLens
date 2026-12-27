'use client';

import * as React from 'react';
import { useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/cn';

export interface CutoffFieldProps {
  className?: string;
}

interface NodePoint {
  x: number;
  y: number;
  drift: number;
  radius: number;
}

/**
 * "The Cutoff Field" — a lightweight Canvas 2D network of campus nodes and
 * rank-contour lines. It is decorative, lazy-mounted once it intersects the
 * viewport, pauses offscreen, caps DPR at 1.5, and draws one static frame
 * when the visitor prefers reduced motion. Never the LCP element.
 */
export const CutoffField: React.FC<CutoffFieldProps> = ({ className }) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = useReducedMotion();
  // Start false on both server and client so the first client render matches
  // the server markup; the canvas mounts after the effect observes the viewport.
  const [armed, setArmed] = React.useState(false);
  const [inView, setInView] = React.useState(false);

  // Lazy-mount the canvas only after the hero area has been seen.
  React.useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      const frame = window.requestAnimationFrame(() => {
        setArmed(true);
        setInView(true);
      });
      return () => window.cancelAnimationFrame(frame);
    }

    const node = containerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setArmed(true);
      },
      { rootMargin: '120px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    if (!armed || !inView) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const context = canvas.getContext('2d');
    if (!context) return;

    let width = 0;
    let height = 0;
    let colors = {
      contour: '#5F6878',
      node: '#1B3B82',
      signal: '#D94E28',
    };
    let nodes: NodePoint[] = [];

    const readColors = () => {
      const styles = getComputedStyle(canvas);
      const outline = styles.getPropertyValue('--outline').trim() || '#5F6878';
      const primary = styles.getPropertyValue('--primary-text').trim() || '#1B3B82';
      const accent = styles.getPropertyValue('--secondary-text').trim() || '#B8401F';
      colors = { contour: outline, node: primary, signal: accent };
    };

    const seedNodes = () => {
      const count = width < 640 ? 9 : 12;
      nodes = Array.from({ length: count }, (_, index) => {
        const x = ((index * 0.6180339887) % 1) * width;
        const y = ((index * 0.3819660113 + 0.13) % 1) * height;
        return {
          x,
          y,
          drift: 0.45 + (index % 4) * 0.18,
          radius: index % 3 === 0 ? 3 : 2,
        };
      });
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      readColors();
      seedNodes();
    };

    const draw = (time: number) => {
      const reduced = Boolean(prefersReducedMotion);
      const t = reduced ? 0 : time / 1000;

      context.clearRect(0, 0, width, height);

      // Rank contours: quiet concentric curves, offset slowly over time.
      context.save();
      context.lineWidth = 1;
      for (let ring = 0; ring < 5; ring += 1) {
        const radiusX = width * (0.2 + ring * 0.11);
        const radiusY = height * (0.22 + ring * 0.09);
        const offsetX = width * 0.68 + Math.sin(t * 0.12 + ring * 0.7) * 8;
        const offsetY = height * 0.42 + Math.cos(t * 0.1 + ring * 0.5) * 6;
        context.beginPath();
        context.ellipse(
          offsetX,
          offsetY,
          radiusX,
          radiusY,
          -0.28 + Math.sin(t * 0.08 + ring) * 0.02,
          0,
          Math.PI * 2
        );
        context.strokeStyle = colors.contour;
        context.globalAlpha = 0.1 + ring * 0.015;
        context.stroke();
      }
      context.restore();

      // Node positions drift on a tiny sine/cosine loop.
      const positions = nodes.map((node) => ({
        x: node.x + Math.sin(t * node.drift + node.radius) * 7,
        y: node.y + Math.cos(t * node.drift * 0.8 + node.x * 0.01) * 6,
        radius: node.radius,
      }));

      // Rank links between nearby campus nodes.
      context.save();
      for (let i = 0; i < positions.length; i += 1) {
        for (let j = i + 1; j < positions.length; j += 1) {
          const a = positions[i];
          const b = positions[j];
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          if (distance > Math.min(width, height) * 0.36) continue;
          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(b.x, b.y);
          context.strokeStyle = colors.node;
          context.globalAlpha = Math.max(0.06, 0.2 - distance / (Math.min(width, height) * 2.2));
          context.lineWidth = 1;
          context.stroke();
        }
      }
      context.restore();

      // Campus nodes; every third node carries the warm signal accent.
      positions.forEach((node, index) => {
        context.beginPath();
        context.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        context.fillStyle = index % 4 === 0 ? colors.signal : colors.node;
        context.globalAlpha = index % 4 === 0 ? 0.5 : 0.32;
        context.fill();
      });
    };

    resize();

    let frame = 0;
    const renderFrame = (time: number) => {
      draw(time);
      if (!prefersReducedMotion) {
        frame = window.requestAnimationFrame(renderFrame);
      }
    };

    if (prefersReducedMotion) {
      draw(0);
    } else {
      frame = window.requestAnimationFrame(renderFrame);
    }

    const handleResize = () => {
      resize();
      if (prefersReducedMotion) draw(0);
    };

    const themeObserver = new MutationObserver(() => {
      readColors();
      if (prefersReducedMotion) draw(0);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    window.addEventListener('resize', handleResize);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', handleResize);
      themeObserver.disconnect();
    };
  }, [armed, inView, prefersReducedMotion]);

  return (
    <div ref={containerRef} aria-hidden="true" className={cn('relative overflow-hidden', className)}>
      {armed ? (
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
      ) : null}
    </div>
  );
};
