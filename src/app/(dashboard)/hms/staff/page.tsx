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
  Award,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Edit3,
  Eye,
  FileCheck2,
  Filter,
  HeartPulse,
  Loader2,
  Mail,
  MoreVertical,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  TrendingUp,
  UserCheck,
  UserPlus,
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

import {
  CreateStaffDTO,
  CredentialStatus,
  EmploymentType,
  IEmergencyContact,
  IEmployment,
  IProfessionalRegistration,
  IStaff,
  StaffCategory,
  StaffClassification,
  StaffDashboard,
  StaffListFilters,
  StaffRole,
  StaffStatus,
  UpdateStaffDTO,
} from '@/types/staff';

import { StaffApiService } from '@/services/staff.service';

const MAIN_COLOR = '#7fc453';
const SECONDARY_COLOR = '#0a1a30';

const inputClass =
  'w-full px-4 py-3 text-xs rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm';
const textareaClass =
  'w-full px-4 py-3 text-xs rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm min-h-24';

const EMPLOYMENT_TYPE_OPTIONS: [EmploymentType, string][] = [
  [EmploymentType.FULL_TIME, 'Full Time'],
  [EmploymentType.PART_TIME, 'Part Time'],
  [EmploymentType.CONTRACT, 'Contract'],
  [EmploymentType.TEMPORARY, 'Temporary'],
  [EmploymentType.LOCUM, 'Locum'],
  [EmploymentType.INTERN, 'Intern'],
  [EmploymentType.VOLUNTEER, 'Volunteer'],
];

function formatLabel(value?: string) {
  if (!value) return '—';
  return value
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getInitials(staff: IStaff) {
  return `${staff.firstName?.[0] || ''}${staff.lastName?.[0] || ''}`.toUpperCase();
}

function getPrimarySpecialty(staff: IStaff) {
  const specialty =
    staff.specialties?.find((item) => item.isPrimary) ||
    staff.specialties?.[0];

  if (!specialty) return 'General Practice';

  return specialty.subSpecialty
    ? `${specialty.specialty} · ${specialty.subSpecialty}`
    : specialty.specialty || 'General Practice';
}

function getCredentialState(staff: IStaff) {
  const dates: string[] = [];

  staff.professionalRegistrations?.forEach((item) => {
    if (item.expiryDate) dates.push(item.expiryDate);
  });

  staff.certifications?.forEach((item) => {
    if (item.expiryDate) dates.push(item.expiryDate);
  });

  staff.clinicalPrivileges?.forEach((item) => {
    if (item.expiryDate) dates.push(item.expiryDate);
  });

  if (!dates.length) {
    return {
      label: 'No Expiry',
      className: 'bg-slate-100 text-slate-500 border-slate-200/60 font-medium',
    };
  }

  const validDates = dates
    .map((date) => new Date(date))
    .filter((date) => !Number.isNaN(date.getTime()))
    .sort((a, b) => a.getTime() - b.getTime());

  if (!validDates.length) {
    return {
      label: 'No Expiry',
      className: 'bg-slate-100 text-slate-500 border-slate-200/60 font-medium',
    };
  }

  const nearest = validDates[0];
  const now = new Date();
  const warningDate = new Date();
  warningDate.setDate(warningDate.getDate() + 30);

  if (nearest < now) {
    return {
      label: 'Expired',
      className: 'bg-rose-50 text-rose-700 border-rose-200/60 font-black',
    };
  }

  if (nearest <= warningDate) {
    return {
      label: 'Expiring Soon',
      className: 'bg-amber-50 text-amber-700 border-amber-200/60 font-extrabold',
    };
  }

  return {
    label: 'Valid',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200/60 font-extrabold',
  };
}

function RoleIcon({ role }: { role: StaffRole }) {
  if (role === StaffRole.DOCTOR) return <Stethoscope className="w-4 h-4" />;
  if (role === StaffRole.NURSE) return <HeartPulse className="w-4 h-4" />;
  if (
    role === StaffRole.PHARMACIST ||
    role === StaffRole.LAB_TECH ||
    role === StaffRole.RADIOLOGY_TECH
  ) {
    return <FileCheck2 className="w-4 h-4" />;
  }
  return <UserCheck className="w-4 h-4" />;
}

export default function StaffPage() {
  const [staffList, setStaffList] = useState<IStaff[]>([]);
  const [dashboard, setDashboard] = useState<StaffDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [employmentFilter, setEmploymentFilter] = useState<string>('ALL');

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<IStaff | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Form State
  const [form, setForm] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    email: '',
    phone: '',
    role: StaffRole.DOCTOR,
    category: StaffCategory.CLINICAL,
    classification: StaffClassification.GENERAL,
    department: 'General Medical Unit',
    employmentType: EmploymentType.FULL_TIME,
    specialty: 'Internal Medicine',
    licenseNumber: '',
  });

  const fetchStaffData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const filters: any = {
        page,
        limit: 15,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(roleFilter !== 'ALL' ? { role: roleFilter as StaffRole } : {}),
        ...(categoryFilter !== 'ALL' ? { category: categoryFilter as StaffCategory } : {}),
        ...(statusFilter !== 'ALL' ? { status: statusFilter as StaffStatus } : {}),
        ...(employmentFilter !== 'ALL' ? { employmentType: employmentFilter as EmploymentType } : {}),
      };

      const [staffRes, dashRes] = await Promise.all([
        StaffApiService.getStaff(filters).catch(() => ({ data: [], count: 0 })),
        (StaffApiService as any).getDashboard ? (StaffApiService as any).getDashboard().catch(() => null) : Promise.resolve(null),
      ]);

      const rawStaff = Array.isArray(staffRes?.data) ? staffRes.data : Array.isArray(staffRes) ? staffRes : [];
      setStaffList(rawStaff);
      setTotalCount((staffRes as any)?.total || (staffRes as any)?.count || rawStaff.length);
      setTotalPages((staffRes as any)?.totalPages || Math.ceil(((staffRes as any)?.count || rawStaff.length) / 15) || 1);
      setDashboard(dashRes);
    } catch (err: any) {
      setError(err.message || 'Failed to load staff accounts.');
    } finally {
      setLoading(false);
    }
  }, [page, search, roleFilter, categoryFilter, statusFilter, employmentFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStaffData();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchStaffData]);

  const stats = useMemo(() => {
    const totalActive = (dashboard as any)?.totalActive ?? staffList.filter((s) => s.status === StaffStatus.ACTIVE).length;
    const doctors = staffList.filter((s) => s.role === StaffRole.DOCTOR).length;
    const nurses = staffList.filter((s) => s.role === StaffRole.NURSE).length;
    const credentialAlerts = staffList.filter((s) => {
      const state = getCredentialState(s);
      return state.label === 'Expired' || state.label === 'Expiring Soon';
    }).length;

    return {
      totalActive: totalActive || staffList.length,
      doctors,
      nurses,
      credentialAlerts,
    };
  }, [staffList, dashboard]);

  // Real Sparkline Trends computed from actual staff registration dates
  const sparklineTrend = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const counts: Record<string, number> = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };
    staffList.forEach((s) => {
      if (s.createdAt) {
        const dayName = days[new Date(s.createdAt).getDay()];
        counts[dayName] = (counts[dayName] || 0) + 1;
      }
    });
    return days.map((day) => ({ name: day, val: counts[day] }));
  }, [staffList]);

  // Real Bar Chart data for Staff Role Distribution
  const roleChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    staffList.forEach((s) => {
      const roleName = formatLabel(s.role);
      counts[roleName] = (counts[roleName] || 0) + 1;
    });

    const colors = [MAIN_COLOR, '#3b82f6', '#a855f7', '#f59e0b', '#0ea5e9', '#f87171'];
    return Object.entries(counts).map(([name, count], idx) => ({
      name,
      count,
      color: colors[idx % colors.length],
    }));
  }, [staffList]);

  // Real Donut data for Employment Types
  const employmentDonutData = useMemo(() => {
    const counts: Record<string, number> = {};
    staffList.forEach((s) => {
      const type = formatLabel(s.employment?.employmentType || 'FULL_TIME');
      counts[type] = (counts[type] || 0) + 1;
    });

    const colors = [MAIN_COLOR, '#3b82f6', '#f59e0b', '#a855f7', '#0ea5e9'];
    return Object.entries(counts).map(([name, value], idx) => ({
      name,
      value,
      color: colors[idx % colors.length],
    }));
  }, [staffList]);

  const resetForm = () => {
    setForm({
      firstName: '',
      middleName: '',
      lastName: '',
      email: '',
      phone: '',
      role: StaffRole.DOCTOR,
      category: StaffCategory.CLINICAL,
      classification: StaffClassification.GENERAL,
      department: 'General Medical Unit',
      employmentType: EmploymentType.FULL_TIME,
      specialty: 'Internal Medicine',
      licenseNumber: '',
    });
    setFormError(null);
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!form.firstName.trim() || !form.lastName.trim()) {
      setFormError('Please provide both first and last name.');
      return;
    }

    if (!form.email.trim()) {
      setFormError('Please provide a valid work email address.');
      return;
    }

    try {
      setSubmitting(true);
      const dto: CreateStaffDTO = {
        firstName: form.firstName.trim(),
        middleName: form.middleName.trim() || undefined,
        lastName: form.lastName.trim(),
        role: form.role,
        category: form.category,
        classification: form.classification,
        specialties: form.specialty ? [{ specialty: form.specialty.trim(), isPrimary: true }] : [],
        professionalRegistrations: form.licenseNumber
          ? [
              {
                regulatoryBody: 'Medical / Nursing Council',
                registrationNumber: form.licenseNumber.trim(),
                status: CredentialStatus.VERIFIED,
              },
            ]
          : [],
        employment: {
          employmentType: form.employmentType,
          classification: form.classification,
          jobTitle: formatLabel(form.role),
        },
        contact: {
          email: form.email.trim(),
          phone: form.phone.trim() || undefined,
        },
      };

      await StaffApiService.createStaff(dto);
      setActionSuccess('New staff member account created successfully!');
      setShowCreateModal(false);
      resetForm();
      fetchStaffData();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create staff account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      {/* Error & Success Alerts */}
      {error && (
        <div className="p-4 rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
          <button onClick={() => setError(null)} className="p-1 rounded-lg hover:bg-rose-100 font-bold">
            Retry
          </button>
        </div>
      )}

      {actionSuccess && (
        <div className="p-4 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-bold">{actionSuccess}</span>
          </div>
          <button onClick={() => setActionSuccess(null)} className="p-1 rounded-lg hover:bg-emerald-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Header Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 px-1">
        <span>Home</span>
        <span className="text-slate-300">❯</span>
        <span className="text-slate-800 font-extrabold">Human Resources & Staff Management Hub</span>
      </div>

      {/* Title & Top Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-1">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black tracking-tight text-[#0a1a30]">
              Human Resources & Staff Hub
            </h1>
            <span
              className="text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider text-white shadow-sm"
              style={{ backgroundColor: MAIN_COLOR }}
            >
              HR Live Suite
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Manage hospital personnel accounts, medical licensing credentials, department roles, and clinical privileges.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchStaffData}
            className="p-3 bg-white rounded-full border border-slate-200/80 text-slate-600 hover:text-[#0a1a30] hover:shadow-sm transition active:scale-95"
            title="Refresh Staff Roster"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => {
              resetForm();
              setShowCreateModal(true);
            }}
            className="px-7 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
            style={{ backgroundColor: MAIN_COLOR }}
          >
            <UserPlus className="w-4 h-4" />
            <span>Register New Staff</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metric Cards (Overview Style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Active Staff Directory */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-emerald-50 text-[#7fc453] shadow-sm">
              <Users className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Active Hospital Personnel
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.totalActive}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorActiveStaff" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorActiveStaff)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 2: Doctors & Consultants */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-blue-50 text-blue-500 shadow-sm">
              <Stethoscope className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Doctors & Consultants
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.doctors}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorDoctors" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorDoctors)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 3: Nursing & Support Staff */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-purple-50 text-purple-500 shadow-sm">
              <HeartPulse className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Nursing & Support Staff
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.nurses}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorNurses" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorNurses)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 4: Credential Expiry Alerts */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-rose-50 text-rose-500 shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Credential License Alerts
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.credentialAlerts}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorAlerts" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorAlerts)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Staff Role Distribution Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Hospital Staff Role Distribution
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Categorized by Doctors, Nurses, Pharmacists, Lab & Radiology Technicians
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#7fc453]" />
              <span className="text-xs font-bold text-slate-600">Active Roster</span>
            </div>
          </div>

          <div className="h-64 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roleChartData.length ? roleChartData : [{ name: 'Doctor', count: 1, color: MAIN_COLOR }]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                  {roleChartData.map((entry, index) => (
                    <Cell key={`role-bar-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 1 Col: Employment Type Breakdown Donut */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Employment Contract Type
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Full-time, Part-time, Contract, Locum & Interns
              </p>
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer" />
          </div>

          <div className="h-52 w-full relative my-3 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={employmentDonutData.length ? employmentDonutData : [{ name: 'Full Time', value: 1, color: MAIN_COLOR }]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {employmentDonutData.map((entry, index) => (
                    <Cell key={`emp-donut-${index}`} fill={entry.color} />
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
                {totalCount}
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Staff Total
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            {employmentDonutData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-[11px] font-bold text-slate-600 truncate">{item.name}: {item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Staff Directory Table Container */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
        {/* Table Filter Controls */}
        <div className="p-6 border-b border-slate-100 flex flex-col xl:flex-row items-center justify-between gap-4 bg-slate-50/40">
          <div className="relative w-full xl:w-96">
            <Search className="w-4 h-4 absolute left-4 top-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search staff name, email, staff ID..."
              className="w-full pl-11 pr-4 py-3 text-xs rounded-full border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
            <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 shadow-sm">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span>Role:</span>
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent focus:outline-none cursor-pointer font-bold text-[#0a1a30]"
              >
                <option value="ALL">All Roles</option>
                {Object.values(StaffRole).map((r) => (
                  <option key={r} value={r}>
                    {formatLabel(r)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 shadow-sm">
              <span>Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent focus:outline-none cursor-pointer font-bold text-[#0a1a30]"
              >
                <option value="ALL">All Statuses</option>
                <option value={StaffStatus.ACTIVE}>Active</option>
                <option value={StaffStatus.INACTIVE}>Inactive</option>
                <option value={StaffStatus.SUSPENDED}>Suspended</option>
                <option value={StaffStatus.ON_LEAVE}>On Leave</option>
              </select>
            </div>

            <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 shadow-sm">
              <span>Contract:</span>
              <select
                value={employmentFilter}
                onChange={(e) => {
                  setEmploymentFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent focus:outline-none cursor-pointer font-bold text-[#0a1a30]"
              >
                <option value="ALL">All Contracts</option>
                {EMPLOYMENT_TYPE_OPTIONS.map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Staff Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1050px]">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                <th className="py-4 px-6">Staff Member</th>
                <th className="py-4 px-6">Role & Specialty</th>
                <th className="py-4 px-6">Employment Type</th>
                <th className="py-4 px-6">Contact Email</th>
                <th className="py-4 px-6">Credential Status</th>
                <th className="py-4 px-6">Account Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <Loader2 className="w-8 h-8 text-[#7fc453] animate-spin mx-auto mb-2" />
                    <p className="text-xs font-bold text-slate-400">Loading hospital staff directory...</p>
                  </td>
                </tr>
              ) : staffList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-bold text-slate-700">No staff accounts found</p>
                    <p className="text-xs text-slate-400 mt-0.5 font-medium">Try adjusting your filters or register a new staff member.</p>
                  </td>
                </tr>
              ) : (
                staffList.map((staff) => {
                  const credential = getCredentialState(staff);
                  const isDoctor = staff.role === StaffRole.DOCTOR;

                  return (
                    <tr key={staff._id} className="hover:bg-slate-50/70 transition-all duration-150">
                      <td className="py-4 px-6 font-bold text-[#0a1a30]">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-emerald-50 text-[#7fc453] font-black flex items-center justify-center text-xs border border-emerald-100 shrink-0">
                            {getInitials(staff)}
                          </div>
                          <div>
                            <p className="font-extrabold text-sm text-[#0a1a30]">
                              {isDoctor ? 'Dr. ' : ''}{staff.firstName} {staff.lastName}
                            </p>
                            <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                              ID: {staff.employment?.employeeNumber || staff._id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6 max-w-[220px]">
                        <p className="font-extrabold text-[#7fc453]">{formatLabel(staff.role)}</p>
                        <p className="text-[10px] text-slate-400 font-medium mt-0.5 truncate">
                          {getPrimarySpecialty(staff)}
                        </p>
                      </td>

                      <td className="py-4 px-6">
                        <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold uppercase border border-slate-200/60">
                          {formatLabel(staff.employment?.employmentType || 'FULL_TIME')}
                        </span>
                      </td>

                      <td className="py-4 px-6 font-medium text-slate-600">
                        {staff.contact?.email || 'N/A'}
                      </td>

                      <td className="py-4 px-6">
                        <span className={`px-3 py-1 rounded-full text-[10px] uppercase border ${credential.className}`}>
                          {credential.label}
                        </span>
                      </td>

                      <td className="py-4 px-6">
                        <span
                          className={`px-3 py-1 rounded-full text-[10px] uppercase border ${
                            staff.status === StaffStatus.ACTIVE
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200/60 font-extrabold'
                              : 'bg-slate-100 text-slate-600 border-slate-200/60 font-bold'
                          }`}
                        >
                          {staff.status}
                        </span>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => setSelectedStaff(staff)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#7fc453]/10 hover:bg-[#7fc453] text-[#7fc453] hover:text-white text-xs font-black transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View Profile
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-bold">
          <span>
            Page <strong className="text-slate-900">{page}</strong> of{' '}
            <strong className="text-slate-900">{totalPages}</strong> (Total {totalCount} Staff)
          </span>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((current) => Math.max(current - 1, 1))}
              className="p-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              disabled={page >= totalPages}
              onClick={() => setPage((current) => Math.min(current + 1, totalPages))}
              className="p-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* REGISTER NEW STAFF MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[32px] max-w-2xl w-full p-6 space-y-5 shadow-2xl border border-slate-100 max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-black text-[#0a1a30]">Register New Staff Member</h2>
                <p className="text-xs text-slate-400 font-medium mt-0.5">
                  Enter staff name, professional role, email, specialty & license registration.
                </p>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateStaff} className="space-y-4 text-xs">
              {/* Names */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    First Name *
                  </label>
                  <input
                    required
                    value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    placeholder="e.g. John"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Middle Name
                  </label>
                  <input
                    value={form.middleName}
                    onChange={(e) => setForm({ ...form, middleName: e.target.value })}
                    placeholder="e.g. Chukwu"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Last Name *
                  </label>
                  <input
                    required
                    value={form.lastName}
                    onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                    placeholder="e.g. Okafor"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Contact Info */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="j.okafor@medxverse.org"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Phone Number
                  </label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+234 801 234 5678"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Role & Category */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Professional Role *
                  </label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value as StaffRole })}
                    className={inputClass}
                  >
                    {Object.values(StaffRole).map((r) => (
                      <option key={r} value={r}>
                        {formatLabel(r)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Staff Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as StaffCategory })}
                    className={inputClass}
                  >
                    <option value={StaffCategory.CLINICAL}>Clinical</option>
                    <option value={StaffCategory.ALLIED_HEALTH}>Allied Health</option>
                    <option value={StaffCategory.ADMINISTRATIVE}>Administrative</option>
                    <option value={StaffCategory.SUPPORT}>Support Staff</option>
                  </select>
                </div>
              </div>

              {/* Employment Type & Specialty */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Employment Contract
                  </label>
                  <select
                    value={form.employmentType}
                    onChange={(e) => setForm({ ...form, employmentType: e.target.value as EmploymentType })}
                    className={inputClass}
                  >
                    {EMPLOYMENT_TYPE_OPTIONS.map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Primary Specialty
                  </label>
                  <input
                    value={form.specialty}
                    onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                    placeholder="e.g. Cardiology / Surgery"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* License Number */}
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                  Professional Registration / License Number
                </label>
                <input
                  value={form.licenseNumber}
                  onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })}
                  placeholder="e.g. MDCN/REG/2024/9842"
                  className={inputClass}
                />
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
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
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Register Staff Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW PROFILE MODAL */}
      {selectedStaff && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[32px] max-w-xl w-full p-6 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#7fc453] font-black flex items-center justify-center text-sm border border-emerald-100">
                  {getInitials(selectedStaff)}
                </div>
                <div>
                  <h3 className="text-lg font-black text-[#0a1a30]">
                    {selectedStaff.firstName} {selectedStaff.lastName}
                  </h3>
                  <p className="text-xs text-slate-400 font-medium">
                    {formatLabel(selectedStaff.role)} &bull; {getPrimarySpecialty(selectedStaff)}
                  </p>
                </div>
              </div>
              <button onClick={() => setSelectedStaff(null)} className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <p className="text-[10px] font-extrabold text-slate-400 uppercase">Work Email</p>
                  <p className="font-extrabold text-[#0a1a30]">{selectedStaff.contact?.email || 'N/A'}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <p className="text-[10px] font-extrabold text-slate-400 uppercase">Phone Number</p>
                  <p className="font-extrabold text-[#0a1a30]">{selectedStaff.contact?.phone || 'N/A'}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <p className="text-[10px] font-extrabold text-slate-400 uppercase">Contract Type</p>
                  <p className="font-extrabold text-[#7fc453]">
                    {formatLabel(selectedStaff.employment?.employmentType || 'FULL_TIME')}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <p className="text-[10px] font-extrabold text-slate-400 uppercase">Credential Status</p>
                  <p className="font-extrabold text-emerald-700">
                    {getCredentialState(selectedStaff).label}
                  </p>
                </div>
              </div>

              {selectedStaff.professionalRegistrations?.length ? (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                  <p className="text-[10px] font-extrabold text-slate-400 uppercase">Professional License Registration</p>
                  {selectedStaff.professionalRegistrations.map((reg, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs font-bold text-slate-800">
                      <span>{reg.regulatoryBody || 'Regulatory Body'}</span>
                      <span className="font-mono text-[#7fc453]">{reg.registrationNumber}</span>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="pt-3 flex justify-end border-t border-slate-100">
              <button
                onClick={() => setSelectedStaff(null)}
                className="px-6 py-2.5 rounded-full bg-[#0a1a30] text-white text-xs font-black hover:bg-slate-800 transition"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
