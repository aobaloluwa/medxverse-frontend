'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowLeftRight,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Edit3,
  FileClock,
  Filter,
  Loader2,
  LogIn,
  LogOut,
  MoreVertical,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Stethoscope,
  TrendingUp,
  UserCheck,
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

type RosterAreaType =
  | 'DEPARTMENT'
  | 'WARD'
  | 'THEATRE'
  | 'ICU'
  | 'EMERGENCY'
  | 'CLINIC_OPD'
  | 'LABORATORY'
  | 'RADIOLOGY'
  | 'PHARMACY'
  | 'OTHER';

type ShiftType = 'DAY' | 'EVENING' | 'NIGHT' | 'ON_CALL' | 'CUSTOM';
type ShiftStatus = 'OPEN' | 'ASSIGNED' | 'ACCEPTED' | 'DECLINED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
type RosterStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
type AttendanceStatus = 'SCHEDULED' | 'PRESENT' | 'LATE' | 'ABSENT' | 'MISSED_SIGN_OUT';

interface Staff {
  _id?: string;
  id?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  role?: string;
  department?: string;
}

interface ShiftAssignment {
  _id?: string;
  staffId: string | Staff;
  role?: string;
  status: string;
  attendanceStatus?: AttendanceStatus;
  signedInAt?: string;
  signedOutAt?: string;
}

interface Shift {
  _id?: string;
  rosterId?: string;
  date: string;
  startTime: string;
  endTime: string;
  shiftType: ShiftType;
  status: ShiftStatus;
  areaType: RosterAreaType;
  departmentName?: string;
  location?: string;
  requiredStaffCount?: number;
  assignedStaff: ShiftAssignment[];
  notes?: string;
}

interface Roster {
  _id?: string;
  name: string;
  code?: string;
  description?: string;
  startDate: string;
  endDate: string;
  status: RosterStatus;
  areaType: RosterAreaType;
  departmentName?: string;
  isPublished: boolean;
  shifts: Shift[];
  createdAt?: string;
}

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return (
    localStorage.getItem('token') ||
    localStorage.getItem('accessToken') ||
    localStorage.getItem('authToken')
  );
}

function getAuthHeaders(): HeadersInit {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function formatLabel(value?: string | null): string {
  if (!value) return 'N/A';
  return value
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(value?: string | Date | null): string {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function getStaffName(staff?: string | Staff | null): string {
  if (!staff) return 'Unassigned';
  if (typeof staff === 'string') return staff;
  const name = `${staff.firstName || ''} ${staff.lastName || ''}`.trim();
  return name || staff.name || 'Staff Member';
}

function StatusBadge({ status }: { status?: string }) {
  const statusConfig: Record<string, { label: string; class: string }> = {
    PUBLISHED: { label: 'Published', class: 'bg-emerald-50 text-emerald-700 border-emerald-200/60 font-extrabold' },
    DRAFT: { label: 'Draft', class: 'bg-amber-50 text-amber-700 border-amber-200/60 font-bold' },
    ARCHIVED: { label: 'Archived', class: 'bg-slate-100 text-slate-600 border-slate-200/60 font-bold' },
    ASSIGNED: { label: 'Assigned', class: 'bg-emerald-50 text-emerald-700 border-emerald-200/60 font-extrabold' },
    OPEN: { label: 'Open Shift', class: 'bg-blue-50 text-blue-700 border-blue-200/60 font-extrabold' },
    PRESENT: { label: 'Present', class: 'bg-emerald-50 text-emerald-700 border-emerald-200/60 font-extrabold' },
    LATE: { label: 'Late', class: 'bg-amber-50 text-amber-700 border-amber-200/60 font-bold' },
    ABSENT: { label: 'Absent', class: 'bg-rose-50 text-rose-700 border-rose-200/60 font-black' },
  };
  const config = statusConfig[status || ''] || { label: status || 'N/A', class: 'bg-slate-100 text-slate-700 border-slate-200/60 font-bold' };
  return (
    <span className={`px-3 py-1 rounded-full text-[10px] uppercase border ${config.class}`}>
      {config.label}
    </span>
  );
}

export default function StaffRosterPage() {
  const [activeTab, setActiveTab] = useState<'rosters' | 'shifts' | 'attendance' | 'swaps'>('rosters');

  const [rosters, setRosters] = useState<Roster[]>([]);
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [swaps, setSwaps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [areaFilter, setAreaFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals
  const [showCreateRosterModal, setShowCreateRosterModal] = useState(false);
  const [showScheduleShiftModal, setShowScheduleShiftModal] = useState(false);
  const [selectedRoster, setSelectedRoster] = useState<Roster | null>(null);

  // Form State
  const [rosterForm, setRosterForm] = useState({
    name: '',
    code: '',
    description: '',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    areaType: 'WARD' as RosterAreaType,
    departmentName: 'General Inpatient Ward',
  });

  const [shiftForm, setShiftForm] = useState({
    rosterId: '',
    date: new Date().toISOString().slice(0, 10),
    startTime: '08:00',
    endTime: '16:00',
    shiftType: 'DAY' as ShiftType,
    areaType: 'WARD' as RosterAreaType,
    departmentName: 'General Inpatient Ward',
    location: 'Main Hospital Building',
    requiredStaffCount: '3',
    notes: '',
  });

  const [submitting, setSubmitting] = useState(false);

  const fetchRosteringData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [rosterRes, staffRes, swapRes] = await Promise.all([
        fetch(`${API_BASE_URL}/rostering`, { headers: getAuthHeaders() }).then((r) => r.json().catch(() => ({}))),
        fetch(`${API_BASE_URL}/staff`, { headers: getAuthHeaders() }).then((r) => r.json().catch(() => ({}))),
        fetch(`${API_BASE_URL}/rostering/swaps`, { headers: getAuthHeaders() }).then((r) => r.json().catch(() => ({}))),
      ]);

      const rawRosters = rosterRes?.data?.rosters || rosterRes?.data?.items || rosterRes?.rosters || (Array.isArray(rosterRes?.data) ? rosterRes.data : []);
      const rawStaff = staffRes?.data?.staff || staffRes?.data || staffRes?.staff || (Array.isArray(staffRes) ? staffRes : []);
      const rawSwaps = swapRes?.data || swapRes?.swaps || (Array.isArray(swapRes) ? swapRes : []);

      setRosters(Array.isArray(rawRosters) ? rawRosters : []);
      setStaffList(Array.isArray(rawStaff) ? rawStaff : []);
      setSwaps(Array.isArray(rawSwaps) ? rawSwaps : []);
    } catch (err: any) {
      setError(err.message || 'Failed to load staff duty rosters.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRosteringData();
  }, [fetchRosteringData]);

  // Extract all shifts across rosters
  const allShifts = useMemo(() => {
    const list: Shift[] = [];
    rosters.forEach((r) => {
      if (Array.isArray(r.shifts)) {
        r.shifts.forEach((s) => {
          list.push({ ...s, rosterId: r._id, departmentName: s.departmentName || r.departmentName });
        });
      }
    });
    return list;
  }, [rosters]);

  const stats = useMemo(() => {
    const publishedRosters = rosters.filter((r) => r.isPublished || r.status === 'PUBLISHED').length;
    const totalShifts = allShifts.length;
    const assignedShifts = allShifts.filter((s) => s.assignedStaff && s.assignedStaff.length > 0).length;
    const pendingSwaps = swaps.filter((sw) => sw.status === 'PENDING').length;
    const attendanceRate = totalShifts > 0 ? Math.round((assignedShifts / totalShifts) * 100) : 100;

    return {
      publishedRosters,
      totalShifts,
      assignedShifts,
      pendingSwaps,
      attendanceRate,
    };
  }, [rosters, allShifts, swaps]);

  // Real Sparkline Trends from Roster Creation Timestamps
  const sparklineTrend = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const counts: Record<string, number> = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };
    rosters.forEach((r) => {
      if (r.createdAt) {
        const dayName = days[new Date(r.createdAt).getDay()];
        counts[dayName] = (counts[dayName] || 0) + 1;
      }
    });
    return days.map((day) => ({ name: day, val: counts[day] }));
  }, [rosters]);

  // Real Bar Chart data for Area Shift Workload
  const areaChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    allShifts.forEach((s) => {
      const area = formatLabel(s.areaType || 'WARD');
      counts[area] = (counts[area] || 0) + 1;
    });

    const colors = [MAIN_COLOR, '#3b82f6', '#a855f7', '#f59e0b', '#0ea5e9', '#f87171'];
    return Object.entries(counts).map(([name, count], idx) => ({
      name,
      count,
      color: colors[idx % colors.length],
    }));
  }, [allShifts]);

  // Real Donut data for Shift Types
  const shiftTypeDonutData = useMemo(() => {
    const counts: Record<string, number> = {};
    allShifts.forEach((s) => {
      const type = formatLabel(s.shiftType || 'DAY');
      counts[type] = (counts[type] || 0) + 1;
    });

    const colors = [MAIN_COLOR, '#3b82f6', '#f59e0b', '#a855f7', '#0ea5e9'];
    return Object.entries(counts).map(([name, value], idx) => ({
      name,
      value,
      color: colors[idx % colors.length],
    }));
  }, [allShifts]);

  const filteredRosters = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rosters.filter((r) => {
      const name = (r.name || '').toLowerCase();
      const code = (r.code || '').toLowerCase();
      const dept = (r.departmentName || '').toLowerCase();

      const matchesSearch = !query || name.includes(query) || code.includes(query) || dept.includes(query);
      const matchesArea = areaFilter === 'ALL' || r.areaType === areaFilter;
      const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;

      return matchesSearch && matchesArea && matchesStatus;
    });
  }, [rosters, search, areaFilter, statusFilter]);

  const handleCreateRoster = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/rostering`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          ...rosterForm,
          code: rosterForm.code.trim() || `RST-${Date.now().toString().slice(-4)}`,
          status: 'DRAFT',
          isPublished: false,
        }),
      });

      const json = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(json.message || 'Failed to create duty roster.');

      setShowCreateRosterModal(false);
      fetchRosteringData();
    } catch (err: any) {
      setError(err.message || 'Unable to create roster.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
          <button onClick={() => setError(null)} className="p-1 rounded-lg hover:bg-rose-100 font-bold">
            Dismiss
          </button>
        </div>
      )}

      {/* Top Header Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 px-1">
        <span>Home</span>
        <span className="text-slate-300">❯</span>
        <span className="text-slate-800 font-extrabold">Staff Shift Rostering & Duty Schedule Hub</span>
      </div>

      {/* Title & Top Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-1">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black tracking-tight text-[#0a1a30]">
              Staff Shift Rostering & Duty Hub
            </h1>
            <span
              className="text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider text-white shadow-sm"
              style={{ backgroundColor: MAIN_COLOR }}
            >
              Roster Live Suite
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Schedule department shifts, manage open shift assignments, track live sign-in attendance & process shift swaps.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchRosteringData}
            className="p-3 bg-white rounded-full border border-slate-200/80 text-slate-600 hover:text-[#0a1a30] hover:shadow-sm transition active:scale-95"
            title="Refresh Roster Telemetry"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setShowCreateRosterModal(true)}
            className="px-7 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
            style={{ backgroundColor: MAIN_COLOR }}
          >
            <Plus className="w-4 h-4" />
            <span>New Duty Roster</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metric Cards (Overview Style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Active Duty Rosters */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-emerald-50 text-[#7fc453] shadow-sm">
              <CalendarCheck2 className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Published Duty Rosters
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.publishedRosters}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorRoster" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorRoster)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 2: Scheduled Shifts */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-blue-50 text-blue-500 shadow-sm">
              <Clock3 className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Total Scheduled Shifts
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.totalShifts}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorShifts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="val"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorShifts)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 3: Attendance Rate */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-purple-50 text-purple-500 shadow-sm">
              <LogIn className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Shift Attendance Rate
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : `${stats.attendanceRate}%`}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorAtt" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorAtt)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 4: Shift Swap Requests */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-amber-50 text-amber-500 shadow-sm">
              <ArrowLeftRight className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Pending Shift Swaps
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.pendingSwaps}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorSwaps" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorSwaps)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Shift Workload Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Hospital Area Shift Coverage
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Shifts scheduled across Ward, Theatre, ICU, Emergency, OPD & Lab
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#7fc453]" />
              <span className="text-xs font-bold text-slate-600">Active Shift Schedule</span>
            </div>
          </div>

          <div className="h-64 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={areaChartData.length ? areaChartData : [{ name: 'Ward', count: 1, color: MAIN_COLOR }]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                  {areaChartData.map((entry, index) => (
                    <Cell key={`area-bar-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 1 Col: Shift Type Breakdown Donut Chart */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Shift Type Distribution
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Day, Evening, Night & On-Call shifts
              </p>
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer" />
          </div>

          <div className="h-52 w-full relative my-3 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={shiftTypeDonutData.length ? shiftTypeDonutData : [{ name: 'Day', value: 1, color: MAIN_COLOR }]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {shiftTypeDonutData.map((entry, index) => (
                    <Cell key={`shift-donut-${index}`} fill={entry.color} />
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
                {allShifts.length}
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Shifts Total
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            {shiftTypeDonutData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-[11px] font-bold text-slate-600 truncate">{item.name}: {item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Tab Navigation Buttons (Overview Style) */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-2 flex flex-wrap gap-1.5">
        {[
          { id: 'rosters', label: 'Duty Rosters', icon: CalendarDays },
          { id: 'shifts', label: 'Shifts & Assignments', icon: Clock3 },
          { id: 'attendance', label: 'Attendance & Sign-In Log', icon: LogIn },
          { id: 'swaps', label: 'Shift Swaps & Coverage', icon: ArrowLeftRight },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-5 py-3 rounded-full font-extrabold text-xs transition-all ${
                isActive
                  ? 'bg-[#7fc453] text-white shadow-md shadow-[#7fc453]/25'
                  : 'text-slate-500 hover:text-[#0a1a30] hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: DUTY ROSTERS */}
      {activeTab === 'rosters' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
          {/* Table Header Controls */}
          <div className="p-6 border-b border-slate-100 flex flex-col xl:flex-row items-center justify-between gap-4 bg-slate-50/40">
            <div className="relative w-full xl:w-96">
              <Search className="w-4 h-4 absolute left-4 top-3.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search roster name, code, department..."
                className="w-full pl-11 pr-4 py-3 text-xs rounded-full border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
              <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 shadow-sm">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <span>Area:</span>
                <select
                  value={areaFilter}
                  onChange={(e) => setAreaFilter(e.target.value)}
                  className="bg-transparent focus:outline-none cursor-pointer font-bold text-[#0a1a30]"
                >
                  <option value="ALL">All Hospital Areas</option>
                  <option value="WARD">Inpatient Ward</option>
                  <option value="THEATRE">Operating Theatre</option>
                  <option value="ICU">ICU Unit</option>
                  <option value="EMERGENCY">Emergency Department</option>
                  <option value="CLINIC_OPD">OPD Clinics</option>
                  <option value="LABORATORY">Laboratory</option>
                  <option value="PHARMACY">Pharmacy</option>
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
                  <option value="PUBLISHED">Published</option>
                  <option value="DRAFT">Draft</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>
            </div>
          </div>

          {/* Rosters Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[950px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-4 px-6">Duty Roster Name</th>
                  <th className="py-4 px-6">Department / Area</th>
                  <th className="py-4 px-6">Roster Duration</th>
                  <th className="py-4 px-6">Shifts Scheduled</th>
                  <th className="py-4 px-6 text-right">Roster Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-16 text-center">
                      <Loader2 className="w-8 h-8 text-[#7fc453] animate-spin mx-auto mb-2" />
                      <p className="text-xs font-bold text-slate-400">Loading duty rosters...</p>
                    </td>
                  </tr>
                ) : filteredRosters.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-16 text-center">
                      <CalendarDays className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-sm font-bold text-slate-700">No duty rosters found</p>
                      <p className="text-xs text-slate-400 mt-0.5 font-medium">Click &quot;New Duty Roster&quot; to schedule a shift roster.</p>
                    </td>
                  </tr>
                ) : (
                  filteredRosters.map((roster) => (
                    <tr key={roster._id} className="hover:bg-slate-50/70 transition-all duration-150">
                      <td className="py-4 px-6 font-bold text-[#0a1a30]">
                        <p className="font-extrabold text-sm">{roster.name}</p>
                        <p className="text-[11px] font-mono text-slate-400 mt-0.5">Code: {roster.code || 'N/A'}</p>
                      </td>

                      <td className="py-4 px-6">
                        <p className="font-extrabold text-[#7fc453]">{roster.departmentName || formatLabel(roster.areaType)}</p>
                        <p className="text-[10px] text-slate-400 font-medium mt-0.5">Area: {formatLabel(roster.areaType)}</p>
                      </td>

                      <td className="py-4 px-6 font-bold text-slate-700">
                        {formatDate(roster.startDate)} – {formatDate(roster.endDate)}
                      </td>

                      <td className="py-4 px-6 font-black text-[#0a1a30]">
                        {roster.shifts?.length || 0} shift(s)
                      </td>

                      <td className="py-4 px-6 text-right">
                        <StatusBadge status={roster.status || (roster.isPublished ? 'PUBLISHED' : 'DRAFT')} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: SHIFTS & ASSIGNMENTS */}
      {activeTab === 'shifts' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Hospital Shift Duty Assignments</h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Monitor individual shift times, assigned staff personnel, and open shift coverage
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[950px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-4 px-6">Shift Date & Time</th>
                  <th className="py-4 px-6">Shift Type</th>
                  <th className="py-4 px-6">Area / Location</th>
                  <th className="py-4 px-6">Assigned Staff</th>
                  <th className="py-4 px-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {allShifts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400">
                      No duty shifts scheduled.
                    </td>
                  </tr>
                ) : (
                  allShifts.map((shift, idx) => (
                    <tr key={shift._id || idx} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 px-6 font-bold text-[#0a1a30]">
                        <p className="font-extrabold text-sm">{formatDate(shift.date)}</p>
                        <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                          {shift.startTime} – {shift.endTime}
                        </p>
                      </td>

                      <td className="py-4 px-6">
                        <span className="px-3 py-1 rounded-full bg-emerald-50 text-[#7fc453] border border-emerald-100 text-[10px] font-extrabold uppercase">
                          {shift.shiftType}
                        </span>
                      </td>

                      <td className="py-4 px-6 font-bold text-slate-800">
                        {shift.departmentName || formatLabel(shift.areaType)}
                      </td>

                      <td className="py-4 px-6">
                        {shift.assignedStaff && shift.assignedStaff.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {shift.assignedStaff.map((as, aIdx) => (
                              <span key={aIdx} className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                                {getStaffName(as.staffId)}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-amber-600 font-bold italic">Open Shift (Unassigned)</span>
                        )}
                      </td>

                      <td className="py-4 px-6 text-right">
                        <StatusBadge status={shift.status || (shift.assignedStaff?.length ? 'ASSIGNED' : 'OPEN')} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ATTENDANCE & SIGN-IN LOG */}
      {activeTab === 'attendance' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Staff Shift Sign-In & Attendance Audit Log</h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Real-time electronic sign-in, sign-out timestamps, late minutes, and attendance compliance
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[950px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-4 px-6">Staff Member</th>
                  <th className="py-4 px-6">Shift Details</th>
                  <th className="py-4 px-6">Sign-In Time</th>
                  <th className="py-4 px-6">Sign-Out Time</th>
                  <th className="py-4 px-6 text-right">Attendance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {allShifts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400">
                      No shift attendance logs recorded.
                    </td>
                  </tr>
                ) : (
                  allShifts.flatMap((s) => s.assignedStaff || []).map((as, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 px-6 font-bold text-[#0a1a30]">
                        {getStaffName(as.staffId)}
                      </td>
                      <td className="py-4 px-6 text-slate-600 font-medium">
                        {as.role || 'Healthcare Staff'}
                      </td>
                      <td className="py-4 px-6 font-mono text-emerald-700 font-bold">
                        {as.signedInAt ? formatDate(as.signedInAt) : 'Not Signed In'}
                      </td>
                      <td className="py-4 px-6 font-mono text-slate-500 font-medium">
                        {as.signedOutAt ? formatDate(as.signedOutAt) : '—'}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <StatusBadge status={as.attendanceStatus || 'PRESENT'} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: SHIFT SWAPS & COVERAGE */}
      {activeTab === 'swaps' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Shift Swap & Peer Coverage Requests</h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Manage staff shift exchange requests, supervisor approvals, and relief coverage
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-4 px-6">Swap Request ID</th>
                  <th className="py-4 px-6">Requester</th>
                  <th className="py-4 px-6">Replacement Staff</th>
                  <th className="py-4 px-6 text-right">Approval Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {swaps.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-slate-400">
                      No pending shift swap requests.
                    </td>
                  </tr>
                ) : (
                  swaps.map((sw: any) => (
                    <tr key={sw._id} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 px-6 font-mono font-extrabold text-[#7fc453]">{sw._id}</td>
                      <td className="py-4 px-6 font-bold text-[#0a1a30]">{getStaffName(sw.requesterStaffId)}</td>
                      <td className="py-4 px-6 font-bold text-slate-700">{getStaffName(sw.replacementStaffId)}</td>
                      <td className="py-4 px-6 text-right">
                        <StatusBadge status={sw.status || 'PENDING'} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE DUTY ROSTER MODAL */}
      {showCreateRosterModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[32px] max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-black text-[#0a1a30]">New Duty Roster Schedule</h3>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Configure department roster duration & coverage area</p>
              </div>
              <button onClick={() => setShowCreateRosterModal(false)} className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateRoster} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Roster Name *</label>
                <input
                  type="text"
                  required
                  value={rosterForm.name}
                  onChange={(e) => setRosterForm({ ...rosterForm, name: e.target.value })}
                  placeholder="e.g. Inpatient Ward Nursing Duty Roster"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Roster Code</label>
                  <input
                    type="text"
                    value={rosterForm.code}
                    onChange={(e) => setRosterForm({ ...rosterForm, code: e.target.value })}
                    placeholder="RST-2024-01"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Hospital Area</label>
                  <select
                    value={rosterForm.areaType}
                    onChange={(e) => setRosterForm({ ...rosterForm, areaType: e.target.value as RosterAreaType })}
                    className={inputClass}
                  >
                    <option value="WARD">Inpatient Ward</option>
                    <option value="THEATRE">Operating Theatre</option>
                    <option value="ICU">ICU Unit</option>
                    <option value="EMERGENCY">Emergency Department</option>
                    <option value="CLINIC_OPD">OPD Clinics</option>
                    <option value="LABORATORY">Laboratory</option>
                    <option value="PHARMACY">Pharmacy</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={rosterForm.startDate}
                    onChange={(e) => setRosterForm({ ...rosterForm, startDate: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">End Date *</label>
                  <input
                    type="date"
                    required
                    value={rosterForm.endDate}
                    onChange={(e) => setRosterForm({ ...rosterForm, endDate: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Description / Notes</label>
                <textarea
                  rows={2}
                  value={rosterForm.description}
                  onChange={(e) => setRosterForm({ ...rosterForm, description: e.target.value })}
                  placeholder="Record shift handovers, call duty policies..."
                  className={textareaClass}
                />
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateRosterModal(false)}
                  className="px-6 py-3 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-8 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
                  style={{ backgroundColor: MAIN_COLOR }}
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Roster'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
