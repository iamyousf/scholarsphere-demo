import React, { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * The right-hand context panel is a single persistent DOM node. Pages portal
 * content into it with <ContextPanel>; the shell mounts that node either in
 * the desktop aside or in the mobile slide-over sheet.
 */
const ShellContext = createContext(null);

export function ShellProvider({ children }) {
  const node = useMemo(() => {
    const el = document.createElement('div');
    el.className = 'space-y-4';
    return el;
  }, []);
  const [customCount, setCustomCount] = useState(0);
  const [contextOpen, setContextOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [hiddenCount, setHiddenCount] = useState(0);

  const value = useMemo(
    () => ({ node, customCount, setCustomCount, contextOpen, setContextOpen, paletteOpen, setPaletteOpen, hiddenCount, setHiddenCount }),
    [node, customCount, contextOpen, paletteOpen, hiddenCount]
  );
  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;
}

export const useShell = () => useContext(ShellContext) || {};

/** Mounts the shared context-panel node inside whichever container renders it. */
export function ContextSlot({ className = '' }) {
  const { node } = useShell();
  const ref = useRef(null);
  useLayoutEffect(() => {
    const host = ref.current;
    if (!host || !node) return undefined;
    host.appendChild(node);
    return () => {
      if (node.parentNode === host) host.removeChild(node);
    };
  }, [node]);
  return <div ref={ref} className={className} />;
}

/** Page-provided content for the right context panel. */
export function ContextPanel({ children, isDefault = false }) {
  const shell = useShell();
  const setCustomCount = shell.setCustomCount;
  useEffect(() => {
    if (isDefault || !setCustomCount) return undefined;
    setCustomCount((c) => c + 1);
    return () => setCustomCount((c) => c - 1);
  }, [isDefault, setCustomCount]);
  if (!shell.node) return null;
  return createPortal(children, shell.node);
}

/** Render inside a page to give it the full workspace width (no context panel). */
export function NoContextPanel() {
  const { setHiddenCount } = useShell();
  useEffect(() => {
    if (!setHiddenCount) return undefined;
    setHiddenCount((c) => c + 1);
    return () => setHiddenCount((c) => c - 1);
  }, [setHiddenCount]);
  return null;
}
