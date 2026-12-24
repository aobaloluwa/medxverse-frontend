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
  Dumbbell,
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
  Stethoscope,
  TrendingDown,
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

enum PhysioStatus {
  SCHEDULED = 'SCHEDULED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

enum PhysioCategory {
  MUSCULOSKELETON = 'MUSCULOSKELETON',
  NEUROLOGICAL = 'NEUROLOGICAL',
  PEDIATRIC = 'PEDIATRIC',
  SPORTS_REHAB = 'SPORTS_REHAB',
  POST_SURGERY = 'POST_SURGERY',
}

interface Patient {
  _id?: string;
  firstName?: string;
  lastName?: string;
  mrn?: string;
}

interface Staff {
  _id?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
}

interface PhysioSession {
  _id: string;
  patientId?: Patient | string;
  therapistId?: Staff | string;
  patientName?: string;
  mrn?: string;
  therapistName?: string;
  category: PhysioCategory;
  treatmentPlan: string;
  painScalePre: number;
  painScalePost?: number;
  status: PhysioStatus;
  notes?: string;
  createdAt: string;
}

function StatusBadge({ status }: { status: string }) {
  const statusConfig: Record<string, { label: string; class: string }> = {
    SCHEDULED: { label: 'Scheduled', class: 'bg-blue-50 text-blue-700 border-blue-200/60' },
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

function CategoryBadge({ category }: { category: string }) {
  return (
    <span className="bg-emerald-50 text-[#7fc453] px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border border-emerald-100">
      {category?.replace('_', ' ')}
    </span>
  );
}

export default function PhysiotherapyPage() {
  const [sessions, setSessions] = useState<PhysioSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  // Modals
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState<PhysioSession | null>(null);

  // Form States
  const [scheduleForm, setScheduleForm] = useState({
    patientName: '',
    mrn: '',
    therapistName: 'Dr. Sarah Jenkins (PT)',
    category: PhysioCategory.MUSCULOSKELETON,
    treatmentPlan: 'Post-ACL Reconstruction Knee Mobilization & Quad Strengthening',
    painScalePre: '7',
    notes: '',
  });

  const [updateForm, setUpdateForm] = useState({
    status: PhysioStatus.COMPLETED,
    painScalePost: '',
    notes: '',
  });

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    setActionError(null);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/physiotherapy`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setSessions(json.data || []);
      } else {
        setActionError(json.message || 'Failed to load physiotherapy sessions.');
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
      const plan = (s.treatmentPlan || '').toLowerCase();
      const therapist = (s.therapistName || '').toLowerCase();

      const matchesSearch = !query || pName.includes(query) || mrn.includes(query) || plan.includes(query) || therapist.includes(query);
      const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
      const matchesCategory = categoryFilter === 'ALL' || s.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [sessions, searchTerm, statusFilter, categoryFilter]);

  const stats = useMemo(() => {
    const total = sessions.length;
    const scheduled = sessions.filter((s) => s.status === PhysioStatus.SCHEDULED).length;
    const completed = sessions.filter((s) => s.status === PhysioStatus.COMPLETED).length;

    // Calculate average pain scale reduction for completed sessions
    let totalReduction = 0;
    let reductionCount = 0;
    sessions.forEach((s) => {
      if (s.status === PhysioStatus.COMPLETED && typeof s.painScalePost === 'number' && typeof s.painScalePre === 'number') {
        totalReduction += (s.painScalePre - s.painScalePost);
        reductionCount += 1;
      }
    });

    const avgReduction = reductionCount > 0 ? (totalReduction / reductionCount).toFixed(1) : '0';

    return { total, scheduled, completed, avgReduction };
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

  // Real Bar Chart data for Physio Workload
  const statusChartData = useMemo(() => {
    return [
      { name: 'Scheduled', count: stats.scheduled, color: '#3b82f6' },
      { name: 'Completed', count: stats.completed, color: MAIN_COLOR },
      { name: 'Cancelled', count: sessions.filter((s) => s.status === PhysioStatus.CANCELLED).length, color: '#f87171' },
    ];
  }, [stats, sessions]);

  // Real Donut data for Treatment Category Breakdown
  const categoryDonutData = useMemo(() => {
    const musculo = sessions.filter((s) => s.category === PhysioCategory.MUSCULOSKELETON).length;
    const neuro = sessions.filter((s) => s.category === PhysioCategory.NEUROLOGICAL).length;
    const peds = sessions.filter((s) => s.category === PhysioCategory.PEDIATRIC).length;
    const sports = sessions.filter((s) => s.category === PhysioCategory.SPORTS_REHAB).length;
    const postSurg = sessions.filter((s) => s.category === PhysioCategory.POST_SURGERY).length;

    return [
      { name: 'Musculoskeletal', value: musculo, color: MAIN_COLOR },
      { name: 'Neurological', value: neuro, color: '#3b82f6' },
      { name: 'Sports Rehab', value: sports, color: '#f59e0b' },
      { name: 'Post-Surgery', value: postSurg, color: '#a855f7' },
      { name: 'Pediatric', value: peds, color: '#0ea5e9' },
    ];
  }, [sessions]);

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/physiotherapy`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...scheduleForm,
          painScalePre: parseInt(scheduleForm.painScalePre, 10),
          status: PhysioStatus.SCHEDULED,
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setIsScheduleOpen(false);
        fetchSessions();
      } else {
        throw new Error(json.message || 'Failed to schedule physiotherapy session.');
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
      const res = await fetch(`${API_BASE_URL}/physiotherapy/${selectedSession._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: updateForm.status,
          painScalePost: updateForm.painScalePost ? parseInt(updateForm.painScalePost, 10) : undefined,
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
        <span className="text-slate-800 font-extrabold">Physiotherapy & Rehabilitation</span>
      </div>

      {/* Title & Top Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-1">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black tracking-tight text-[#0a1a30]">
              Physiotherapy & Rehab Center
            </h1>
            <span
              className="text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider text-white shadow-sm"
              style={{ backgroundColor: MAIN_COLOR }}
            >
              Rehab Live Hub
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Manage physical therapy sessions, pain scale improvements, treatment protocols, and sports rehab.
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
            <span>Schedule Rehab</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metric Cards (Overview Style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Total Rehab Sessions */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-rose-50 text-rose-500 shadow-sm">
              <Dumbbell className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Total Rehab Sessions
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.total}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorTotalPhysio" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorTotalPhysio)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 2: Completed Sessions */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-emerald-50 text-[#7fc453] shadow-sm">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-[#0a1a30]" />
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
                  <linearGradient id="colorCompPhysio" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorCompPhysio)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 3: Scheduled / Active */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-amber-50 text-amber-500 shadow-sm">
              <Clock3 className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Scheduled Sessions
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.scheduled}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorSchedPhysio" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorSchedPhysio)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 4: Avg Pain Score Reduction */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-cyan-50 text-cyan-500 shadow-sm">
              <TrendingDown className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Avg Pain Score Reduction
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : `-${stats.avgReduction} pts`}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorPainRed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="val"
                  stroke="#0ea5e9"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorPainRed)"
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
                Rehab Session Workload
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Distribution of sessions by operational status
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#7fc453]" />
              <span className="text-xs font-bold text-slate-600">Active Rehab</span>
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
                    <Cell key={`physio-bar-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 1 Col: Treatment Category Distribution Donut */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Treatment Categories
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Musculoskeletal, Neuro, Sports & Post-Surgery
              </p>
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer" />
          </div>

          <div className="h-52 w-full relative my-3 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDonutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryDonutData.map((entry, index) => (
                    <Cell key={`category-${index}`} fill={entry.color} />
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
            {categoryDonutData.map((item) => (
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
              placeholder="Search patient, MRN, treatment plan, therapist..."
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
                <option value={PhysioStatus.SCHEDULED}>Scheduled</option>
                <option value={PhysioStatus.COMPLETED}>Completed</option>
                <option value={PhysioStatus.CANCELLED}>Cancelled</option>
              </select>
            </div>

            <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 shadow-sm">
              <span>Category:</span>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-transparent focus:outline-none cursor-pointer font-bold text-[#0a1a30]"
              >
                <option value="ALL">All Categories</option>
                <option value={PhysioCategory.MUSCULOSKELETON}>Musculoskeletal</option>
                <option value={PhysioCategory.NEUROLOGICAL}>Neurological</option>
                <option value={PhysioCategory.SPORTS_REHAB}>Sports Rehab</option>
                <option value={PhysioCategory.POST_SURGERY}>Post-Surgery</option>
                <option value={PhysioCategory.PEDIATRIC}>Pediatric</option>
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
                <th className="py-4 px-6">Category</th>
                <th className="py-4 px-6">Treatment Plan</th>
                <th className="py-4 px-6">Therapist</th>
                <th className="py-4 px-6">Pain Score (Pre → Post)</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <Loader2 className="w-8 h-8 text-[#7fc453] animate-spin mx-auto mb-2" />
                    <p className="text-xs font-bold text-slate-400">Loading rehab sessions...</p>
                  </td>
                </tr>
              ) : filteredSessions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <Dumbbell className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-bold text-slate-700">No rehab sessions found</p>
                    <p className="text-xs text-slate-400 mt-0.5 font-medium">Try adjusting your filters or schedule a new session.</p>
                  </td>
                </tr>
              ) : (
                filteredSessions.map((s) => {
                  const pName = typeof s.patientId === 'object'
                    ? `${s.patientId?.firstName || ''} ${s.patientId?.lastName || ''}`.trim()
                    : s.patientName || 'Patient';
                  const mrn = typeof s.patientId === 'object' ? s.patientId?.mrn || 'N/A' : s.mrn || 'N/A';
                  const therapist = typeof s.therapistId === 'object'
                    ? `${s.therapistId?.firstName || ''} ${s.therapistId?.lastName || ''}`.trim()
                    : s.therapistName || 'Dr. Sarah Jenkins (PT)';

                  const painDiff = typeof s.painScalePost === 'number' ? s.painScalePre - s.painScalePost : null;

                  return (
                    <tr key={s._id} className="hover:bg-slate-50/70 transition-all duration-150">
                      <td className="py-4 px-6 font-bold text-[#0a1a30]">
                        <p className="font-extrabold text-sm">{pName}</p>
                        <p className="text-[11px] font-mono text-slate-400 mt-0.5">MRN: {mrn}</p>
                      </td>

                      <td className="py-4 px-6">
                        <CategoryBadge category={s.category} />
                      </td>

                      <td className="py-4 px-6 max-w-[240px]">
                        <p className="font-extrabold text-slate-800 line-clamp-2">{s.treatmentPlan}</p>
                      </td>

                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#7fc453] flex items-center justify-center">
                            <Stethoscope className="w-4 h-4" />
                          </div>
                          <span className="font-bold text-slate-800">{therapist}</span>
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg">
                            Pre: {s.painScalePre}/10
                          </span>
                          <span className="text-slate-300">→</span>
                          <span className="font-extrabold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
                            Post: {s.painScalePost ?? '--'}/10
                          </span>
                        </div>
                        {painDiff !== null && (
                          <p className="text-[10px] font-bold text-emerald-600 mt-1 flex items-center gap-1">
                            <TrendingDown className="w-3 h-3" /> Reduced by {painDiff} point(s)
                          </p>
                        )}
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
                              painScalePost: s.painScalePost ? String(s.painScalePost) : '',
                              notes: s.notes || '',
                            });
                            setIsUpdateOpen(true);
                          }}
                          className="px-4 py-2 rounded-full bg-[#7fc453]/10 hover:bg-[#7fc453] text-[#7fc453] hover:text-white text-xs font-black transition-all"
                        >
                          Update Progress & Pain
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

      {/* MODAL: Schedule Rehab Session */}
      {isScheduleOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[32px] max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-black text-[#0a1a30]">Schedule Rehab Session</h2>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Configure treatment plan, category, and baseline pain scale.</p>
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
                    placeholder="e.g. Jane Smith"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">MRN *</label>
                  <input
                    required
                    value={scheduleForm.mrn}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, mrn: e.target.value })}
                    placeholder="e.g. MRN-77341"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Therapist Name</label>
                  <input
                    value={scheduleForm.therapistName}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, therapistName: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Treatment Category</label>
                  <select
                    value={scheduleForm.category}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, category: e.target.value as PhysioCategory })}
                    className={inputClass}
                  >
                    <option value={PhysioCategory.MUSCULOSKELETON}>Musculoskeletal</option>
                    <option value={PhysioCategory.NEUROLOGICAL}>Neurological</option>
                    <option value={PhysioCategory.SPORTS_REHAB}>Sports Rehab</option>
                    <option value={PhysioCategory.POST_SURGERY}>Post-Surgery</option>
                    <option value={PhysioCategory.PEDIATRIC}>Pediatric</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Pre-Session Pain Scale (0-10)</label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  required
                  value={scheduleForm.painScalePre}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, painScalePre: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Treatment Protocol & Plan *</label>
                <textarea
                  rows={3}
                  required
                  value={scheduleForm.treatmentPlan}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, treatmentPlan: e.target.value })}
                  placeholder="Record exercises, electrotherapy, or gait training goals..."
                  className={textareaClass}
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Session Notes</label>
                <textarea
                  rows={2}
                  value={scheduleForm.notes}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, notes: e.target.value })}
                  placeholder="Special precautions or ROM targets..."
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

      {/* MODAL: Update Session & Post Pain */}
      {isUpdateOpen && selectedSession && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[32px] max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-black text-[#0a1a30]">Update Rehab Progress</h2>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Record post-treatment pain scale & therapist progress notes.</p>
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
                  onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value as PhysioStatus })}
                  className={inputClass}
                >
                  <option value={PhysioStatus.SCHEDULED}>Scheduled</option>
                  <option value={PhysioStatus.COMPLETED}>Completed</option>
                  <option value={PhysioStatus.CANCELLED}>Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Post-Session Pain Scale (0-10)</label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  value={updateForm.painScalePost}
                  onChange={(e) => setUpdateForm({ ...updateForm, painScalePost: e.target.value })}
                  placeholder="e.g. 3"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Therapist Progress Notes</label>
                <textarea
                  rows={4}
                  value={updateForm.notes}
                  onChange={(e) => setUpdateForm({ ...updateForm, notes: e.target.value })}
                  placeholder="Record range of motion achievements, muscle strength ratings, or home exercise assignments..."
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
                  Save Progress
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
