import React, { useEffect, useRef } from 'react';

/**
 * Splash ambient floating light particles (emerald, electric blue, crimson).
 */
export const SplashParticlesCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const colors = ['#34d399', '#10b981', '#38bdf8', '#fb7185', '#fde047'];
    const particles = Array.from({ length: 48 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 1.5 + Math.random() * 3.5,
      vx: (Math.random() - 0.5) * 0.65,
      vy: -0.35 - Math.random() * 0.75,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 0.25 + Math.random() * 0.55,
    }));

    let rafId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -12) {
          p.y = canvas.height + 12;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -12) p.x = canvas.width + 12;
        if (p.x > canvas.width + 12) p.x = -12;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} data-testid="splash-canvas" className="pointer-events-none absolute inset-0 h-full w-full" />;
};

/**
 * Celebration Fireworks + Firecracker Sparks + Confetti Canvas for Phase 2 Login.
 */
export const FireworksCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    type Spark = { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string; size: number };
    type Rocket = { x: number; y: number; vy: number; targetY: number; color: string };
    type Confetti = { x: number; y: number; vx: number; vy: number; w: number; h: number; rot: number; vr: number; color: string };

    const palette = ['#10b981', '#34d399', '#38bdf8', '#f43f5e', '#fbbf24', '#ffffff'];
    let rockets: Rocket[] = [];
    let sparks: Spark[] = [];
    const confetti: Confetti[] = Array.from({ length: 34 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.9,
      vy: 0.7 + Math.random() * 1.1,
      w: 5 + Math.random() * 5,
      h: 3 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.08,
      color: palette[Math.floor(Math.random() * palette.length)],
    }));

    const launchFirework = () => {
      rockets.push({
        x: canvas.width * (0.12 + Math.random() * 0.76),
        y: canvas.height + 10,
        vy: -7.5 - Math.random() * 3.5,
        targetY: canvas.height * (0.12 + Math.random() * 0.34),
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    };

    const explode = (x: number, y: number, color: string) => {
      const count = 34;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
        const speed = 1.6 + Math.random() * 4.2;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 45 + Math.random() * 35,
          color: Math.random() > 0.3 ? color : '#fef08a',
          size: 1.5 + Math.random() * 2.2,
        });
      }
    };

    // Immediate celebratory burst on mount
    explode(canvas.width * 0.22, canvas.height * 0.2, '#34d399');
    explode(canvas.width * 0.78, canvas.height * 0.22, '#38bdf8');
    explode(canvas.width * 0.5, canvas.height * 0.14, '#fb7185');

    let frame = 0;
    let rafId = 0;
    const tick = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (frame % 62 === 0) launchFirework();

      rockets = rockets.filter((r) => {
        r.y += r.vy;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#fef08a';
        ctx.fill();
        if (r.y <= r.targetY) {
          explode(r.x, r.y, r.color);
          return false;
        }
        return true;
      });

      sparks = sparks.filter((s) => {
        s.life++;
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.05;
        s.vx *= 0.985;
        const alpha = Math.max(0, 1 - s.life / s.maxLife);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.globalAlpha = alpha;
        ctx.fill();
        return s.life < s.maxLife;
      });
      ctx.globalAlpha = 1;

      for (const c of confetti) {
        c.x += c.vx;
        c.y += c.vy;
        c.rot += c.vr;
        if (c.y > canvas.height + 16) {
          c.y = -12;
          c.x = Math.random() * canvas.width;
        }
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.globalAlpha = 0.72;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} data-testid="fireworks-canvas" className="pointer-events-none absolute inset-0 h-full w-full" />;
};

/**
 * DORR! Celebration Flash + Shockwave Ring + Crisp Sparks Transition Overlay (no smoke clouds).
 */
export const DorrSmokeOverlay: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    const sparkColors = ['#34d399', '#fbbf24', '#38bdf8', '#f43f5e', '#ffffff'];
    const sparks = Array.from({ length: 48 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 48 + (Math.random() - 0.5) * 0.25;
      const speed = 5 + Math.random() * 14;
      return {
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2.5 + Math.random() * 3.5,
        color: sparkColors[i % sparkColors.length],
      };
    });

    const duration = 1150;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Brief emerald-white celebration flash
      if (t < 0.24) {
        const flashAlpha = (1 - t / 0.24) * 0.55;
        ctx.fillStyle = `rgba(209, 250, 229, ${flashAlpha})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // Expanding crisp shockwave ring
      if (t < 0.65) {
        ctx.beginPath();
        ctx.arc(cx, cy, t * Math.max(canvas.width, canvas.height) * 0.85, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(52, 211, 153, ${0.8 * (1 - t / 0.65)})`;
        ctx.lineWidth = Math.max(1, 8 * (1 - t / 0.65));
        ctx.stroke();
      }

      // Clean radial celebratory sparks (no smoke)
      const sparkAlpha = Math.max(0, 1 - t * 1.15);
      if (sparkAlpha > 0) {
        for (const s of sparks) {
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= 0.96;
          s.vy *= 0.96;
          s.vy += 0.14;
          ctx.globalAlpha = sparkAlpha;
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * (1 - t * 0.4), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      if (elapsed < duration) {
        rafId = requestAnimationFrame(tick);
      } else {
        onComplete();
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-auto bg-emerald-950/30 backdrop-blur-[2px]">
      <canvas ref={canvasRef} data-testid="dorr-canvas" className="absolute inset-0 h-full w-full" />
      <div className="relative z-10 gw-dorr-pop text-center select-none">
        <div
          className="font-display text-7xl sm:text-9xl font-black tracking-tight text-white"
          style={{
            WebkitTextStroke: '3px #047857',
            textShadow: '0 8px 36px rgba(16,185,129,0.9), 0 0 60px rgba(251,191,36,0.7)',
          }}
        >
          DORR!
        </div>
        <div className="mt-2 font-display text-lg sm:text-xl font-bold tracking-wider text-emerald-100 drop-shadow">
          Selamat Datang di GENVAR WORD
        </div>
      </div>
    </div>
  );
};

/**
 * Gold Coin Rain Canvas inside the Rewards / Withdraw Modal.
 */
export const CoinRainCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.parentElement?.clientWidth || 400;
      canvas.height = canvas.parentElement?.clientHeight || 220;
    };
    resize();

    const coins = Array.from({ length: 32 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      vy: 2.5 + Math.random() * 4.5,
      r: 7 + Math.random() * 7,
      spin: Math.random() * Math.PI * 2,
      vs: 0.06 + Math.random() * 0.1,
    }));

    let rafId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const c of coins) {
        c.y += c.vy;
        c.spin += c.vs;
        if (c.y > canvas.height + 20) {
          c.y = -20;
          c.x = Math.random() * canvas.width;
        }
        const scaleX = Math.max(0.22, Math.abs(Math.cos(c.spin)));
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.scale(scaleX, 1);
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        const grad = ctx.createRadialGradient(-c.r * 0.3, -c.r * 0.3, 1, 0, 0, c.r);
        grad.addColorStop(0, '#fef08a');
        grad.addColorStop(0.55, '#f59e0b');
        grad.addColorStop(1, '#92400e');
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, []);

  return <canvas ref={canvasRef} data-testid="coin-rain-canvas" className="pointer-events-none absolute inset-0 h-full w-full" />;
};
