import React, { forwardRef, useEffect, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { animate, motion, useInView, useReducedMotion, useSpring } from 'framer-motion';
import { FlaskConical } from 'lucide-react';

export const EASE = [0.22, 1, 0.36, 1];

/* ---------------------------------------------------------------- Logo */
export function LogoMark({ className = 'h-7 w-7' }) {
  // Original glyph: a globe ring cut by one meridian with a single waypoint.
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" fill="none">
      <circle cx="16" cy="16" r="12.5" stroke="rgb(var(--m-line-strong))" strokeWidth="1.5" />
      <ellipse cx="16" cy="16" rx="5.2" ry="12.5" stroke="rgb(var(--m-teal))" strokeWidth="1.5" />
      <path d="M3.8 12.5h24.4" stroke="rgb(var(--m-line-strong))" strokeWidth="1.2" />
      <circle cx="21.2" cy="12.5" r="2.2" fill="rgb(var(--m-gold))" />
    </svg>
  );
}

export function Wordmark({ to = '/', className = '' }) {
  return (
    <Link to={to} className={`m-focus inline-flex items-center gap-2.5 rounded-md ${className}`}>
      <LogoMark />
      <span className="font-display text-[19px] font-medium tracking-tight text-m-ink">
        Scholar<span className="text-m-teal">Sphere</span>
      </span>
    </Link>
  );
}

/* -------------------------------------------------------------- Button */
const VARIANTS = {
  primary:
    'bg-m-teal text-m-on-accent hover:brightness-110 shadow-glow-teal font-semibold',
  secondary: 'bg-m-raised text-m-ink border border-m-line hover:border-m-line-strong font-semibold',
  ghost: 'text-m-body hover:text-m-ink hover:bg-m-raised font-medium',
  danger: 'bg-m-coral/10 text-m-coral border border-m-coral/40 hover:bg-m-coral/15 font-semibold',
  outline: 'border border-m-teal/50 text-m-teal hover:bg-m-teal/10 font-semibold',
};
const SIZES = {
  sm: 'h-9 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-5 text-sm gap-2',
};

export const Button = forwardRef(function Button(
  { as, to, variant = 'primary', size = 'md', className = '', children, ...rest },
  ref
) {
  const cls = `m-focus inline-flex items-center justify-center rounded-lg transition-[filter,background-color,border-color,color] duration-150 disabled:opacity-60 disabled:pointer-events-none ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
  const tap = { scale: 0.97 };
  if (to) {
    return (
      <motion.div whileTap={tap} transition={{ duration: 0.12 }} className="inline-flex">
        <Link ref={ref} to={to} className={`${cls} w-full`} {...rest}>
          {children}
        </Link>
      </motion.div>
    );
  }
  return (
    <motion.button ref={ref} whileTap={tap} transition={{ duration: 0.12 }} className={cls} {...rest}>
      {children}
    </motion.button>
  );
});

/* ------------------------------------------------------------ Demo tag */
export function DemoTag({ label = 'Demo', className = '' }) {
  return (
    <span
      title="Seeded demonstration data"
      className={`inline-flex items-center gap-1 rounded border border-dashed border-m-demo/60 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-m-demo ${className}`}
    >
      <FlaskConical className="h-2.5 w-2.5" aria-hidden />
      {label}
    </span>
  );
}

/* ------------------------------------------------------ Animated number */
// Text is written imperatively into an element React never renders children
// into, so the count-up never fights React reconciliation.
export function AnimatedNumber({ value, duration = 0.9, className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-20px' });
  const reduce = useReducedMotion();

  useLayoutEffect(() => {
    if (!ref.current) return;
    ref.current.textContent = value == null ? '–' : reduce ? Number(value).toLocaleString() : '0';
  }, [value, reduce]);

  useEffect(() => {
    const el = ref.current;
    if (!el || value == null || reduce || !inView) return undefined;
    const controls = animate(0, Number(value), {
      duration,
      ease: EASE,
      onUpdate: (v) => {
        el.textContent = Math.round(v).toLocaleString();
      },
    });
    return () => controls.stop();
  }, [value, inView, reduce, duration]);

  return <span ref={ref} className={`font-data tabular-nums ${className}`} />;
}

/* ------------------------------------------------------------ Sparkline */
export function Sparkline({ values = [], className = 'h-6 w-20', tone = 'gold', label }) {
  const reduce = useReducedMotion();
  if (!values.length) return null;
  const max = Math.max(1, ...values);
  const W = 80;
  const H = 24;
  const step = W / Math.max(1, values.length - 1);
  const pts = values.map((v, i) => [i * step, H - 2 - (v / max) * (H - 4)]);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `${d} L${W},${H} L0,${H} Z`;
  const color = `rgb(var(--m-${tone}))`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} preserveAspectRatio="none">
      <path d={area} fill={color} opacity="0.12" />
      <motion.path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="1.4"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        initial={reduce ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: EASE }}
      />
    </svg>
  );
}

/* -------------------------------------------------------- Success check */
export function SuccessCheck({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <motion.circle
        cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.6"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.24, ease: EASE }}
      />
      <motion.path
        d="M7.5 12.5l3 3 6-6.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.2, delay: 0.16, ease: EASE }}
      />
    </svg>
  );
}

/* --------------------------------------------------------------- Reveal */
export function Reveal({ children, delay = 0, className = '', as = 'div' }) {
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.24, delay, ease: EASE }}
    >
      {children}
    </Comp>
  );
}

/* ------------------------------------------------------------- Magnetic */
// Subtle magnetic pull for primary CTAs (fine pointers only, ≤ 6px).
export function Magnetic({ children, strength = 0.18, max = 6, className = '' }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const x = useSpring(0, { stiffness: 300, damping: 20 });
  const y = useSpring(0, { stiffness: 300, damping: 20 });
  const fine = typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches;
  if (reduce || !fine) return <span className={`inline-flex ${className}`}>{children}</span>;
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * strength;
    const dy = (e.clientY - (r.top + r.height / 2)) * strength;
    x.set(Math.max(-max, Math.min(max, dx)));
    y.set(Math.max(-max, Math.min(max, dy)));
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };
  return (
    <motion.span ref={ref} style={{ x, y }} onPointerMove={onMove} onPointerLeave={reset} className={`inline-flex ${className}`}>
      {children}
    </motion.span>
  );
}

/* ------------------------------------------------------------ Countdown */
// Real deadline countdown. Coral when ≤ 30 days (matches backend closing_soon).
export function daysUntil(date) {
  if (!date) return null;
  return Math.ceil((new Date(date).getTime() - Date.now()) / 86400000);
}

export function Countdown({ deadline, days, status, compact = false, className = '' }) {
  const d = days ?? daysUntil(deadline);
  if (d == null) return null;
  if (status === 'upcoming') {
    return (
      <span className={`inline-flex items-center gap-1 rounded-full border border-m-line-strong px-2 py-0.5 text-[11px] font-semibold text-m-body ${className}`}>
        Opens soon
      </span>
    );
  }
  if (d < 0) {
    return (
      <span className={`inline-flex items-center rounded-full border border-m-line px-2 py-0.5 text-[11px] font-semibold text-m-muted ${className}`}>
        Closed
      </span>
    );
  }
  const soon = d <= 30;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
        soon ? 'border-m-coral/45 text-m-coral' : 'border-m-gold/45 text-m-gold'
      } ${className}`}
      title={deadline ? `Deadline ${new Date(deadline).toLocaleDateString()}` : undefined}
    >
      <span className="font-data">{d}</span>
      {compact ? 'd' : d === 1 ? ' day left' : ' days left'}
    </span>
  );
}

/* --------------------------------------------------------------- Avatar */
export function Avatar({ src, name = '', size = 36, className = '', ring = false }) {
  const initials = name.replace(/^Dr\.?\s+/, '').split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase();
  const style = { width: size, height: size };
  const cls = `shrink-0 rounded-full border border-m-line bg-m-raised object-cover ${ring ? 'ring-2 ring-m-teal/60 ring-offset-2 ring-offset-m-panel' : ''} ${className}`;
  if (src) return <img src={src} alt="" style={style} className={cls} loading="lazy" />;
  return (
    <span aria-hidden style={style} className={`${cls} flex items-center justify-center font-data text-[11px] text-m-body`}>
      {initials || '?'}
    </span>
  );
}

/* ----------------------------------------------------------------- Chip */
export function Chip({ active = false, children, className = '', ...rest }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`m-focus inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-150 ${
        active ? 'border-m-teal/60 bg-m-teal/10 text-m-ink' : 'border-m-line bg-m-panel text-m-body hover:border-m-line-strong hover:text-m-ink'
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------- Stagger */
export const staggerParent = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};
export const staggerChild = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.22, ease: EASE } },
};
