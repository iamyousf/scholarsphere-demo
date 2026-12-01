import React, { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Atlas from '../atlas/Atlas';
import { useAtlasData } from '../atlas/atlasData';
import { useMediaQuery } from '../../hooks/useMedia';
import { useTheme } from '../../context/ThemeContext';
import Modal from '../meridian/Modal';
import { EASE } from '../meridian';
import { LoadingState } from '../ui/Primitives';
import TopBar from './TopBar';
import IconRail from './IconRail';
import MobileTabBar from './MobileTabBar';
import CompactStats from './CompactStats';
import CommandPalette from './CommandPalette';
import DefaultContext from './DefaultContext';
import { ContextPanel, ContextSlot, ShellProvider, useShell } from './ShellContext';

/**
 * Meridian app shell (DESIGN.md §5.4): top bar, icon rail, workspace,
 * per-page context panel, bottom stats strip, mobile tab bar, and the calm
 * atlas behind everything. Replaces the old Navbar + 3-column Layout.
 */
export default function AppShell() {
  return (
    <ShellProvider>
      <ShellFrame />
    </ShellProvider>
  );
}

function ShellFrame() {
  const location = useLocation();
  const { data } = useAtlasData();
  const { theme } = useTheme();
  const { customCount, hiddenCount, contextOpen, setContextOpen } = useShell();
  const xl = useMediaQuery('(min-width: 1280px)');
  const showAside = hiddenCount === 0;

  useEffect(() => {
    window.scrollTo(0, 0);
    setContextOpen(false);
  }, [location.pathname, setContextOpen]);

  return (
    <div className="meridian relative min-h-screen font-sans antialiased">
      <a
        href="#main"
        className="m-focus fixed left-3 top-3 z-[90] -translate-y-20 rounded-md bg-m-teal px-3 py-2 text-xs font-semibold text-m-on-accent focus:translate-y-0"
      >
        Skip to content
      </a>

      {/* Calm atlas backdrop */}
      <div aria-hidden className={`pointer-events-none fixed inset-0 top-[52px] z-0 ${theme === 'dark' ? 'opacity-60' : 'opacity-50'}`}>
        <Atlas data={data} mode="calm" interactive={false} />
      </div>

      <TopBar />
      <IconRail />

      <div className="relative z-10 pb-24 pt-[52px] md:pl-16 lg:pb-16">
        <div className="mx-auto flex w-full max-w-[1480px] gap-6 px-3 py-5 sm:px-5 lg:px-8 lg:py-7">
          <main id="main" tabIndex={-1} className="relative min-w-0 flex-1 outline-none">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.22, ease: EASE } }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                className="mx-auto w-full max-w-[1100px]"
              >
                <Suspense fallback={<LoadingState message="Loading page…" />}>
                  <Outlet />
                </Suspense>
              </motion.div>
            </AnimatePresence>
          </main>

          {showAside && xl && (
            <aside aria-label="Context" className="w-80 shrink-0">
              <div className="sticky top-[76px] max-h-[calc(100vh-76px-72px)] overflow-y-auto pb-2 [scrollbar-width:thin]">
                <ContextSlot />
              </div>
            </aside>
          )}
        </div>
      </div>

      {/* The default context renders whenever a page doesn't supply its own. */}
      {customCount === 0 && (
        <ContextPanel isDefault>
          <DefaultContext />
        </ContextPanel>
      )}

      {!xl && (
        <Modal open={contextOpen} onClose={() => setContextOpen(false)} variant="right" title="Context">
          <ContextSlot />
        </Modal>
      )}

      <CompactStats />
      <MobileTabBar />
      <CommandPalette />
    </div>
  );
}
