import React from 'react';
import Navbar from './Navbar';
import LeftProfileCard from './LeftProfileCard';
import RightSuggestedCard from './RightSuggestedCard';

export default function Layout({ children, showColumns = true, fullWidth = false }) {
  return (
    <div className="min-h-screen bg-campus-canvas flex flex-col">
      <Navbar />

      <main className="flex-1 pt-18 sm:pt-20 pb-12" style={{ paddingTop: '4.5rem' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 animate-page-enter motion-reduce:animate-none">
          {fullWidth ? (
            <div className="w-full">{children}</div>
          ) : showColumns ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <aside className="hidden lg:block lg:col-span-3 sticky top-16">
                <LeftProfileCard />
              </aside>

              <section className="lg:col-span-6 min-w-0 space-y-4">
                {children}
              </section>

              <aside className="hidden lg:block lg:col-span-3 sticky top-16">
                <RightSuggestedCard />
              </aside>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto space-y-4">{children}</div>
          )}
        </div>
      </main>
    </div>
  );
}
