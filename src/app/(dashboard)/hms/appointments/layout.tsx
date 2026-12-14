'use client';

import React from 'react';

export default function AppointmentsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col font-sans antialiased">
      <div className="flex-1 overflow-auto bg-slate-50 p-6">
        {children}
      </div>
    </div>
  );
}
