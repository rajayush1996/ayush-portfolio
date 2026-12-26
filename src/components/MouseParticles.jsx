import React, { useEffect, useRef } from "react";

const MAX_PARTICLES = 24;
const PARTICLE_LIFE = 800;

const MouseParticles = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    /* Skip on touch devices and when user prefers reduced motion */
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isCoarsePointer || prefersReducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const particles = [];
    let animId = null;
    let lastSpawn = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const draw = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const now = Date.now();
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        const age = now - p.born;
        if (age > PARTICLE_LIFE) {
          particles.splice(i, 1);
          continue;
        }
        const t = age / PARTICLE_LIFE;
        const alpha = 1 - t;
        const r = 3.5 * (1 - t * 0.5);
        p.x += p.vx;
        p.y += p.vy;
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        gradient.addColorStop(0, `rgba(0,240,255,${alpha})`);
        gradient.addColorStop(1, `rgba(255,0,229,${alpha * 0.5})`);
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      }
      if (particles.length > 0) {
        animId = requestAnimationFrame(draw);
      } else {
        animId = null;
      }
    };

    const handleMouseMove = (e) => {
      const now = Date.now();
      if (now - lastSpawn < 50) return;
      lastSpawn = now;
      if (particles.length >= MAX_PARTICLES) particles.shift();
      particles.push({
        x: e.clientX,
        y: e.clientY,
        born: now,
        vx: (Math.random() - 0.5) * 1.5,
        vy: -Math.random() * 1.5,
      });
      if (!animId) {
        animId = requestAnimationFrame(draw);
      }
    };

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", resize);
      if (animId) cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 9999 }}
    />
  );
};

export default MouseParticles;
