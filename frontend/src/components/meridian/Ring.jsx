import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AnimatedNumber, EASE } from './index';

/**
 * Progress / stat ring. `value` out of `max`; `display` overrides the centre
 * text (e.g. "4.8"). Tone follows the fixed accent meaning (DESIGN.md §2).
 */
export default function Ring({
  value = 0,
  max = 100,
  size = 64,
  stroke = 5,
  tone = 'teal',
  display,
  suffix = '',
  label,
  sublabel,
  className = '',
}) {
  const reduce = useReducedMotion();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, max ? value / max : 0));
  const color = `rgb(var(--m-${tone}))`;

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label={`${label || 'Progress'}: ${display ?? value}${suffix}${max === 100 && !display ? '' : ` of ${max}`}`}
        >
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--m-line))" strokeWidth={stroke} />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            initial={reduce ? false : { strokeDashoffset: c }}
            whileInView={{ strokeDashoffset: c * (1 - pct) }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: EASE }}
            style={reduce ? { strokeDashoffset: c * (1 - pct) } : undefined}
          />
        </svg>
        <span aria-hidden className="absolute inset-0 flex items-center justify-center">
          {display != null ? (
            <span className="font-data text-[13px] font-medium text-m-ink">{display}</span>
          ) : (
            <span className="font-data text-[13px] font-medium text-m-ink">
              <AnimatedNumber value={value} />
              {suffix}
            </span>
          )}
        </span>
      </div>
      {(label || sublabel) && (
        <div className="min-w-0">
          {label && <p className="text-xs font-semibold text-m-ink">{label}</p>}
          {sublabel && <p className="text-[11px] leading-snug text-m-muted">{sublabel}</p>}
        </div>
      )}
    </div>
  );
}
