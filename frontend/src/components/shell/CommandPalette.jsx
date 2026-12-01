import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Command } from 'cmdk';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, GraduationCap, LogOut, Moon, Search, Sun, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useAtlasData } from '../atlas/atlasData';
import { useShell } from './ShellContext';
import { getNavItems, getSecondaryItems } from './navItems';

const itemCls =
  'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-m-body data-[selected=true]:bg-m-raised data-[selected=true]:text-m-ink';
const groupCls =
  '[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:text-[10.5px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.14em] [&_[cmdk-group-heading]]:text-m-muted';

/** Global command palette (Ctrl/Cmd+K, or "/"). */
export default function CommandPalette() {
  const { paletteOpen: open, setPaletteOpen: setOpen } = useShell();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const { data } = useAtlasData();

  useEffect(() => {
    const onKey = (e) => {
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) || e.target.isContentEditable;
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === '/' && !typing) {
        e.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [setOpen]);

  const go = (to) => {
    setOpen(false);
    navigate(to);
  };

  const pages = [...getNavItems(user), ...getSecondaryItems(user).map((s) => ({ ...s, key: s.to }))];

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[75] flex items-start justify-center px-3 pt-[12vh]">
          <motion.div
            className="absolute inset-0 bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="relative w-full max-w-xl"
          >
            <Command
              label="Command palette"
              loop
              onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
              className="meridian overflow-hidden rounded-xl border border-m-line bg-m-panel shadow-modal"
            >
              <div className="flex items-center gap-2 border-b border-m-line px-4">
                <Search className="h-4 w-4 text-m-muted" aria-hidden />
                <Command.Input
                  autoFocus
                  placeholder="Search scholarships, mentors, pages…"
                  className="h-12 flex-1 bg-transparent text-sm text-m-ink placeholder:text-m-muted focus:outline-none"
                />
                <kbd className="rounded border border-m-line px-1.5 font-data text-[10px] text-m-muted">Esc</kbd>
              </div>
              <Command.List className="max-h-[56vh] overflow-y-auto p-2">
                <Command.Empty className="px-3 py-8 text-center text-sm text-m-muted">No matches. Try a country or scholarship name.</Command.Empty>

                <Command.Group heading="Go to" className={groupCls}>
                  {pages.map((p) => (
                    <Command.Item key={`page-${p.key}`} value={`page ${p.label}`} onSelect={() => go(p.to)} className={itemCls}>
                      {p.icon ? <p.icon className="h-4 w-4 text-m-muted" aria-hidden /> : <ArrowRight className="h-4 w-4 text-m-muted" aria-hidden />}
                      {p.label}
                    </Command.Item>
                  ))}
                </Command.Group>

                {data?.scholarships?.length > 0 && (
                  <Command.Group heading="Scholarships" className={groupCls}>
                    {data.scholarships.map((s) => (
                      <Command.Item
                        key={`s-${s.id}`}
                        value={`scholarship ${s.title} ${s.provider} ${s.country}`}
                        onSelect={() => go(`/scholarships/${s.id}`)}
                        className={itemCls}
                      >
                        <GraduationCap className="h-4 w-4 shrink-0 text-m-gold" aria-hidden />
                        <span className="min-w-0 flex-1 truncate">{s.title}</span>
                        <span className="shrink-0 text-[11px] text-m-muted">{s.country}</span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                {data?.mentors?.length > 0 && (
                  <Command.Group heading="Mentors" className={groupCls}>
                    {data.mentors.map((m) => (
                      <Command.Item
                        key={`m-${m.id}`}
                        value={`mentor ${m.name} ${m.scholarship_they_hold} ${m.current_university} ${m.country}`}
                        onSelect={() => go(`/mentors/${m.id}`)}
                        className={itemCls}
                      >
                        <UserCheck className="h-4 w-4 shrink-0 text-m-teal" aria-hidden />
                        <span className="min-w-0 flex-1 truncate">{m.name}</span>
                        <span className="shrink-0 truncate text-[11px] text-m-muted">{m.scholarship_they_hold}</span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                <Command.Group heading="Actions" className={groupCls}>
                  <Command.Item value="action toggle theme light dark" onSelect={() => { toggleTheme(); setOpen(false); }} className={itemCls}>
                    {theme === 'dark' ? <Sun className="h-4 w-4 text-m-muted" aria-hidden /> : <Moon className="h-4 w-4 text-m-muted" aria-hidden />}
                    Switch to {theme === 'dark' ? 'light' : 'dark'} theme
                  </Command.Item>
                  {user && (
                    <Command.Item
                      value="action sign out log out"
                      onSelect={() => {
                        setOpen(false);
                        logout();
                        navigate('/login');
                      }}
                      className={itemCls}
                    >
                      <LogOut className="h-4 w-4 text-m-coral" aria-hidden />
                      Sign out
                    </Command.Item>
                  )}
                </Command.Group>
              </Command.List>
            </Command>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
