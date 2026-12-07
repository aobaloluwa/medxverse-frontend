'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Calendar, Plus, Settings2, List, Users } from 'lucide-react';

const tabs = [
  { name: 'Calendar', href: '/hms/appointments/calendar-day-week-month', icon: Calendar },
  { name: 'Book', href: '/hms/appointments/book-appointment', icon: Plus },
  { name: 'Templates', href: '/hms/appointments/clinic-templates', icon: Settings2 },
  { name: 'Waitlist', href: '/hms/appointments/waitlist', icon: List },
  { name: 'No-Shows', href: '/hms/appointments/no-show-report', icon: Users },
];

export default function AppointmentsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col font-sans antialiased">
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Appointments</h1>
          <p className="mt-1 text-sm text-slate-500">
            Book, remind and manage every appointment across clinics, theatres, scans and teleconsults.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 bg-slate-50 p-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Booked today', value: '214' },
          { label: 'Arrived', value: '161' },
          { label: 'No-shows', value: '12' },
          { label: 'Utilisation', value: '91%' },
        ].map((kpi, idx) => (
          <div key={idx} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{kpi.label}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{kpi.value}</p>
          </div>
        ))}
      </div>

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
                    ? 'border-[#0891B2] text-[#0891B2]'
                    : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
                }`}
              >
                <Icon
                  className={`-ml-0.5 mr-2 h-4 w-4 ${
                    isActive ? 'text-[#0891B2]' : 'text-slate-400 group-hover:text-slate-500'
                  }`}
                  aria-hidden="true"
                />
                {tab.name}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex-1 overflow-auto bg-slate-50 p-6">
        {children}
      </div>
    </div>
  );
}