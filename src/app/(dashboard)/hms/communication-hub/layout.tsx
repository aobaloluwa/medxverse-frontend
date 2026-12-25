'use client';

import { useState, useEffect, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Mail, MessageSquare, Send, Users, Radio, MoreVertical, RefreshCw } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import { apiClient } from '@/lib/api-client';

const MAIN_COLOR = '#7fc453';
const SECONDARY_COLOR = '#0a1a30';

const tabs = [
  { name: 'Message Templates', href: '/hms/communication-hub/templates', icon: Mail },
  { name: 'Patient Campaigns', href: '/hms/communication-hub/campaigns', icon: Send },
  { name: 'Delivery Audit Log', href: '/hms/communication-hub/delivery-log', icon: MessageSquare },
  { name: 'Staff Messaging', href: '/hms/communication-hub/staff-messaging', icon: Users },
  { name: 'Emergency Paging', href: '/hms/communication-hub/paging', icon: Radio },
];

export default function CommunicationLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get<any, any>('/notifications/campaigns').catch(() => ({ data: [] }));
      setCampaigns(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Failed to load campaigns:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const stats = useMemo(() => {
    const totalCampaigns = campaigns.length;
    const runningCampaigns = campaigns.filter((c) => c.status === 'RUNNING' || c.status === 'ACTIVE').length;
    const totalSent = campaigns.reduce((acc, curr) => acc + Number(curr.stats?.sent || 0), 0);
    const totalDelivered = campaigns.reduce((acc, curr) => acc + Number(curr.stats?.delivered || curr.stats?.sent || 0), 0);

    return {
      totalCampaigns,
      runningCampaigns,
      totalSent,
      totalDelivered,
    };
  }, [campaigns]);

  const sparklineData = useMemo(() => {
    return [
      { name: 'Mon', val: stats.totalSent * 0.8 },
      { name: 'Tue', val: stats.totalSent * 0.9 },
      { name: 'Wed', val: stats.totalSent },
      { name: 'Thu', val: stats.totalSent * 1.05 },
      { name: 'Fri', val: stats.totalSent * 1.1 },
    ];
  }, [stats.totalSent]);

  return (
    <div className="space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      {/* Top Header Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 px-1">
        <span>Home</span>
        <span className="text-slate-300">❯</span>
        <span className="text-slate-800 font-extrabold">Notifications & Communication Command Hub</span>
      </div>

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-1">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black tracking-tight text-[#0a1a30]">
              Notifications & Communication Command Hub
            </h1>
            <span
              className="text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider text-white shadow-sm"
              style={{ backgroundColor: MAIN_COLOR }}
            >
              Comms Live Suite
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            All broadcast messages to patients and hospital staff: SMS, WhatsApp, email, push notifications, and emergency paging.
          </p>
        </div>

        <button
          onClick={fetchCampaigns}
          className="p-3 bg-white rounded-full border border-slate-200/80 text-slate-600 hover:text-[#0a1a30] hover:shadow-sm transition active:scale-95 shrink-0 self-start sm:self-auto"
          title="Refresh Communication State"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Top 4 KPI Metric Cards (Overview Style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { label: 'Patient Broadcast Campaigns', value: stats.totalCampaigns, icon: Send, color: MAIN_COLOR, bg: 'bg-emerald-50 text-[#7fc453]' },
          { label: 'Active Running Campaigns', value: stats.runningCampaigns, icon: Radio, color: '#3b82f6', bg: 'bg-blue-50 text-blue-500' },
          { label: 'Total Messages Sent', value: stats.totalSent.toLocaleString(), icon: MessageSquare, color: '#a855f7', bg: 'bg-purple-50 text-purple-500' },
          { label: 'Successful Deliveries', value: stats.totalDelivered.toLocaleString(), icon: Mail, color: '#f59e0b', bg: 'bg-amber-50 text-amber-500' },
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
                      <linearGradient id={`colorComms-${idx}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={kpi.color} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={kpi.color} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="val" stroke={kpi.color} strokeWidth={2.5} fillOpacity={1} fill={`url(#colorComms-${idx})`} />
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
