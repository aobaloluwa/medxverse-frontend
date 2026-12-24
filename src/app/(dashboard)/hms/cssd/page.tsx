'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Boxes,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CreditCard,
  Edit3,
  Eye,
  Filter,
  Flame,
  Hospital,
  Loader2,
  MoreVertical,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Thermometer,
  TrendingUp,
  UserRound,
  Users,
  X,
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

const inputClass =
  'w-full px-4 py-3 text-xs rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm';
const textareaClass =
  'w-full px-4 py-3 text-xs rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm min-h-24';

enum BatchStatus {
  QUEUED = 'QUEUED',
  IN_PROCESS = 'IN_PROCESS',
  STERILIZED = 'STERILIZED',
  RELEASED = 'RELEASED',
  FAILED = 'FAILED',
}

enum SterilizationType {
  AUTOCLAVE = 'AUTOCLAVE',
  ETHYLENE_OXIDE = 'ETHYLENE_OXIDE',
  PLASMA_GAS = 'PLASMA_GAS',
  DRY_HEAT = 'DRY_HEAT',
}

interface CssdBatch {
  _id: string;
  batchNumber: string;
  sterilizerId: string;
  sterilizationType: SterilizationType;
  temperatureC: number;
  cycleDurationMin: number;
  status: BatchStatus;
  biologicalIndicatorPassed: boolean;
  notes?: string;
  createdAt: string;
}

function StatusBadge({ status }: { status: string }) {
  const statusConfig: Record<string, { label: string; class: string }> = {
    QUEUED: { label: 'Queued', class: 'bg-slate-100 text-slate-700 border-slate-200/60 font-bold' },
    IN_PROCESS: { label: 'In Process', class: 'bg-amber-50 text-amber-700 border-amber-200/60 font-extrabold' },
    STERILIZED: { label: 'Sterilized', class: 'bg-purple-50 text-purple-700 border-purple-200/60 font-extrabold' },
    RELEASED: { label: 'Released to OR', class: 'bg-emerald-50 text-emerald-700 border-emerald-200/60 font-extrabold' },
    FAILED: { label: 'Failed', class: 'bg-rose-50 text-rose-700 border-rose-200/60 font-black animate-pulse' },
  };
  const config = statusConfig[status] || { label: status, class: 'bg-slate-100 text-slate-700 border-slate-200/60 font-bold' };
  return (
    <span className={`px-3 py-1 rounded-full text-[10px] uppercase border ${config.class}`}>
      {config.label}
    </span>
  );
}

function MethodBadge({ method }: { method: string }) {
  return (
    <span className="bg-emerald-50 text-[#7fc453] px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border border-emerald-100">
      {method?.replace('_', ' ')}
    </span>
  );
}

export default function CssdPage() {
  const [batches, setBatches] = useState<CssdBatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');

  // Modals
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<CssdBatch | null>(null);

  // Form States
  const [scheduleForm, setScheduleForm] = useState({
    batchNumber: `B-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    sterilizerId: 'AUTOCLAVE-01 (Getinge)',
    sterilizationType: SterilizationType.AUTOCLAVE,
    temperatureC: '134',
    cycleDurationMin: '18',
    notes: 'Standard surgical tray set sterilization.',
  });

  const [updateForm, setUpdateForm] = useState({
    status: BatchStatus.RELEASED,
    biologicalIndicatorPassed: true,
    notes: '',
  });

  const fetchBatches = useCallback(async () => {
    setLoading(true);
    setActionError(null);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/cssd`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        const raw = json.data || json.batches || json.items || (Array.isArray(json) ? json : []);
        setBatches(Array.isArray(raw) ? raw : []);
      } else {
        setActionError(json.message || 'Failed to load CSSD batches.');
      }
    } catch (err: any) {
      setActionError('Unable to connect to backend server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBatches();
  }, [fetchBatches]);

  const filteredBatches = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return batches.filter((b) => {
      const batchNo = (b.batchNumber || '').toLowerCase();
      const sterilizer = (b.sterilizerId || '').toLowerCase();

      const matchesSearch = !query || batchNo.includes(query) || sterilizer.includes(query);
      const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
      const matchesType = typeFilter === 'ALL' || b.sterilizationType === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [batches, searchTerm, statusFilter, typeFilter]);

  const stats = useMemo(() => {
    const queued = batches.filter((b) => b.status === BatchStatus.QUEUED || b.status === BatchStatus.IN_PROCESS).length;
    const released = batches.filter((b) => b.status === BatchStatus.RELEASED || b.status === BatchStatus.STERILIZED).length;
    const failed = batches.filter((b) => b.status === BatchStatus.FAILED).length;
    const passedBI = batches.filter((b) => b.biologicalIndicatorPassed).length;
    const passRate = batches.length > 0 ? Math.round((passedBI / batches.length) * 100) : 100;

    return { queued, released, failed, passedBI, passRate };
  }, [batches]);

  // Real Sparkline Trends computed from actual timestamps of batches
  const sparklineTrend = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const counts: Record<string, number> = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };
    batches.forEach((b) => {
      if (b.createdAt) {
        const dayName = days[new Date(b.createdAt).getDay()];
        counts[dayName] = (counts[dayName] || 0) + 1;
      }
    });
    return days.map((day) => ({ name: day, val: counts[day] }));
  }, [batches]);

  // Real Bar Chart Data for Batch Status Progress
  const statusChartData = useMemo(() => {
    const queued = batches.filter((b) => b.status === BatchStatus.QUEUED).length;
    const inProg = batches.filter((b) => b.status === BatchStatus.IN_PROCESS).length;
    const sterilized = batches.filter((b) => b.status === BatchStatus.STERILIZED).length;
    const released = batches.filter((b) => b.status === BatchStatus.RELEASED).length;
    const failed = batches.filter((b) => b.status === BatchStatus.FAILED).length;

    return [
      { name: 'Queued', count: queued, color: '#3b82f6' },
      { name: 'In Cycle', count: inProg, color: '#a855f7' },
      { name: 'Sterilized', count: sterilized, color: '#0ea5e9' },
      { name: 'Released OR', count: released, color: MAIN_COLOR },
      { name: 'Failed', count: failed, color: '#f87171' },
    ];
  }, [batches]);

  // Real Donut Data for Sterilization Methods
  const methodDonutData = useMemo(() => {
    const counts: Record<string, number> = {};
    batches.forEach((b) => {
      const type = b.sterilizationType ? b.sterilizationType.replace('_', ' ') : 'Autoclave';
      counts[type] = (counts[type] || 0) + 1;
    });

    const colors = [MAIN_COLOR, '#3b82f6', '#a855f7', '#f59e0b'];
    return Object.entries(counts).map(([name, value], idx) => ({
      name,
      value,
      color: colors[idx % colors.length],
    }));
  }, [batches]);

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/cssd`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...scheduleForm,
          temperatureC: parseFloat(scheduleForm.temperatureC),
          cycleDurationMin: parseInt(scheduleForm.cycleDurationMin, 10),
          status: BatchStatus.QUEUED,
          biologicalIndicatorPassed: true,
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setIsScheduleOpen(false);
        fetchBatches();
      } else {
        throw new Error(json.message || 'Failed to queue batch.');
      }
    } catch (err: any) {
      setActionError(err.message || 'Error queueing batch.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBatch) return;
    setActionError(null);
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/cssd/${selectedBatch._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: updateForm.status,
          biologicalIndicatorPassed: updateForm.biologicalIndicatorPassed,
          notes: updateForm.notes,
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setIsUpdateOpen(false);
        setSelectedBatch(null);
        fetchBatches();
      } else {
        throw new Error(json.message || 'Failed to update batch.');
      }
    } catch (err: any) {
      setActionError(err.message || 'Error updating batch.');
    } finally {
      setLoading(false);
    }
  };

  const openUpdateModal = (batch: CssdBatch) => {
    setSelectedBatch(batch);
    setUpdateForm({
      status: batch.status || BatchStatus.RELEASED,
      biologicalIndicatorPassed: batch.biologicalIndicatorPassed,
      notes: batch.notes || '',
    });
    setIsUpdateOpen(true);
  };

  return (
    <div className="space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      {/* Error Banner */}
      {actionError && (
        <div className="p-4 rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="font-medium">{actionError}</span>
          </div>
          <button onClick={() => setActionError(null)} className="p-1 rounded-lg hover:bg-rose-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Header Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 px-1">
        <span>Home</span>
        <span className="text-slate-300">❯</span>
        <span className="text-slate-800 font-extrabold">CSSD Sterile Services Hub</span>
      </div>

      {/* Title & Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-1">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black tracking-tight text-[#0a1a30]">
              CSSD Sterile Services Hub
            </h1>
            <span
              className="text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider text-white shadow-sm"
              style={{ backgroundColor: MAIN_COLOR }}
            >
              Sterility Live Suite
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Central Sterile Supply Department: Autoclave batch tracking, biological indicator verification & OR tray release.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchBatches}
            className="p-3 bg-white rounded-full border border-slate-200/80 text-slate-600 hover:text-[#0a1a30] hover:shadow-sm transition active:scale-95"
            title="Refresh CSSD Batches"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => {
              setActionError(null);
              setIsScheduleOpen(true);
            }}
            className="px-7 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
            style={{ backgroundColor: MAIN_COLOR }}
          >
            <Plus className="w-4 h-4" />
            <span>Start Sterilization Batch</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metric Cards (Overview Style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Active Batches In Cycle */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-amber-50 text-amber-500 shadow-sm">
              <Clock3 className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Active Batches / In Cycle
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.queued}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorQueued" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorQueued)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 2: Released to OR */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-emerald-50 text-[#7fc453] shadow-sm">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Released to Operating Rooms
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.released}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorReleased" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorReleased)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 3: Biological Indicator Pass Rate */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-purple-50 text-purple-500 shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              BI Spore Pass Rate
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : `${stats.passRate}%`}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorPass" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorPass)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 4: Failed / Quarantine Batches */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-rose-50 text-rose-500 shadow-sm">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Failed / Quarantined
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.failed}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorFailed" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorFailed)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Sterilization Workload Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                CSSD Sterilization Cycle Status
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Batch progression from queuing, active cycle to OR tray release
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#7fc453]" />
              <span className="text-xs font-bold text-slate-600">Active Cycles</span>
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
                    <Cell key={`cssd-bar-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 1 Col: Sterilization Method Category Donut */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Sterilization Methods
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Autoclave, Ethylene Oxide & Plasma Gas
              </p>
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer" />
          </div>

          <div className="h-52 w-full relative my-3 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={methodDonutData.length ? methodDonutData : [{ name: 'Autoclave', value: 1, color: MAIN_COLOR }]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {methodDonutData.map((entry, index) => (
                    <Cell key={`cssd-method-${index}`} fill={entry.color} />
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
                {batches.length}
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Batches
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            {methodDonutData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-[11px] font-bold text-slate-600 truncate">{item.name}: {item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Equipment Overview Grid & Release Protocol */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-[32px] border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-black text-[#0a1a30]">
                Sterilizer Unit Telemetry Overview
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Autoclave equipment & biological spore indicator status
              </p>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-[#7fc453] flex items-center justify-center">
              <Hospital className="w-5 h-5" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {['Autoclave 01', 'Autoclave 02', 'Ethylene Oxide', 'Plasma Gas'].map((equipment) => {
              const equipmentBatches = batches.filter(
                (item) => item.sterilizerId?.toLowerCase().includes(equipment.toLowerCase())
              );
              const activeBatch = equipmentBatches.find(
                (item) => item.status === BatchStatus.IN_PROCESS
              );

              return (
                <div key={equipment} className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0a1a30]">{equipment}</span>
                    <span className={`w-2.5 h-2.5 rounded-full ${activeBatch ? 'bg-purple-500 animate-pulse' : 'bg-emerald-500'}`} />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2 font-medium">
                    {activeBatch ? 'Sterilization in progress' : `${equipmentBatches.length} batch record(s)`}
                  </p>
                  <p className={`text-[11px] font-extrabold mt-2 ${activeBatch ? 'text-purple-600' : 'text-[#7fc453]'}`}>
                    {activeBatch ? 'In Cycle' : 'Ready'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Release Protocol Summary Card */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-[#0a1a30]">CSSD Release Protocol</h2>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-[#7fc453] border border-emerald-100 text-[10px] font-extrabold uppercase">
                Sterile
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium mt-1">
              Required parameters for surgical tray release to Operating Rooms.
            </p>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-2">
                <span className="text-slate-500 font-medium">Autoclave Temp:</span>
                <span className="font-extrabold text-[#0a1a30]">134 °C (Standard)</span>
              </div>
              <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-2">
                <span className="text-slate-500 font-medium">Cycle Time:</span>
                <span className="font-extrabold text-[#0a1a30]">18 – 30 mins</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">Biological Indicator:</span>
                <span className="font-extrabold text-[#7fc453]">Must Pass Prior to Release</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsScheduleOpen(true)}
            className="w-full mt-5 py-3 rounded-full bg-emerald-50 hover:bg-[#7fc453] text-[#7fc453] hover:text-white text-xs font-black transition-all text-center border border-emerald-100"
          >
            + Start Sterilization Batch
          </button>
        </div>
      </div>

      {/* Main Batches Worklist Table */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
        {/* Table Filter Controls */}
        <div className="p-6 border-b border-slate-100 flex flex-col xl:flex-row items-center justify-between gap-4 bg-slate-50/40">
          <div className="relative w-full xl:w-96">
            <Search className="w-4 h-4 absolute left-4 top-3.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search batch number or sterilizer ID..."
              className="w-full pl-11 pr-4 py-3 text-xs rounded-full border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
            <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 shadow-sm">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span>Method:</span>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="bg-transparent focus:outline-none cursor-pointer font-bold text-[#0a1a30]"
              >
                <option value="ALL">All Methods</option>
                <option value="AUTOCLAVE">Autoclave</option>
                <option value="ETHYLENE_OXIDE">Ethylene Oxide</option>
                <option value="PLASMA_GAS">Plasma Gas</option>
                <option value="DRY_HEAT">Dry Heat</option>
              </select>
            </div>

            <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 shadow-sm">
              <span>Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-transparent focus:outline-none cursor-pointer font-bold text-[#0a1a30]"
              >
                <option value="ALL">All Statuses</option>
                <option value="QUEUED">Queued</option>
                <option value="IN_PROCESS">In Process</option>
                <option value="STERILIZED">Sterilized</option>
                <option value="RELEASED">Released</option>
                <option value="FAILED">Failed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Batches Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[950px]">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                <th className="py-4 px-6">Batch Number</th>
                <th className="py-4 px-6">Sterilizer Unit</th>
                <th className="py-4 px-6">Sterilization Method</th>
                <th className="py-4 px-6">Temp & Duration</th>
                <th className="py-4 px-6">Biological Indicator</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <Loader2 className="w-8 h-8 text-[#7fc453] animate-spin mx-auto mb-2" />
                    <p className="text-xs font-bold text-slate-400">Loading sterilization batches...</p>
                  </td>
                </tr>
              ) : filteredBatches.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <Boxes className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-bold text-slate-700">No Sterilization Batches Found</p>
                    <p className="text-xs text-slate-400 mt-0.5 font-medium">Click &quot;Start Sterilization Batch&quot; to queue a new run.</p>
                  </td>
                </tr>
              ) : (
                filteredBatches.map((batch) => (
                  <tr key={batch._id} className="hover:bg-slate-50/70 transition-all duration-150">
                    <td className="py-4 px-6 font-mono font-extrabold text-[#0a1a30]">
                      #{batch.batchNumber}
                    </td>

                    <td className="py-4 px-6 font-bold text-slate-800">
                      {batch.sterilizerId}
                    </td>

                    <td className="py-4 px-6">
                      <MethodBadge method={batch.sterilizationType} />
                    </td>

                    <td className="py-4 px-6 font-extrabold text-[#0a1a30]">
                      {batch.temperatureC}°C &bull; {batch.cycleDurationMin} mins
                    </td>

                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${batch.biologicalIndicatorPassed ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'}`}>
                        {batch.biologicalIndicatorPassed ? 'PASSED' : 'FAILED'}
                      </span>
                    </td>

                    <td className="py-4 px-6">
                      <StatusBadge status={batch.status} />
                    </td>

                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => openUpdateModal(batch)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#7fc453]/10 hover:bg-[#7fc453] text-[#7fc453] hover:text-white text-xs font-black transition-all"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Verify / Release
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* START BATCH MODAL */}
      {isScheduleOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[32px] max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-black text-[#0a1a30]">Start Sterilization Batch</h3>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Configure sterilizer parameters & cycle duration</p>
              </div>
              <button onClick={() => setIsScheduleOpen(false)} className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleScheduleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Batch Number *</label>
                  <input
                    type="text"
                    required
                    value={scheduleForm.batchNumber}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, batchNumber: e.target.value })}
                    placeholder="B-2026-0902"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Sterilizer ID *</label>
                  <input
                    type="text"
                    required
                    value={scheduleForm.sterilizerId}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, sterilizerId: e.target.value })}
                    placeholder="AUTOCLAVE-01"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Method</label>
                  <select
                    value={scheduleForm.sterilizationType}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, sterilizationType: e.target.value as SterilizationType })}
                    className={inputClass}
                  >
                    <option value="AUTOCLAVE">Autoclave</option>
                    <option value="ETHYLENE_OXIDE">Ethylene Oxide</option>
                    <option value="PLASMA_GAS">Plasma Gas</option>
                    <option value="DRY_HEAT">Dry Heat</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Temp (°C)</label>
                  <input
                    type="number"
                    required
                    value={scheduleForm.temperatureC}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, temperatureC: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Duration (Min)</label>
                  <input
                    type="number"
                    required
                    value={scheduleForm.cycleDurationMin}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, cycleDurationMin: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Notes & Instrument Set List</label>
                <textarea
                  rows={2}
                  value={scheduleForm.notes}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, notes: e.target.value })}
                  placeholder="e.g. Major surgery trays..."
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
                  className="px-8 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
                  style={{ backgroundColor: MAIN_COLOR }}
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Queue Batch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* UPDATE / RELEASE BATCH MODAL */}
      {isUpdateOpen && selectedBatch && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[32px] max-w-md w-full p-6 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-black text-[#0a1a30]">Verify & Release Batch</h3>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Batch #{selectedBatch.batchNumber} &bull; {selectedBatch.sterilizerId}</p>
              </div>
              <button onClick={() => setIsUpdateOpen(false)} className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Batch Status</label>
                <select
                  value={updateForm.status}
                  onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value as BatchStatus })}
                  className={inputClass}
                >
                  <option value="RELEASED">Released to Operating Rooms</option>
                  <option value="STERILIZED">Sterilized (Awaiting BI Verification)</option>
                  <option value="IN_PROCESS">In Process</option>
                  <option value="QUEUED">Queued</option>
                  <option value="FAILED">Failed (Quarantine / Re-sterilize)</option>
                </select>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50/70 rounded-2xl border border-slate-100">
                <div>
                  <p className="text-xs font-black text-[#0a1a30]">Biological Indicator Test</p>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5">Spore vial pass / fail check</p>
                </div>
                <button
                  type="button"
                  onClick={() => setUpdateForm({ ...updateForm, biologicalIndicatorPassed: !updateForm.biologicalIndicatorPassed })}
                  className={`px-4 py-2 text-xs font-black rounded-full transition ${
                    updateForm.biologicalIndicatorPassed ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                  }`}
                >
                  {updateForm.biologicalIndicatorPassed ? 'PASSED' : 'FAILED'}
                </button>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Quality Notes</label>
                <textarea
                  rows={3}
                  value={updateForm.notes}
                  onChange={(e) => setUpdateForm({ ...updateForm, notes: e.target.value })}
                  placeholder="Record chemical indicator strip result, sterility release stamp..."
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
                  className="px-8 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
                  style={{ backgroundColor: MAIN_COLOR }}
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
