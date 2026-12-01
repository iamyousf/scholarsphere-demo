import React, { Suspense, lazy } from 'react';

// The map (d3-geo + world topology) ships as its own chunk.
const AtlasMap = lazy(() => import('./AtlasMap'));

/** Lazy atlas with a lightweight static fallback grid while the chunk loads. */
export default function Atlas(props) {
  return (
    <Suspense fallback={<AtlasFallback />}>
      <AtlasMap {...props} />
    </Suspense>
  );
}

function AtlasFallback() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0"
      style={{
        backgroundImage:
          'linear-gradient(rgb(var(--m-line) / 0.35) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--m-line) / 0.35) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }}
    />
  );
}
