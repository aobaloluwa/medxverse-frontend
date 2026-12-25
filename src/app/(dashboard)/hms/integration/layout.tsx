'use client';

import { useState, useEffect, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Network, Activity, Key, Webhook, Link2, MoreVertical, RefreshCw } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import { apiClient } from '@/lib/api-client';

const MAIN_COLOR = '#7fc453';
const SECONDARY_COLOR = '#0a1a30';

const tabs = [
  { name: 'Connections', href: '/hms/integration/connections', icon: Network },
  { name: 'Message Monitor', href: '/hms/integration/message-monitor', icon: Activity },
  { name: 'Data Mappings', href: '/hms/integration/mappings', icon: Link2 },
  { name: 'API Keys', href: '/hms/integration/api-keys', icon: Key },
  { name: 'Webhooks', href: '/hms/integration/webhooks', icon: Webhook },
];

export default function IntegrationLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [connections, setConnections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchConnections = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get<any, any>('/integration/connections').catch(() => ({ data: [] }));
      setConnections(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Failed to load integration connections:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConnections();
  }, []);

  const stats = useMemo(() => {
    const totalConns = connections.length;
    const upConns = connections.filter((c) => c.status === 'UP').length;
    const downConns = connections.filter((c) => c.status === 'DOWN').length;
    const totalMessages = connections.reduce((acc, curr) => acc + Number(curr.messages || 0), 0);
    const totalErrors = connections.reduce((acc, curr) => acc + Number(curr.errors || 0), 0);

    return {
      totalConns,
      upConns,
      downConns,
      totalMessages,
      totalErrors,
    };
  }, [connections]);

  const sparklineData = useMemo(() => {
    return [
      { name: 'Mon', val: stats.totalMessages * 0.8 },
      { name: 'Tue', val: stats.totalMessages * 0.9 },
      { name: 'Wed', val: stats.totalMessages },
      { name: 'Thu', val: stats.totalMessages * 1.05 },
      { name: 'Fri', val: stats.totalMessages * 1.1 },
    ];
  }, [stats.totalMessages]);

  return (
    <div className="space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      {/* Top Header Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 px-1">
        <span>Home</span>
        <span className="text-slate-300">❯</span>
        <span className="text-slate-800 font-extrabold">Integration Hub & Interoperability</span>
      </div>

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-1">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black tracking-tight text-[#0a1a30]">
              Integration & Interoperability Hub
            </h1>
            <span
              className="text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider text-white shadow-sm"
              style={{ backgroundColor: MAIN_COLOR }}
            >
              HL7 / FHIR Suite
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Connect MHMS to diagnostic lab devices, PACS imaging, insurance payers, government registries, and partner APIs.
          </p>
        </div>

        <button
          onClick={fetchConnections}
          className="p-3 bg-white rounded-full border border-slate-200/80 text-slate-600 hover:text-[#0a1a30] hover:shadow-sm transition active:scale-95 shrink-0 self-start sm:self-auto"
          title="Refresh Integration State"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Top 4 KPI Metric Cards (Overview Style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { label: 'Active Connections', value: stats.totalConns, icon: Network, color: MAIN_COLOR, bg: 'bg-emerald-50 text-[#7fc453]' },
          { label: 'Messages Processed', value: stats.totalMessages.toLocaleString(), icon: Activity, color: '#3b82f6', bg: 'bg-blue-50 text-blue-500' },
          { label: 'Integration Errors', value: stats.totalErrors, icon: Webhook, color: '#f87171', bg: 'bg-rose-50 text-rose-500' },
          { label: 'Offline / Down Services', value: stats.downConns, icon: Key, color: '#f59e0b', bg: 'bg-amber-50 text-amber-500' },
        ].map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div key={idx} className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div className={`w-12 h-12 rounded-[20px] flex items-center justify-center shadow-sm ${kpi.bg}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
              </div>
              <div className="mt-5">
                <p className="text-xs font-bold text-slate-400 tracking-tight">{kpi.label}</p>
                <p className="text-3xl font-black text-[#0a1a30] mt-1">{loading ? '...' : kpi.value}</p>
              </div>
              <div className="h-14 mt-4 -mx-6 -mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sparklineData}>
                    <defs>
                      <linearGradient id={`colorInteg-${idx}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={kpi.color} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={kpi.color} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="val" stroke={kpi.color} strokeWidth={2.5} fillOpacity={1} fill={`url(#colorInteg-${idx})`} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabs Bar (Overview Style Pills) */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-2 flex flex-wrap gap-1.5">
        {tabs.map((tab) => {
          const isActive = pathname.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.name}
              href={tab.href}
              className={`flex items-center gap-2 px-5 py-3 rounded-full font-extrabold text-xs transition-all ${
                isActive
                  ? 'bg-[#7fc453] text-white shadow-md shadow-[#7fc453]/25'
                  : 'text-slate-500 hover:text-[#0a1a30] hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.name}</span>
            </Link>
          );
        })}
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6">
        {children}
      </div>
    </div>
  );
}
