'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Droplets,
  Edit3,
  Eye,
  Filter,
  Hospital,
  Loader2,
  MoreVertical,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Thermometer,
  UserRound,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const DEFAULT_HOST = 'https://medxverse-backend.onrender.com';
const RAW_API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  DEFAULT_HOST
).trim().replace(/\/+$/, '');

const API_BASE_URL = RAW_API_BASE_URL.endsWith('/api/v1')
  ? RAW_API_BASE_URL
  : `${RAW_API_BASE_URL}/api/v1`;

const MAIN_COLOR = '#7fc453';
const SECONDARY_COLOR = '#0a1a30';

const textareaClass =
  'w-full px-4 py-3 text-xs rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm min-h-24';
const inputClass =
  'w-full px-4 py-3 text-xs rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm';

enum DialysisStatus {
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

enum AccessType {
  AV_FISTULA = 'AV_FISTULA',
  AV_GRAFT = 'AV_GRAFT',
  CVC_CATHETER = 'CVC_CATHETER',
  PERITONEAL = 'PERITONEAL',
}

interface Patient {
  _id?: string;
  firstName?: string;
  lastName?: string;
  mrn?: string;
}

interface DialysisSession {
  _id: string;
  hospitalId?: string;
  patientId?: Patient | string;
  patientName?: string;
  mrn?: string;
  stationNumber: string;
  machineId: string;
  accessType: AccessType;
  preDialysisWeightKg: number;
  postDialysisWeightKg?: number;
  targetUltrafiltrationMl: number;
  dialysateTemperatureC: number;
  bloodFlowRateMlMin: number;
  status: DialysisStatus;
  complications?: string[];
  notes?: string;
  createdAt: string;
}

function StatusBadge({ status }: { status: string }) {
  const statusConfig: Record<string, { label: string; class: string }> = {
    SCHEDULED: { label: 'Scheduled', class: 'bg-blue-50 text-blue-700 border-blue-200/60' },
    IN_PROGRESS: { label: 'In Progress', class: 'bg-purple-50 text-purple-700 border-purple-200/60' },
    COMPLETED: { label: 'Completed', class: 'bg-emerald-50 text-emerald-700 border-emerald-200/60' },
    CANCELLED: { label: 'Cancelled', class: 'bg-rose-50 text-rose-700 border-rose-200/60' },
  };
  const config = statusConfig[status] || { label: status, class: 'bg-slate-100 text-slate-700 border-slate-200' };
  return (
    <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${config.class}`}>
      {config.label}
    </span>
  );
}

function AccessBadge({ access }: { access: string }) {
  return (
    <span className="bg-emerald-50 text-[#7fc453] px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border border-emerald-100">
      {access?.replace('_', ' ')}
    </span>
  );
}

export default function DialysisPage() {
  const [sessions, setSessions] = useState<DialysisSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [accessFilter, setAccessFilter] = useState<string>('ALL');

  // Modals
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState<DialysisSession | null>(null);

  // Form States
  const [scheduleForm, setScheduleForm] = useState({
    patientName: '',
    mrn: '',
    stationNumber: 'Station 01',
    machineId: 'Fresenius 5008S - M01',
    accessType: AccessType.AV_FISTULA,
    preDialysisWeightKg: '72.5',
    targetUltrafiltrationMl: '2500',
    dialysateTemperatureC: '36.5',
    bloodFlowRateMlMin: '320',
    notes: '',
  });

  const [updateForm, setUpdateForm] = useState({
    status: DialysisStatus.COMPLETED,
    postDialysisWeightKg: '',
    complications: '',
    notes: '',
  });

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    setActionError(null);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/dialysis`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setSessions(json.data || []);
      } else {
        setActionError(json.message || 'Failed to load dialysis sessions.');
      }
    } catch (err: any) {
      setActionError('Unable to connect to backend server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const filteredSessions = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return sessions.filter((s) => {
      const pName = typeof s.patientId === 'object'
        ? `${s.patientId?.firstName || ''} ${s.patientId?.lastName || ''}`.toLowerCase()
        : (s.patientName || '').toLowerCase();
      const mrn = typeof s.patientId === 'object' ? s.patientId?.mrn?.toLowerCase() || '' : (s.mrn || '').toLowerCase();
      const station = (s.stationNumber || '').toLowerCase();
      const machine = (s.machineId || '').toLowerCase();

      const matchesSearch = !query || pName.includes(query) || mrn.includes(query) || station.includes(query) || machine.includes(query);
      const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
      const matchesAccess = accessFilter === 'ALL' || s.accessType === accessFilter;

      return matchesSearch && matchesStatus && matchesAccess;
    });
  }, [sessions, searchTerm, statusFilter, accessFilter]);

  const stats = useMemo(() => {
    const total = sessions.length;
    const scheduled = sessions.filter((s) => s.status === DialysisStatus.SCHEDULED).length;
    const inProgress = sessions.filter((s) => s.status === DialysisStatus.IN_PROGRESS).length;
    const completed = sessions.filter((s) => s.status === DialysisStatus.COMPLETED).length;
    const highUf = sessions.filter((s) => (s.targetUltrafiltrationMl || 0) >= 3000).length;
    const cvcAccess = sessions.filter((s) => s.accessType === AccessType.CVC_CATHETER).length;

    return { total, scheduled, inProgress, completed, highUf, cvcAccess };
  }, [sessions]);

  // Real sparkline trends computed from actual timestamps of sessions
  const sparklineTrend = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const counts: Record<string, number> = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };
    sessions.forEach((s) => {
      if (s.createdAt) {
        const dayName = days[new Date(s.createdAt).getDay()];
        counts[dayName] = (counts[dayName] || 0) + 1;
      }
    });
    return days.map((day) => ({ name: day, val: counts[day] }));
  }, [sessions]);

  // Real Bar Chart data for Dialysis Workload
  const statusChartData = useMemo(() => {
    return [
      { name: 'Scheduled', count: stats.scheduled, color: '#3b82f6' },
      { name: 'In Progress', count: stats.inProgress, color: '#a855f7' },
      { name: 'Completed', count: stats.completed, color: MAIN_COLOR },
      { name: 'Cancelled', count: sessions.filter((s) => s.status === DialysisStatus.CANCELLED).length, color: '#f87171' },
    ];
  }, [stats, sessions]);

  // Real Donut data for Vascular Access Distribution
  const accessDonutData = useMemo(() => {
    const fistula = sessions.filter((s) => s.accessType === AccessType.AV_FISTULA).length;
    const graft = sessions.filter((s) => s.accessType === AccessType.AV_GRAFT).length;
    const cvc = sessions.filter((s) => s.accessType === AccessType.CVC_CATHETER).length;
    const peritoneal = sessions.filter((s) => s.accessType === AccessType.PERITONEAL).length;

    return [
      { name: 'AV Fistula', value: fistula, color: MAIN_COLOR },
      { name: 'AV Graft', value: graft, color: '#f59e0b' },
      { name: 'CVC Catheter', value: cvc, color: '#0ea5e9' },
      { name: 'Peritoneal', value: peritoneal, color: '#a855f7' },
    ];
  }, [sessions]);

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/dialysis`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...scheduleForm,
          preDialysisWeightKg: parseFloat(scheduleForm.preDialysisWeightKg),
          targetUltrafiltrationMl: parseInt(scheduleForm.targetUltrafiltrationMl, 10),
          dialysateTemperatureC: parseFloat(scheduleForm.dialysateTemperatureC),
          bloodFlowRateMlMin: parseInt(scheduleForm.bloodFlowRateMlMin, 10),
          status: DialysisStatus.SCHEDULED,
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setIsScheduleOpen(false);
        fetchSessions();
      } else {
        throw new Error(json.message || 'Failed to schedule dialysis session.');
      }
    } catch (err: any) {
      setActionError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSession) return;
    setActionError(null);
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/dialysis/${selectedSession._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: updateForm.status,
          postDialysisWeightKg: updateForm.postDialysisWeightKg ? parseFloat(updateForm.postDialysisWeightKg) : undefined,
          complications: updateForm.complications ? updateForm.complications.split(',').map((c) => c.trim()) : [],
          notes: updateForm.notes,
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setIsUpdateOpen(false);
        setSelectedSession(null);
        fetchSessions();
      } else {
        throw new Error(json.message || 'Failed to update session.');
      }
    } catch (err: any) {
      setActionError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      {/* Action Error Alert */}
      {actionError && (
        <div className="p-4 rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="font-medium">{actionError}</span>
          <button
            onClick={() => setActionError(null)}
            className="ml-auto p-1 rounded-lg hover:bg-rose-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Header Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 px-1">
        <span>Home</span>
        <span className="text-slate-300">❯</span>
        <span className="text-slate-800 font-extrabold">Dialysis & Renal Center</span>
      </div>

      {/* Title & Top Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-1">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black tracking-tight text-[#0a1a30]">
              Dialysis & Renal Center
            </h1>
            <span
              className="text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider text-white shadow-sm"
              style={{ backgroundColor: MAIN_COLOR }}
            >
              Renal Unit Live
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Monitor hemodialysis stations, ultrafiltration targets, vascular access protocols, and session logs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchSessions}
            className="p-3 bg-white rounded-full border border-slate-200/80 text-slate-600 hover:text-[#0a1a30] hover:shadow-sm transition active:scale-95"
            title="Refresh Sessions"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setIsScheduleOpen(true)}
            className="px-7 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
            style={{ backgroundColor: MAIN_COLOR }}
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Session</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metric Cards (Overview Style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Total Sessions */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-rose-50 text-rose-500 shadow-sm">
              <Droplets className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Total Dialysis Sessions
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.total}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorTotalDialysis" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f87171" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f87171" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="val"
                  stroke="#f87171"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorTotalDialysis)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 2: In Progress */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-purple-50 text-purple-500 shadow-sm">
              <Activity className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Sessions In Progress
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.inProgress}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorInProg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="val"
                  stroke="#a855f7"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorInProg)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 3: Completed Sessions */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-emerald-50 text-[#7fc453] shadow-sm">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Completed Sessions
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.completed}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorCompDialysis" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={MAIN_COLOR} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={MAIN_COLOR} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="val"
                  stroke={MAIN_COLOR}
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorCompDialysis)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 4: High UF Target (>= 3000 mL) */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-amber-50 text-amber-500 shadow-sm">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              High UF Target (≥ 3000mL)
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.highUf}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorHighUf" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="val"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorHighUf)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Session Status Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Dialysis Station Workload
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Session count distribution across lifecycle statuses
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#7fc453]" />
              <span className="text-xs font-bold text-slate-600">Active Station</span>
            </div>
          </div>

          <div className="h-64 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a1a30',
                    borderRadius: '16px',
                    border: 'none',
                    color: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 'bold',
                  }}
                  itemStyle={{ color: '#7fc453' }}
                />
                <Bar dataKey="count" radius={[12, 12, 0, 0]}>
                  {statusChartData.map((entry, index) => (
                    <Cell key={`dialysis-bar-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 1 Col: Vascular Access Distribution Donut */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Vascular Access Types
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                AV Fistula, Graft, CVC Catheter & Peritoneal
              </p>
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer" />
          </div>

          <div className="h-52 w-full relative my-3 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={accessDonutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {accessDonutData.map((entry, index) => (
                    <Cell key={`access-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a1a30',
                    borderRadius: '12px',
                    border: 'none',
                    color: '#fff',
                    fontSize: '11px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-[#0a1a30]">
                {stats.total}
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Sessions
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            {accessDonutData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-[11px] font-bold text-slate-600 truncate">{item.name}: {item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
        {/* Table Filter Controls */}
        <div className="p-6 border-b border-slate-100 flex flex-col xl:flex-row items-center justify-between gap-4 bg-slate-50/40">
          <div className="relative w-full xl:w-96">
            <Search className="w-4 h-4 absolute left-4 top-3.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search patient, MRN, station, machine..."
              className="w-full pl-11 pr-4 py-3 text-xs rounded-full border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
            <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 shadow-sm">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span>Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-transparent focus:outline-none cursor-pointer font-bold text-[#0a1a30]"
              >
                <option value="ALL">All Statuses</option>
                <option value={DialysisStatus.SCHEDULED}>Scheduled</option>
                <option value={DialysisStatus.IN_PROGRESS}>In Progress</option>
                <option value={DialysisStatus.COMPLETED}>Completed</option>
                <option value={DialysisStatus.CANCELLED}>Cancelled</option>
              </select>
            </div>

            <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 shadow-sm">
              <span>Access:</span>
              <select
                value={accessFilter}
                onChange={(e) => setAccessFilter(e.target.value)}
                className="bg-transparent focus:outline-none cursor-pointer font-bold text-[#0a1a30]"
              >
                <option value="ALL">All Access Types</option>
                <option value={AccessType.AV_FISTULA}>AV Fistula</option>
                <option value={AccessType.AV_GRAFT}>AV Graft</option>
                <option value={AccessType.CVC_CATHETER}>CVC Catheter</option>
                <option value={AccessType.PERITONEAL}>Peritoneal</option>
              </select>
            </div>
          </div>
        </div>

        {/* Sessions Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                <th className="py-4 px-6">Patient</th>
                <th className="py-4 px-6">Station & Machine</th>
                <th className="py-4 px-6">Access Type</th>
                <th className="py-4 px-6">Ultrafiltration (UF)</th>
                <th className="py-4 px-6">Dialysate / Blood Flow</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <Loader2 className="w-8 h-8 text-[#7fc453] animate-spin mx-auto mb-2" />
                    <p className="text-xs font-bold text-slate-400">Loading dialysis sessions...</p>
                  </td>
                </tr>
              ) : filteredSessions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <Droplets className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-bold text-slate-700">No dialysis sessions found</p>
                    <p className="text-xs text-slate-400 mt-0.5 font-medium">Try adjusting your filters or schedule a session.</p>
                  </td>
                </tr>
              ) : (
                filteredSessions.map((s) => {
                  const pName = typeof s.patientId === 'object'
                    ? `${s.patientId?.firstName || ''} ${s.patientId?.lastName || ''}`.trim()
                    : s.patientName || 'Inpatient';
                  const mrn = typeof s.patientId === 'object' ? s.patientId?.mrn || 'N/A' : s.mrn || 'N/A';

                  return (
                    <tr key={s._id} className="hover:bg-slate-50/70 transition-all duration-150">
                      <td className="py-4 px-6 font-bold text-[#0a1a30]">
                        <p className="font-extrabold text-sm">{pName}</p>
                        <p className="text-[11px] font-mono text-slate-400 mt-0.5">MRN: {mrn}</p>
                      </td>

                      <td className="py-4 px-6">
                        <p className="font-extrabold text-slate-800">{s.stationNumber}</p>
                        <p className="text-[10px] text-slate-400 font-medium">{s.machineId}</p>
                      </td>

                      <td className="py-4 px-6">
                        <AccessBadge access={s.accessType} />
                      </td>

                      <td className="py-4 px-6">
                        <p className="font-extrabold text-slate-800">{s.targetUltrafiltrationMl} mL</p>
                        <p className="text-[10px] text-slate-400 font-medium">
                          Pre Wt: {s.preDialysisWeightKg} kg {s.postDialysisWeightKg ? `→ Post Wt: ${s.postDialysisWeightKg} kg` : ''}
                        </p>
                      </td>

                      <td className="py-4 px-6">
                        <p className="font-extrabold text-slate-800">{s.bloodFlowRateMlMin} mL/min</p>
                        <p className="text-[10px] text-slate-400 font-medium">Temp: {s.dialysateTemperatureC} °C</p>
                      </td>

                      <td className="py-4 px-6">
                        <StatusBadge status={s.status} />
                      </td>

                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => {
                            setSelectedSession(s);
                            setUpdateForm({
                              status: s.status,
                              postDialysisWeightKg: s.postDialysisWeightKg ? String(s.postDialysisWeightKg) : '',
                              complications: s.complications ? s.complications.join(', ') : '',
                              notes: s.notes || '',
                            });
                            setIsUpdateOpen(true);
                          }}
                          className="px-4 py-2 rounded-full bg-[#7fc453]/10 hover:bg-[#7fc453] text-[#7fc453] hover:text-white text-xs font-black transition-all"
                        >
                          Update Vitals & Status
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: Schedule Dialysis Session */}
      {isScheduleOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[32px] max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-black text-[#0a1a30]">Schedule Dialysis Session</h2>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Configure station, machine parameters & ultrafiltration targets.</p>
              </div>
              <button onClick={() => setIsScheduleOpen(false)} className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleScheduleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Patient Name *</label>
                  <input
                    required
                    value={scheduleForm.patientName}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, patientName: e.target.value })}
                    placeholder="e.g. John Doe"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">MRN *</label>
                  <input
                    required
                    value={scheduleForm.mrn}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, mrn: e.target.value })}
                    placeholder="e.g. MRN-98421"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Station Number</label>
                  <input
                    value={scheduleForm.stationNumber}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, stationNumber: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Machine Model</label>
                  <input
                    value={scheduleForm.machineId}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, machineId: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Vascular Access Type</label>
                  <select
                    value={scheduleForm.accessType}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, accessType: e.target.value as AccessType })}
                    className={inputClass}
                  >
                    <option value={AccessType.AV_FISTULA}>AV Fistula</option>
                    <option value={AccessType.AV_GRAFT}>AV Graft</option>
                    <option value={AccessType.CVC_CATHETER}>CVC Catheter</option>
                    <option value={AccessType.PERITONEAL}>Peritoneal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Pre-Dialysis Wt (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={scheduleForm.preDialysisWeightKg}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, preDialysisWeightKg: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Target UF (mL)</label>
                  <input
                    type="number"
                    value={scheduleForm.targetUltrafiltrationMl}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, targetUltrafiltrationMl: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Temp (°C)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={scheduleForm.dialysateTemperatureC}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, dialysateTemperatureC: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">BFR (mL/min)</label>
                  <input
                    type="number"
                    value={scheduleForm.bloodFlowRateMlMin}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, bloodFlowRateMlMin: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Session Notes</label>
                <textarea
                  rows={3}
                  value={scheduleForm.notes}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, notes: e.target.value })}
                  placeholder="Heparin dosage, dialysate formulation notes..."
                  className={textareaClass}
                />
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsScheduleOpen(false)}
                  className="px-6 py-3 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95"
                  style={{ backgroundColor: MAIN_COLOR }}
                >
                  Schedule Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Update Session & Vitals */}
      {isUpdateOpen && selectedSession && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[32px] max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-black text-[#0a1a30]">Update Session & Post-Dialysis Vitals</h2>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Record post-dialysis weight, complications & status.</p>
              </div>
              <button onClick={() => setIsUpdateOpen(false)} className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Session Status</label>
                <select
                  value={updateForm.status}
                  onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value as DialysisStatus })}
                  className={inputClass}
                >
                  <option value={DialysisStatus.SCHEDULED}>Scheduled</option>
                  <option value={DialysisStatus.IN_PROGRESS}>In Progress</option>
                  <option value={DialysisStatus.COMPLETED}>Completed</option>
                  <option value={DialysisStatus.CANCELLED}>Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Post-Dialysis Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={updateForm.postDialysisWeightKg}
                  onChange={(e) => setUpdateForm({ ...updateForm, postDialysisWeightKg: e.target.value })}
                  placeholder="e.g. 70.2"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Complications (Comma Separated)</label>
                <input
                  value={updateForm.complications}
                  onChange={(e) => setUpdateForm({ ...updateForm, complications: e.target.value })}
                  placeholder="e.g. Hypotension, Muscle Cramps"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Post-Dialysis Notes</label>
                <textarea
                  rows={3}
                  value={updateForm.notes}
                  onChange={(e) => setUpdateForm({ ...updateForm, notes: e.target.value })}
                  placeholder="Post-session vitals, discharge status..."
                  className={textareaClass}
                />
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsUpdateOpen(false)}
                  className="px-6 py-3 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95"
                  style={{ backgroundColor: MAIN_COLOR }}
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
