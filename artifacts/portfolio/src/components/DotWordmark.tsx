import { useEffect, useRef } from "react";

type Props = {
  text?: string;
  className?: string;
};

// The big "WINTAS" at the bottom of the footer, drawn as a grid of dots.
// - Moving the mouse (or a finger) over it drags the nearby dots along with
//   it and lights them up lime; they then spring back and fade to white.
// - On touch screens a short sweep plays once when it scrolls into view.
// - Visitors who prefer reduced motion get the still dot lettering.
// - The animation only runs while something is moving and the footer is on screen.

const LIME: [number, number, number] = [205, 230, 0]; // #cde600, the site's accent
const GREEN: [number, number, number] = [110, 190, 40];
const REST: [number, number, number] = [240, 240, 236];

const RADIUS = 130; // CSS px around the pointer that get pushed
const SPRING = 0.075; // pull back home
const DAMPING = 0.82;
const HEAT_FADE = 0.975; // how slowly the green fades

type Dot = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; heat: number };

function mix(a: [number, number, number], b: [number, number, number], t: number) {
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(
    a[2] + (b[2] - a[2]) * t,
  )})`;
}

function colourFor(heat: number) {
  if (heat < 0.02) return mix(REST, REST, 0);
  // white -> soft green -> lime as the dot gets "hotter"
  return heat < 0.5 ? mix(REST, GREEN, heat / 0.5) : mix(GREEN, LIME, (heat - 0.5) / 0.5);
}

export default function DotWordmark({ text = "WINTAS", className = "" }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(hover: none)").matches;

    let dots: Dot[] = [];
    let dotR = 2;
    let w = 0;
    let h = 0;
    let raf = 0;
    let running = false;
    let inView = false;
    let swept = false;
    let cancelled = false;
    // pointer, in canvas CSS px; px/py = previous position, to know how fast it moves
    const ptr = { x: -9999, y: -9999, px: -9999, py: -9999, active: false };

    const build = () => {
      const rect = wrap.getBoundingClientRect();
      w = Math.max(1, Math.round(rect.width));
      // the lettering is about as tall as a fifth of its width, plus room for the dots to swing
      h = Math.round(w * 0.22);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Draw the word once off-screen, then keep a dot wherever the letters are.
      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const o = off.getContext("2d", { willReadFrequently: true });
      if (!o) return;
      let size = h;
      o.font = `800 ${size}px Inter, sans-serif`;
      const measured = o.measureText(text).width;
      size = Math.min(h * 1.05, (size * w * 0.98) / measured);
      o.font = `800 ${size}px Inter, sans-serif`;
      o.textAlign = "center";
      o.textBaseline = "middle";
      o.fillStyle = "#fff";
      o.fillText(text, w / 2, h / 2 + size * 0.04);

      const data = o.getImageData(0, 0, w, h).data;
      // about 170 columns of dots across the whole width, never closer than 4px
      const gap = Math.max(4, w / 170);
      dotR = gap * 0.36;
      const next: Dot[] = [];
      for (let y = gap / 2; y < h; y += gap) {
        for (let x = gap / 2; x < w; x += gap) {
          if (data[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 128) {
            next.push({ hx: x, hy: y, x, y, vx: 0, vy: 0, heat: 0 });
          }
        }
      }
      dots = next;
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      // Group dots by colour so we fill each colour once.
      const buckets = new Map<string, Dot[]>();
      for (const d of dots) {
        const c = colourFor(Math.round(d.heat * 20) / 20);
        let b = buckets.get(c);
        if (!b) buckets.set(c, (b = []));
        b.push(d);
      }
      for (const [c, list] of buckets) {
        ctx.fillStyle = c;
        ctx.beginPath();
        for (const d of list) {
          ctx.moveTo(d.x + dotR, d.y);
          ctx.arc(d.x, d.y, dotR, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    };

    const step = () => {
      const mvx = ptr.active ? ptr.x - ptr.px : 0;
      const mvy = ptr.active ? ptr.y - ptr.py : 0;
      ptr.px = ptr.x;
      ptr.py = ptr.y;
      let moving = false;

      for (const d of dots) {
        if (ptr.active) {
          const dx = d.x - ptr.x;
          const dy = d.y - ptr.y;
          const dist = Math.hypot(dx, dy);
          if (dist < RADIUS) {
            const f = 1 - dist / RADIUS;
            const ff = f * f;
            // dragged along with the pointer, and pushed out a little from its centre
            d.vx += mvx * ff * 0.55 + (dx / (dist || 1)) * ff * 1.6;
            d.vy += mvy * ff * 0.55 + (dy / (dist || 1)) * ff * 1.6;
            d.heat = Math.max(d.heat, Math.min(1, ff * 1.6));
          }
        }
        d.vx = (d.vx + (d.hx - d.x) * SPRING) * DAMPING;
        d.vy = (d.vy + (d.hy - d.y) * SPRING) * DAMPING;
        d.x += d.vx;
        d.y += d.vy;
        d.heat *= HEAT_FADE;
        if (d.heat < 0.01) d.heat = 0;
        if (d.heat > 0 || Math.abs(d.vx) > 0.02 || Math.abs(d.vy) > 0.02 || Math.abs(d.hx - d.x) > 0.1) {
          moving = true;
        }
      }
      draw();
      if ((moving || ptr.active) && inView) {
        raf = requestAnimationFrame(step);
      } else {
        running = false;
      }
    };

    const kick = () => {
      if (reduce || running || !inView) return;
      running = true;
      raf = requestAnimationFrame(step);
    };

    const toLocal = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onMove = (e: PointerEvent) => {
      const p = toLocal(e);
      if (!ptr.active) {
        ptr.px = p.x;
        ptr.py = p.y;
      }
      ptr.x = p.x;
      ptr.y = p.y;
      ptr.active = true;
      kick();
    };
    const onLeave = () => {
      ptr.active = false;
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") onLeave();
    };

    // One sweep across the word, for screens without a mouse.
    const sweep = () => {
      if (reduce || swept) return;
      swept = true;
      const start = performance.now();
      const dur = 1800;
      const tick = (now: number) => {
        if (cancelled) return;
        const t = Math.min(1, (now - start) / dur);
        const x = -RADIUS + t * (w + RADIUS * 2);
        const y = h * (0.5 + 0.22 * Math.sin(t * Math.PI * 2));
        if (!ptr.active) {
          ptr.px = x;
          ptr.py = y;
        }
        ptr.x = x;
        ptr.y = y;
        ptr.active = true;
        kick();
        if (t < 1) requestAnimationFrame(tick);
        else ptr.active = false;
      };
      requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView && touch) setTimeout(sweep, 250);
        if (inView) kick();
      },
      { threshold: 0.35 },
    );

    let lastW = 0;
    const ro = new ResizeObserver(() => {
      const nw = Math.round(wrap.getBoundingClientRect().width);
      if (nw !== lastW) {
        lastW = nw;
        build();
      }
    });

    // Build once Inter has loaded, so the letters have the site's shape.
    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (cancelled) return;
      lastW = Math.round(wrap.getBoundingClientRect().width);
      build();
      ro.observe(wrap);
      io.observe(wrap);
    });

    if (!reduce) {
      canvas.addEventListener("pointermove", onMove);
      canvas.addEventListener("pointerdown", onMove);
      canvas.addEventListener("pointerleave", onLeave);
      canvas.addEventListener("pointerup", onUp);
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerup", onUp);
    };
  }, [text]);

  return (
    <div ref={wrapRef} dir="ltr" className={className}>
      <canvas ref={canvasRef} role="img" aria-label={text} className="block w-full" style={{ touchAction: "pan-y" }} />
    </div>
  );
}
