'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Network, Activity, Key, Webhook, Link2 } from 'lucide-react';

const tabs = [
  { name: 'Connections', href: '/hms/integration/connections', icon: Network },
  { name: 'Monitor', href: '/hms/integration/message-monitor', icon: Activity },
  { name: 'Mappings', href: '/hms/integration/mappings', icon: Link2 },
  { name: 'Keys', href: '/hms/integration/api-keys', icon: Key },
  { name: 'Webhooks', href: '/hms/integration/webhooks', icon: Webhook },
];

export default function IntegrationLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col font-sans antialiased">
      {/* Page Header */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Integration Hub</h1>
          <p className="mt-1 text-sm text-slate-500">
            Connect MHMS to devices, labs, payers, government systems and partner apps.
          </p>
        </div>
      </div>

      {/* KPI Tiles */}
      <div className="grid grid-cols-1 gap-4 bg-slate-50 p-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Connections', value: '23' },
          { label: 'Messages today', value: '92k' },
          { label: 'Errors', value: '14' },
          { label: 'Down', value: '0' },
        ].map((kpi, idx) => (
          <div key={idx} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{kpi.label}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200 bg-white px-6">
        <nav className="-mb-px flex space-x-8 overflow-x-auto" aria-label="Tabs">
          {tabs.map((tab) => {
            const isActive = pathname.startsWith(tab.href);
            const Icon = tab.icon;
            return (
              <Link
                key={tab.name}
                href={tab.href}
                className={`group inline-flex items-center whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium ${
                  isActive
                    ? 'border-[#1b7b68] text-[#1b7b68]'
                    : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
                }`}
              >
                <Icon
                  className={`-ml-0.5 mr-2 h-4 w-4 ${
                    isActive ? 'text-[#1b7b68]' : 'text-slate-400 group-hover:text-slate-500'
                  }`}
                  aria-hidden="true"
                />
                {tab.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-auto bg-slate-50 p-6">
        {children}
      </div>
    </div>
  );
}