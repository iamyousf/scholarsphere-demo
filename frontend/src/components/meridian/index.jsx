import React, { forwardRef, useEffect, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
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
