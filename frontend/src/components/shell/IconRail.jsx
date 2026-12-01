import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { getNavItems, isActive } from './navItems';

/** Slim left rail (md and up) with labelled tooltips on hover and focus. */
export default function IconRail() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const items = getNavItems(user);

  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-0 left-0 top-[52px] z-30 hidden w-16 flex-col items-center gap-1 border-r border-m-line bg-m-bg/95 py-3 md:flex"
    >
      {items.map((item) => {
        const active = isActive(item, pathname);
        const Icon = item.icon;
        return (
          <Link
            key={item.key}
            to={item.to}
            aria-label={item.label}
            aria-current={active ? 'page' : undefined}
            className={`m-focus group relative flex h-11 w-11 items-center justify-center rounded-lg transition-colors duration-150 ${
              active ? 'bg-m-teal/10 text-m-teal' : 'text-m-muted hover:bg-m-raised hover:text-m-ink'
            }`}
          >
            {active && (
              <motion.span
                layoutId="rail-active"
                className="absolute -left-[10px] top-2 h-7 w-0.5 rounded-full bg-m-teal"
                transition={{ type: 'spring', stiffness: 500, damping: 40 }}
              />
            )}
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
            <span
              role="tooltip"
              className="pointer-events-none absolute left-[calc(100%+10px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-md border border-m-line bg-m-panel px-2 py-1 text-xs font-medium text-m-ink opacity-0 shadow-modal transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
