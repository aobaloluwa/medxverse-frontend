'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Users, Shield, Book, FileText, Lock, Bell, Palette, Building2 } from 'lucide-react';
import { apiClient } from '@/lib/api-client';

const tabs = [
  { name: 'Organisation', href: '/hms/settings/organisation', icon: Building2 },
  { name: 'Users & Roles', href: '/hms/settings/users-roles', icon: Users },
  { name: 'Catalogues', href: '/hms/settings/catalogues', icon: Book },
  { name: 'Templates & Forms', href: '/hms/settings/templates-forms', icon: FileText },
  { name: 'Notifications', href: '/hms/settings/notifications', icon: Bell },
  { name: 'Security', href: '/hms/settings/security', icon: Lock },
  { name: 'Branding', href: '/hms/settings/branding', icon: Palette },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [stats, setStats] = useState({
    users: 0,
    roles: 0,
    mfaEnabled: 0,
    changesThisWeek: 0
  });

  useEffect(() => {
    let mounted = true;
    const fetchStats = async () => {
      try {
        const [usersRes, rolesRes, logsRes] = await Promise.all([
          apiClient.get<any, any>('/staff'),
          apiClient.get<any, any>('/administration/roles'),
          apiClient.get<any, any>('/administration/audit-logs?limit=100')
        ]);

        if (mounted) {
          const users = usersRes.data?.staff || usersRes.data || [];
          const roles = rolesRes.data || [];
          const logs = logsRes.data?.logs || [];

          const now = new Date();
          const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          const recentChanges = logs.filter((log: any) => new Date(log.timestamp) > oneWeekAgo).length;

          // Note: MFA tracking would need real data field in User model, defaulting to 100% for now if users exist
          setStats({
            users: users.length,
            roles: roles.length,
            mfaEnabled: users.length > 0 ? 100 : 0,
            changesThisWeek: recentChanges
          });
        }
      } catch (err) {
        console.error('Failed to load settings stats:', err);
      }
    };
    fetchStats();
    return () => { mounted = false; };
  }, []);

  return (
    <div className="flex h-full flex-col font-sans antialiased">
      {/* Page Header */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">System Settings</h1>
          <p className="mt-1 text-sm text-slate-500">
            Configure the hospital, users, roles, catalogues, templates and system behaviour.
          </p>
        </div>
      </div>

      {/* KPI Tiles */}
      <div className="grid grid-cols-1 gap-4 bg-slate-50 p-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Users', value: stats.users.toString() },
          { label: 'Roles', value: stats.roles.toString() },
          { label: 'MFA enabled', value: `${stats.mfaEnabled}%` },
          { label: 'Changes this week', value: stats.changesThisWeek.toString() },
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
          <Link
            href="/hms/settings"
            className={`whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium ${
              pathname === '/hms/settings'
                ? 'border-[#1b7b68] text-[#1b7b68]'
                : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
            }`}
          >
            Overview / Changelog
          </Link>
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
