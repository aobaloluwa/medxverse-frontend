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
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CreditCard,
  DollarSign,
  Eye,
  FileText,
  Filter,
  ImageIcon,
  Loader2,
  MoreVertical,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Stethoscope,
  TrendingUp,
  UserRound,
  Users,
  X,
  Check,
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
  AssignmentRole,
  ExaminationQueueStatus,
  ImagingModality,
  PriorityLevel,
  RadiologyOrder,
  RadiologyOrderStatus,
} from '@/types/radiology';

import {
  RadiologyApiService,
} from '@/services/radiology.service';

import {
  PatientApiService,
} from '@/services/patient.service';

import type { IPatient } from '@/types/patient';

const DEFAULT_HOST = 'https://medxverse-backend.onrender.com';
const RAW_API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  DEFAULT_HOST
).trim().replace(/\/+$/, '');

const MAIN_COLOR = '#7fc453';
const SECONDARY_COLOR = '#0a1a30';

const RADIOLOGY_API_URL = `${RAW_API_BASE_URL}/api/v1/radiology`;

const inputClass =
  'w-full px-4 py-3 text-xs rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm';
const textareaClass =
  'w-full px-4 py-3 text-xs rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm min-h-24';

async function fetchRadiologyApi(endpoint = '') {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 30000);
  try {
    const token =
      localStorage.getItem('token') ||
      localStorage.getItem('accessToken') ||
      localStorage.getItem('authToken');

    const response = await fetch(`${RADIOLOGY_API_URL}${endpoint}`, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    const json = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(
        json?.message ||
          json?.error ||
          `Radiology request failed (${response.status})`
      );
    }

    return json;
  } catch (error: any) {
    if (error?.name === 'AbortError') {
      throw new Error('Radiology request timed out. Please check backend connection.');
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}

interface Staff {
  _id: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  department?: string;
}

interface RadiologyPricingCatalogue {
  _id: string;
  code?: string;
  name?: string;
  planName?: string;
  category?: string;
  departmentName?: string;
  price: number;
  currency?: string;
  version?: number;
  effectiveFrom?: string;
  effectiveTo?: string | null;
  description?: string;
  isActive?: boolean;
}

const STATUS_CONFIG: Record<
  RadiologyOrderStatus,
  { label: string; className: string }
> = {
  [RadiologyOrderStatus.REQUESTED]: {
    label: 'Requested',
    className: 'bg-blue-50 text-blue-700 border-blue-200/60 font-extrabold',
  },
  [RadiologyOrderStatus.SCHEDULED]: {
    label: 'Scheduled',
    className: 'bg-indigo-50 text-indigo-700 border-indigo-200/60 font-extrabold',
  },
  [RadiologyOrderStatus.PATIENT_ARRIVED]: {
    label: 'Patient Arrived',
    className: 'bg-cyan-50 text-cyan-700 border-cyan-200/60 font-extrabold',
  },
  [RadiologyOrderStatus.PREPARING]: {
    label: 'Preparing',
    className: 'bg-amber-50 text-amber-700 border-amber-200/60 font-extrabold',
  },
  [RadiologyOrderStatus.READY_FOR_EXAM]: {
    label: 'Ready',
    className: 'bg-teal-50 text-teal-700 border-teal-200/60 font-extrabold',
  },
  [RadiologyOrderStatus.IN_PROGRESS]: {
    label: 'In Progress',
    className: 'bg-purple-50 text-purple-700 border-purple-200/60 font-extrabold',
  },
  [RadiologyOrderStatus.IMAGE_ACQUISITION_COMPLETE]: {
    label: 'Images Complete',
    className: 'bg-cyan-50 text-cyan-700 border-cyan-200/60 font-extrabold',
  },
  [RadiologyOrderStatus.REPORTING]: {
    label: 'Reporting',
    className: 'bg-orange-50 text-orange-700 border-orange-200/60 font-extrabold',
  },
  [RadiologyOrderStatus.REPORTED]: {
    label: 'Reported',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200/60 font-extrabold',
  },
  [RadiologyOrderStatus.COMPLETED]: {
    label: 'Completed',
    className: 'bg-green-50 text-green-700 border-green-200/60 font-extrabold',
  },
  [RadiologyOrderStatus.CANCELLED]: {
    label: 'Cancelled',
    className: 'bg-rose-50 text-rose-700 border-rose-200/60 font-extrabold',
  },
};

const PRIORITY_CONFIG: Record<
  PriorityLevel,
  { label: string; className: string }
> = {
  [PriorityLevel.STAT]: {
    label: 'STAT',
    className: 'bg-rose-50 text-rose-700 border-rose-200/60 font-black',
  },
  [PriorityLevel.URGENT]: {
    label: 'Urgent',
    className: 'bg-orange-50 text-orange-700 border-orange-200/60 font-black',
  },
  [PriorityLevel.ROUTINE]: {
    label: 'Routine',
    className: 'bg-slate-100 text-slate-600 border-slate-200/60 font-bold',
  },
};

function formatLabel(value?: string) {
  if (!value) return '—';
  return value
    .replaceAll('_', ' ')
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value?: string) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString([], {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getPatient(order: RadiologyOrder): IPatient | null {
  if (typeof order.patientId === 'object' && order.patientId) {
    return order.patientId as unknown as IPatient;
  }
  return null;
}

function getStaffName(staff: Staff | string | undefined, prefix = false) {
  if (!staff) return 'Unassigned';
  if (typeof staff === 'string') return 'Assigned staff';
  const name = `${staff.firstName || ''} ${staff.lastName || ''}`.trim();
  if (!name) return 'Assigned staff';
  return prefix ? `Dr. ${name}` : name;
}

export default function RadiologyPage() {
  const [orders, setOrders] = useState<RadiologyOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalityFilter, setModalityFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [queueFilter, setQueueFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('');

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [catalogueSearch, setCatalogueSearch] = useState('');
  const [catalogues, setCatalogues] = useState<RadiologyPricingCatalogue[]>([]);
  const [selectedCatalogue, setSelectedCatalogue] = useState<RadiologyPricingCatalogue | null>(null);
  const [loadingCatalogues, setLoadingCatalogues] = useState(false);

  /* Patient search */
  const [patients, setPatients] = useState<IPatient[]>([]);
  const [patientSearch, setPatientSearch] = useState('');
  const [loadingPatients, setLoadingPatients] = useState(false);

  /* Doctor search */
  const [staff, setStaff] = useState<Staff[]>([]);
  const [doctorSearch, setDoctorSearch] = useState('');
  const [loadingStaff, setLoadingStaff] = useState(false);

  const [form, setForm] = useState({
    patientId: '',
    orderingDoctorId: '',
    modality: ImagingModality.XRAY,
    procedureName: '',
    bodyPart: '',
    clinicalIndication: '',
    priority: PriorityLevel.ROUTINE,

    scheduledDate: '',
    scheduledStartTime: '',
    scheduledEndTime: '',
    estimatedDurationMinutes: '',
    theatreOrRoom: '',

    preparationInstructions: '',
    fastingRequired: false,
    fastingHours: '',
    hydrationRequired: false,
    medicationInstructions: '',

    contrastStatus: 'NOT_REQUIRED',
    contrastName: '',
    contrastType: '',
  });

  const loadPricingCatalogues = useCallback(async (queryTerm: string = '') => {
    try {
      setLoadingCatalogues(true);
      const token = localStorage.getItem('token') || localStorage.getItem('accessToken') || localStorage.getItem('authToken');
      const params = new URLSearchParams();
      params.set('departmentName', 'Radiology');
      params.set('activeOnly', 'true');
      if (queryTerm.trim()) params.set('search', queryTerm.trim());

      const response = await fetch(`${RADIOLOGY_API_URL}/pricing-catalogues?${params.toString()}`, {
        method: 'GET',
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(json?.message || 'Failed to load Radiology pricing plans.');
      const raw = json?.data ?? json;
      const rows = Array.isArray(raw) ? raw : raw?.items ?? raw?.catalogues ?? raw?.results ?? [];
      setCatalogues(
        rows
          .filter((item: any) => item && (item._id || item.id))
          .map((item: any) => ({
            ...item,
            _id: String(item._id ?? item.id),
            price: Number(item.price ?? 0),
            version: Number(item.version ?? 1),
          }))
      );
    } catch (err) {
      console.error('Failed to load Radiology pricing catalogues:', err);
      setCatalogues([]);
    } finally {
      setLoadingCatalogues(false);
    }
  }, []);

  useEffect(() => {
    if (!isCreateOpen) return;
    loadPricingCatalogues();
  }, [isCreateOpen, loadPricingCatalogues]);

  const filteredCatalogues = useMemo(() => {
    const query = catalogueSearch.trim().toLowerCase();
    if (!query) return catalogues;
    return catalogues.filter((catalogue) =>
      [catalogue.name, catalogue.planName, catalogue.code, catalogue.description]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    );
  }, [catalogues, catalogueSearch]);

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await fetchRadiologyApi(
        `?page=${page}&limit=15${search ? `&search=${encodeURIComponent(search)}` : ''}${statusFilter !== 'ALL' ? `&status=${encodeURIComponent(statusFilter)}` : ''}${modalityFilter !== 'ALL' ? `&modality=${encodeURIComponent(modalityFilter)}` : ''}${priorityFilter !== 'ALL' ? `&priority=${encodeURIComponent(priorityFilter)}` : ''}${queueFilter !== 'ALL' ? `&queueStatus=${encodeURIComponent(queueFilter)}` : ''}${dateFilter ? `&scheduledDate=${encodeURIComponent(dateFilter)}` : ''}`
      );

      const response = result?.data ?? result ?? {};

      setOrders(response.orders || []);
      setTotal(response.total || 0);
      setTotalPages(response.totalPages || 1);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Failed to load radiology orders.');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, modalityFilter, priorityFilter, queueFilter, dateFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadOrders();
    }, 300);

    return () => clearTimeout(timer);
  }, [loadOrders]);

  /* Patient search */
  const searchPatients = useCallback(async (term: string) => {
    try {
      setLoadingPatients(true);
      const response = await PatientApiService.getPatients({
        search: term,
        limit: 10,
      });
      setPatients(response.patients || []);
    } catch (err) {
      console.error('Failed to search patients:', err);
      setPatients([]);
    } finally {
      setLoadingPatients(false);
    }
  }, []);

  useEffect(() => {
    if (!isCreateOpen) return;
    const timer = setTimeout(() => {
      searchPatients(patientSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [patientSearch, isCreateOpen, searchPatients]);

  /* Staff search */
  const searchStaff = useCallback(async (term: string) => {
    try {
      setLoadingStaff(true);
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      params.set('isActive', 'true');
      if (term.trim()) params.set('search', term.trim());

      const response = await fetch(`${RAW_API_BASE_URL}/api/v1/staff?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await response.json();
      const result = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : Array.isArray(json?.data?.staff) ? json.data.staff : [];
      setStaff(result);
    } catch (err) {
      console.error('Failed to search staff:', err);
      setStaff([]);
    } finally {
      setLoadingStaff(false);
    }
  }, []);

  useEffect(() => {
    if (!isCreateOpen) return;
    const timer = setTimeout(() => {
      searchStaff(doctorSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [doctorSearch, isCreateOpen, searchStaff]);

  const resetForm = () => {
    setForm({
      patientId: '',
      orderingDoctorId: '',
      modality: ImagingModality.XRAY,
      procedureName: '',
      bodyPart: '',
      clinicalIndication: '',
      priority: PriorityLevel.ROUTINE,

      scheduledDate: '',
      scheduledStartTime: '',
      scheduledEndTime: '',
      estimatedDurationMinutes: '',
      theatreOrRoom: '',

      preparationInstructions: '',
      fastingRequired: false,
      fastingHours: '',
      hydrationRequired: false,
      medicationInstructions: '',

      contrastStatus: 'NOT_REQUIRED',
      contrastName: '',
      contrastType: '',
    });

    setPatientSearch('');
    setDoctorSearch('');
    setPatients([]);
    setStaff([]);
    setFormError(null);
    setCatalogueSearch('');
    setSelectedCatalogue(null);
    setCatalogues([]);
  };

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!form.patientId) {
      setFormError('Please select a patient.');
      return;
    }

    if (!selectedCatalogue) {
      setFormError('Please select a Radiology pricing plan.');
      return;
    }

    if (!form.procedureName.trim()) {
      setFormError('Please enter the procedure name.');
      return;
    }

    if (!form.bodyPart.trim()) {
      setFormError('Please enter the body part.');
      return;
    }

    if (!form.clinicalIndication.trim()) {
      setFormError('Please enter the clinical indication.');
      return;
    }

    try {
      setSubmitting(true);
      setFormError(null);

      const payload: any = {
        patientId: form.patientId,
        orderingDoctorId: form.orderingDoctorId || undefined,
        modality: form.modality,
        procedureName: form.procedureName.trim(),
        bodyPart: form.bodyPart.trim(),
        clinicalIndication: form.clinicalIndication.trim(),
        priority: form.priority,
        pricingCatalogueItemId: selectedCatalogue._id,
      };

      if (form.scheduledDate) {
        payload.scheduling = {
          scheduledDate: form.scheduledDate,
          scheduledStartTime: form.scheduledStartTime || undefined,
          scheduledEndTime: form.scheduledEndTime || undefined,
          estimatedDurationMinutes: form.estimatedDurationMinutes ? Number(form.estimatedDurationMinutes) : undefined,
          theatreOrRoom: form.theatreOrRoom || undefined,
        };
      }

      await RadiologyApiService.createOrder(payload);

      setIsCreateOpen(false);
      resetForm();
      setPage(1);
      await loadOrders();
    } catch (err: any) {
      setFormError(err?.message || 'Failed to create radiology order.');
    } finally {
      setSubmitting(false);
    }
  };

  const stats = useMemo(() => {
    const totalCount = total || orders.length;
    const waiting = orders.filter(
      (item) =>
        item.queueStatus === ExaminationQueueStatus.WAITING ||
        item.status === RadiologyOrderStatus.REQUESTED
    ).length;

    const inProgress = orders.filter(
      (item) =>
        item.status === RadiologyOrderStatus.IN_PROGRESS ||
        item.queueStatus === ExaminationQueueStatus.IN_PROGRESS
    ).length;

    const reporting = orders.filter(
      (item) => item.status === RadiologyOrderStatus.REPORTING
    ).length;

    const urgent = orders.filter(
      (item) =>
        item.priority === PriorityLevel.STAT ||
        item.priority === PriorityLevel.URGENT
    ).length;

    return {
      total: totalCount,
      waiting,
      inProgress,
      reporting,
      urgent,
    };
  }, [orders, total]);

  // Real Sparkline Trends computed from actual timestamps of orders
  const sparklineTrend = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const counts: Record<string, number> = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };
    orders.forEach((o) => {
      if (o.createdAt) {
        const dayName = days[new Date(o.createdAt).getDay()];
        counts[dayName] = (counts[dayName] || 0) + 1;
      }
    });
    return days.map((day) => ({ name: day, val: counts[day] }));
  }, [orders]);

  // Real Bar Chart data for Modality Workload
  const modalityChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    orders.forEach((o) => {
      const mod = formatLabel(o.modality);
      counts[mod] = (counts[mod] || 0) + 1;
    });

    const colors = [MAIN_COLOR, '#3b82f6', '#f59e0b', '#a855f7', '#0ea5e9', '#f87171'];
    return Object.entries(counts).map(([name, count], idx) => ({
      name,
      count,
      color: colors[idx % colors.length],
    }));
  }, [orders]);

  // Real Donut data for Order Status Breakdown
  const statusDonutData = useMemo(() => {
    const requested = orders.filter((o) => o.status === RadiologyOrderStatus.REQUESTED).length;
    const inProgress = orders.filter((o) => o.status === RadiologyOrderStatus.IN_PROGRESS).length;
    const reporting = orders.filter((o) => o.status === RadiologyOrderStatus.REPORTING).length;
    const completed = orders.filter((o) => o.status === RadiologyOrderStatus.COMPLETED || o.status === RadiologyOrderStatus.REPORTED).length;

    return [
      { name: 'Requested', value: requested, color: '#3b82f6' },
      { name: 'In Progress', value: inProgress, color: '#a855f7' },
      { name: 'Reporting', value: reporting, color: '#f59e0b' },
      { name: 'Completed', value: completed, color: MAIN_COLOR },
    ];
  }, [orders]);

  const selectedPatient = patients.find((patient) => patient._id === form.patientId);

  return (
    <div className="space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
          <button onClick={loadOrders} className="p-1 rounded-lg hover:bg-rose-100 font-bold">
            Retry
          </button>
        </div>
      )}

      {/* Top Header Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 px-1">
        <span>Home</span>
        <span className="text-slate-300">❯</span>
        <span className="text-slate-800 font-extrabold">Radiology & Diagnostic Imaging Hub</span>
      </div>

      {/* Title & Top Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-1">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black tracking-tight text-[#0a1a30]">
              Radiology & Diagnostic Imaging Hub
            </h1>
            <span
              className="text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider text-white shadow-sm"
              style={{ backgroundColor: MAIN_COLOR }}
            >
              Imaging Suite
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Manage X-Ray, CT, MRI, Ultrasound, Mammography scans, DICOM worklists, and radiologist reporting.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadOrders}
            className="p-3 bg-white rounded-full border border-slate-200/80 text-slate-600 hover:text-[#0a1a30] hover:shadow-sm transition active:scale-95"
            title="Refresh Radiology Worklist"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => {
              resetForm();
              setIsCreateOpen(true);
            }}
            className="px-7 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
            style={{ backgroundColor: MAIN_COLOR }}
          >
            <Plus className="w-4 h-4" />
            <span>New Radiology Request</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metric Cards (Overview Style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Total Requests */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-rose-50 text-rose-500 shadow-sm">
              <ImageIcon className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Total Imaging Requests
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.total}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorTotalRad" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorTotalRad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 2: Waiting Queue */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-amber-50 text-amber-500 shadow-sm">
              <Clock3 className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Waiting Queue
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.waiting}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorWaitRad" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorWaitRad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 3: In Progress Examinations */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-purple-50 text-purple-500 shadow-sm">
              <Activity className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              In Progress Examinations
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.inProgress}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorInProgRad" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorInProgRad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 4: Awaiting Radiologist Report */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-emerald-50 text-[#7fc453] shadow-sm">
              <FileText className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Awaiting Report
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.reporting}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorReportRad" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorReportRad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Modality Workload Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Imaging Modality Workload
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Orders categorized by X-Ray, CT, MRI, Ultrasound & Mammography
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#7fc453]" />
              <span className="text-xs font-bold text-slate-600">Active Worklist</span>
            </div>
          </div>

          <div className="h-64 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={modalityChartData.length ? modalityChartData : [{ name: 'X-Ray', count: 1, color: MAIN_COLOR }]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                  {modalityChartData.map((entry, index) => (
                    <Cell key={`modality-bar-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 1 Col: Status Breakdown Donut Chart */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Order Status Distribution
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Requested, In Progress, Reporting & Completed
              </p>
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer" />
          </div>

          <div className="h-52 w-full relative my-3 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDonutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusDonutData.map((entry, index) => (
                    <Cell key={`status-donut-${index}`} fill={entry.color} />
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
                Exams
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            {statusDonutData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-[11px] font-bold text-slate-600 truncate">{item.name}: {item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Worklist Table Container */}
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
              placeholder="Search procedure, body part, indication..."
              className="w-full pl-11 pr-4 py-3 text-xs rounded-full border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
            <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 shadow-sm">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span>Modality:</span>
              <select
                value={modalityFilter}
                onChange={(e) => {
                  setModalityFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent focus:outline-none cursor-pointer font-bold text-[#0a1a30]"
              >
                <option value="ALL">All Modalities</option>
                {Object.values(ImagingModality).map((modality) => (
                  <option key={modality} value={modality}>
                    {formatLabel(String(modality))}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 shadow-sm">
              <span>Priority:</span>
              <select
                value={priorityFilter}
                onChange={(e) => {
                  setPriorityFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent focus:outline-none cursor-pointer font-bold text-[#0a1a30]"
              >
                <option value="ALL">All Priorities</option>
                {Object.values(PriorityLevel).map((priority) => (
                  <option key={priority} value={priority}>
                    {formatLabel(String(priority))}
                  </option>
                ))}
              </select>
            </div>

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setPage(1);
              }}
              className="px-4 py-2.5 text-xs font-bold rounded-full border border-slate-200 bg-white text-slate-700 focus:outline-none focus:border-[#7fc453] shadow-sm"
            />
          </div>
        </div>

        {/* Worklist Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1050px]">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                <th className="py-4 px-6">Patient</th>
                <th className="py-4 px-6">Procedure & Body Part</th>
                <th className="py-4 px-6">Modality</th>
                <th className="py-4 px-6">Priority</th>
                <th className="py-4 px-6">Schedule</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <Loader2 className="w-8 h-8 text-[#7fc453] animate-spin mx-auto mb-2" />
                    <p className="text-xs font-bold text-slate-400">Loading radiology worklist...</p>
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <ImageIcon className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-bold text-slate-700">No radiology examinations found</p>
                    <p className="text-xs text-slate-400 mt-0.5 font-medium">Try adjusting your filters or create a new request.</p>
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const patient = getPatient(order);
                  const pName = patient ? `${patient.firstName || ''} ${patient.lastName || ''}`.trim() : 'Patient';
                  const mrn = patient?.mrn || 'N/A';
                  const status = STATUS_CONFIG[order.status] || STATUS_CONFIG[RadiologyOrderStatus.REQUESTED];
                  const priority = PRIORITY_CONFIG[order.priority] || PRIORITY_CONFIG[PriorityLevel.ROUTINE];

                  return (
                    <tr key={order._id} className="hover:bg-slate-50/70 transition-all duration-150">
                      <td className="py-4 px-6 font-bold text-[#0a1a30]">
                        <p className="font-extrabold text-sm">{pName}</p>
                        <p className="text-[11px] font-mono text-slate-400 mt-0.5">MRN: {mrn}</p>
                      </td>

                      <td className="py-4 px-6 max-w-[240px]">
                        <p className="font-extrabold text-[#0a1a30] line-clamp-2">{order.procedureName}</p>
                        <p className="text-[10px] text-slate-400 font-medium mt-0.5">Part: {order.bodyPart}</p>
                      </td>

                      <td className="py-4 px-6">
                        <span className="px-3 py-1 rounded-full bg-emerald-50 text-[#7fc453] border border-emerald-100 text-[10px] font-extrabold uppercase">
                          {formatLabel(String(order.modality))}
                        </span>
                      </td>

                      <td className="py-4 px-6">
                        <span className={`px-3 py-1 rounded-full text-[10px] uppercase border ${priority.className}`}>
                          {priority.label}
                        </span>
                      </td>

                      <td className="py-4 px-6">
                        <p className="font-extrabold text-slate-800">
                          {formatDate(order.scheduling?.scheduledDate || order.createdAt)}
                        </p>
                        <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                          {order.scheduling?.theatreOrRoom || 'Imaging Suite'}
                        </p>
                      </td>

                      <td className="py-4 px-6">
                        <span className={`px-3 py-1 rounded-full text-[10px] uppercase border ${status.className}`}>
                          {status.label}
                        </span>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <a
                          href={`/hms/radiology/${order._id}`}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#7fc453]/10 hover:bg-[#7fc453] text-[#7fc453] hover:text-white text-xs font-black transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Process Order
                        </a>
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
            <strong className="text-slate-900">{totalPages}</strong> (Total {total} Exams)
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

      {/* CREATE RADIOLOGY ORDER MODAL */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[32px] max-w-2xl w-full p-6 space-y-5 shadow-2xl border border-slate-100 max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-black text-[#0a1a30]">New Radiology Requisition Request</h2>
                <p className="text-xs text-slate-400 font-medium mt-0.5">
                  Select patient, ordering doctor, imaging pricing plan, modality & body part.
                </p>
              </div>
              <button onClick={() => setIsCreateOpen(false)} className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4 text-xs">
              {/* Patient Selection */}
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                  Patient *
                </label>
                {selectedPatient ? (
                  <div className="flex items-center justify-between p-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/50">
                    <div>
                      <p className="text-xs font-black text-[#0a1a30]">
                        {selectedPatient.firstName} {selectedPatient.lastName}
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                        MRN: {selectedPatient.mrn || 'N/A'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setForm((prev) => ({ ...prev, patientId: '' }));
                        setPatientSearch('');
                      }}
                      className="text-[10px] font-bold text-rose-600 hover:underline"
                    >
                      Change
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="relative">
                      <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        value={patientSearch}
                        onChange={(e) => setPatientSearch(e.target.value)}
                        placeholder="Search patient by name or MRN..."
                        className={inputClass}
                      />
                    </div>
                    {patientSearch.trim() && (
                      <div className="mt-2 border border-slate-100 rounded-2xl overflow-hidden bg-white shadow-md max-h-48 overflow-y-auto divide-y divide-slate-100">
                        {patients.length ? (
                          patients.map((patient) => (
                            <button
                              type="button"
                              key={patient._id}
                              onClick={() => {
                                setForm((prev) => ({ ...prev, patientId: patient._id }));
                                setPatientSearch('');
                              }}
                              className="w-full text-left px-4 py-3 hover:bg-slate-50 transition"
                            >
                              <p className="text-xs font-bold text-[#0a1a30]">{patient.firstName} {patient.lastName}</p>
                              <p className="text-[10px] text-slate-400 font-mono mt-0.5">MRN: {patient.mrn || 'N/A'}</p>
                            </button>
                          ))
                        ) : (
                          <div className="p-4 text-center text-xs text-slate-400">
                            {loadingPatients ? 'Searching patients...' : 'No patients found.'}
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Pricing Plan Selection */}
              <div className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-black text-[#0a1a30]">Radiology Pricing Plan *</p>
                    <p className="text-[10px] text-slate-400 font-medium">Select a pricing catalogue plan for this imaging scan</p>
                  </div>
                  <CreditCard className="w-4 h-4 text-[#7fc453]" />
                </div>

                <div className="relative">
                  <Search className="absolute left-3.5 top-3.5 w-3.5 h-3.5 text-slate-400" />
                  <input
                    value={catalogueSearch}
                    onChange={(e) => setCatalogueSearch(e.target.value)}
                    placeholder="Search Radiology pricing plans..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:border-[#7fc453]"
                  />
                </div>

                {filteredCatalogues.length > 0 && (
                  <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                    {filteredCatalogues.map((cat) => {
                      const selected = selectedCatalogue?._id === cat._id;
                      return (
                        <button
                          key={cat._id}
                          type="button"
                          onClick={() => {
                            setSelectedCatalogue(cat);
                            setForm((prev) => ({
                              ...prev,
                              procedureName: cat.planName || cat.name || prev.procedureName,
                            }));
                          }}
                          className={`w-full text-left p-3 rounded-xl border transition-all ${
                            selected
                              ? 'border-[#7fc453] bg-emerald-50/50 ring-2 ring-[#7fc453]/20'
                              : 'border-slate-100 bg-white hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-bold text-slate-800">{cat.planName || cat.name}</p>
                            <p className="text-xs font-black text-[#7fc453]">₦{cat.price?.toLocaleString() || '0'}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Modality & Procedure */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Modality *
                  </label>
                  <select
                    value={form.modality}
                    onChange={(e) => setForm({ ...form, modality: e.target.value as ImagingModality })}
                    className={inputClass}
                  >
                    {Object.values(ImagingModality).map((mod) => (
                      <option key={mod} value={mod}>
                        {formatLabel(String(mod))}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Procedure Name *
                  </label>
                  <input
                    required
                    value={form.procedureName}
                    onChange={(e) => setForm({ ...form, procedureName: e.target.value })}
                    placeholder="e.g. Chest X-Ray PA & Lateral"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Body Part & Priority */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Body Part *
                  </label>
                  <input
                    required
                    value={form.bodyPart}
                    onChange={(e) => setForm({ ...form, bodyPart: e.target.value })}
                    placeholder="e.g. Chest / Lumbar Spine"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Priority Level
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as PriorityLevel })}
                    className={inputClass}
                  >
                    <option value={PriorityLevel.ROUTINE}>Routine</option>
                    <option value={PriorityLevel.URGENT}>Urgent</option>
                    <option value={PriorityLevel.STAT}>STAT (Emergency)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                  Clinical Indication *
                </label>
                <textarea
                  required
                  rows={2}
                  value={form.clinicalIndication}
                  onChange={(e) => setForm({ ...form, clinicalIndication: e.target.value })}
                  placeholder="Record symptoms, provisional diagnosis, or reason for scan..."
                  className={textareaClass}
                />
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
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
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Radiology Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  iconClass,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  iconClass: string;
}) {
  return (
    <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
      <div className="flex items-center justify-between">
        <div className={`w-12 h-12 rounded-[20px] flex items-center justify-center shadow-sm ${iconClass}`}>
          {icon}
        </div>
        <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
      </div>
      <div className="mt-5">
        <p className="text-xs font-bold text-slate-400 tracking-tight">{label}</p>
        <p className="text-3xl font-black text-[#0a1a30] mt-1">{value}</p>
      </div>
    </div>
  );
}
