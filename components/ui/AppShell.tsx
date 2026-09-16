import React from 'react';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md w-full h-full flex flex-col relative bg-background border-x border-border/30 shadow-2xl shadow-black/80 transition-colors">
      {children}
    </div>
  );
}
