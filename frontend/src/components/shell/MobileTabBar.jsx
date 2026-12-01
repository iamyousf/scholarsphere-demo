import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MoreHorizontal } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Modal from '../meridian/Modal';
import { getNavItems, getSecondaryItems, isActive } from './navItems';

const PRIMARY = ['home', 'scholarships', 'mentors', 'messages'];

/** Bottom tab bar (< md) with a "More" slide-over for every other destination. */
export default function MobileTabBar() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [more, setMore] = useState(false);
  const items = getNavItems(user);
  const primary = items.filter((i) => PRIMARY.includes(i.key));
  const rest = items.filter((i) => !PRIMARY.includes(i.key));
  const moreActive = rest.some((i) => isActive(i, pathname));

  useEffect(() => setMore(false), [pathname]);

  const tab = (active) =>
    `m-focus flex flex-1 flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[10px] font-semibold ${
      active ? 'text-m-teal' : 'text-m-muted'
    }`;

  return (
    <>
      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-m-line bg-m-bg/95 px-2 pb-[max(env(safe-area-inset-bottom),6px)] pt-1.5 md:hidden"
      >
        <ul className="flex">
          {primary.map((item) => {
            const active = isActive(item, pathname);
            const Icon = item.icon;
            return (
              <li key={item.key} className="flex flex-1">
                <Link to={item.to} aria-current={active ? 'page' : undefined} className={tab(active)}>
                  <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                  {item.label}
                </Link>
              </li>
            );
          })}
          <li className="flex flex-1">
            <button type="button" onClick={() => setMore(true)} className={tab(moreActive)} aria-haspopup="dialog">
              <MoreHorizontal className="h-5 w-5" strokeWidth={1.75} aria-hidden />
              More
            </button>
          </li>
        </ul>
      </nav>

      <Modal open={more} onClose={() => setMore(false)} variant="right" title="More">
        <ul className="grid grid-cols-2 gap-2">
          {rest.map((item) => {
            const Icon = item.icon;
            const active = isActive(item, pathname);
            return (
              <li key={item.key}>
                <Link
                  to={item.to}
                  className={`m-focus flex flex-col gap-2 rounded-xl border p-3 text-sm font-semibold ${
                    active ? 'border-m-teal/50 bg-m-teal/10 text-m-ink' : 'border-m-line bg-m-raised/50 text-m-body'
                  }`}
                >
                  <Icon className="h-5 w-5 text-m-teal" strokeWidth={1.75} aria-hidden />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
        {user && (
          <ul className="mt-5 divide-y divide-m-line rounded-xl border border-m-line">
            {getSecondaryItems(user).map((it) => (
              <li key={it.to + it.label}>
                <Link to={it.to} className="m-focus block px-4 py-3 text-sm text-m-body hover:text-m-ink">
                  {it.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </>
  );
}
