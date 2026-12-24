'use client';

import { useCallback, useEffect, useMemo, useState, type ComponentType } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Beaker,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock3,
  CreditCard,
  DollarSign,
  Eye,
  Filter,
  FlaskConical,
  Hospital,
  Loader2,
  MoreVertical,
  Plus,
  RefreshCw,
  Search,
  Stethoscope,
  TestTube2,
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

/* =========================================================
   TYPES
========================================================= */

type LabPriority = 'ROUTINE' | 'URGENT' | 'STAT';

type LabOrderStatus =
  | 'PENDING'
  | 'SAMPLE_SCHEDULED'
  | 'SAMPLE_COLLECTED'
  | 'SPECIMEN_RECEIVED'
  | 'IN_PROGRESS'
  | 'RESULTS_RECORDED'
  | 'VERIFIED'
  | 'COMPLETED'
  | 'SAMPLE_REJECTED'
  | 'RECOLLECTION_REQUIRED'
  | 'CANCELLED';

type LabDepartment =
  | 'HAEMATOLOGY'
  | 'CLINICAL_CHEMISTRY'
  | 'MICROBIOLOGY'
  | 'PARASITOLOGY'
  | 'IMMUNOLOGY_SEROLOGY'
  | 'HISTOPATHOLOGY'
  | 'CYTOLOGY'
  | 'MOLECULAR_DIAGNOSTICS'
  | 'BLOOD_BANK_TRANSFUSION'
  | 'GENETICS_GENOMIC_TESTING';

interface PopulatedEntity {
  _id?: string;
  id?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  mrn?: string;
  email?: string;
}

interface Patient {
  _id: string;
  id?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  mrn?: string;
  email?: string;
  phone?: string;
}

interface Staff {
  _id: string;
  id?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email?: string;
  role?: string;
  jobTitle?: string;
  designation?: string;
  accountType?: string;
}

interface LabOrder {
  _id: string;
  accessionNumber: string;

  patientId?: PopulatedEntity | string;
  doctorId?: PopulatedEntity | string;

  testName: string;
  testCategory: LabDepartment | string;
  panelName?: string;

  priority: LabPriority;
  isStat: boolean;
  status: LabOrderStatus | string;

  sampleType: string;

  sampleCollectedAt?: string;
  specimenReceivedAt?: string;
  completedAt?: string;

  predictedTatMinutes?: number;
  createdAt: string;

  criticalResultNotified?: boolean;
  duplicateTestDetected?: boolean;
  billingStatus?: string;
  specimen?: { status?: string; barcode?: string; specimenType?: string } | null;

  results?: unknown[];
}

interface LabOrdersResponse {
  success?: boolean;
  message?: string;
  orders?: LabOrder[];
  total?: number;
  page?: number;
  limit?: number;
  pages?: number;
  totalPages?: number;

  data?: {
    orders?: LabOrder[];
    total?: number;
    page?: number;
    limit?: number;
    pages?: number;
    totalPages?: number;
  };
}

interface CreateOrderForm {
  patientId: string;
  doctorId: string;
  testName: string;
  testCategory: LabDepartment;
  sampleType: string;
  priority: LabPriority;
  isStat: boolean;
  notes: string;
}

interface LaboratoryPricingCatalogue {
  _id: string;
  id?: string;
  code?: string;
  name?: string;
  planName?: string;
  category?: string;
  departmentName?: string;
  price?: number;
  currency?: string;
  version?: number;
  effectiveFrom?: string;
  effectiveTo?: string;
  isActive?: boolean;
  description?: string;
}

/* =========================================================
   CONSTANTS
========================================================= */

const DEFAULT_HOST = 'https://medxverse-backend.onrender.com';
const RAW_API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  DEFAULT_HOST
).trim().replace(/\/+$/, '');

const API_V1_URL = RAW_API_BASE_URL.endsWith('/api/v1')
  ? RAW_API_BASE_URL
  : `${RAW_API_BASE_URL}/api/v1`;

const MAIN_COLOR = '#7fc453';
const SECONDARY_COLOR = '#0a1a30';

const LAB_API_URL = `${API_V1_URL}/lab`;
const PATIENTS_API_URL = `${API_V1_URL}/patients`;
const STAFF_API_URL = `${API_V1_URL}/staff`;

const INITIAL_FORM: CreateOrderForm = {
  patientId: '',
  doctorId: '',
  testName: '',
  testCategory: 'HAEMATOLOGY',
  sampleType: '',
  priority: 'ROUTINE',
  isStat: false,
  notes: '',
};

const DEPARTMENTS: {
  value: LabDepartment;
  label: string;
}[] = [
  { value: 'HAEMATOLOGY', label: 'Haematology' },
  { value: 'CLINICAL_CHEMISTRY', label: 'Clinical Chemistry' },
  { value: 'MICROBIOLOGY', label: 'Microbiology' },
  { value: 'PARASITOLOGY', label: 'Parasitology' },
  { value: 'IMMUNOLOGY_SEROLOGY', label: 'Immunology / Serology' },
  { value: 'HISTOPATHOLOGY', label: 'Histopathology' },
  { value: 'CYTOLOGY', label: 'Cytology' },
  { value: 'MOLECULAR_DIAGNOSTICS', label: 'Molecular Diagnostics' },
  { value: 'BLOOD_BANK_TRANSFUSION', label: 'Blood Bank / Transfusion' },
  { value: 'GENETICS_GENOMIC_TESTING', label: 'Genetics & Genomics' },
];

/* =========================================================
   HELPERS
========================================================= */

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
    ...(token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {}),
  };
}

function getEntityId(entity?: PopulatedEntity | string): string {
  if (!entity) return '';
  if (typeof entity === 'string') return entity;
  return entity._id || entity.id || '';
}

function getPatientName(patient?: PopulatedEntity | string): string {
  if (!patient) return 'Unknown Patient';
  if (typeof patient === 'string') return patient;
  const fullName = `${patient.firstName || ''} ${patient.lastName || ''}`.trim();
  return fullName || patient.name || 'Unknown Patient';
}

function getDoctorName(doctor?: PopulatedEntity | string): string {
  if (!doctor) return '—';
  if (typeof doctor === 'string') return doctor;
  const fullName = `${doctor.firstName || ''} ${doctor.lastName || ''}`.trim();
  return fullName || doctor.name || doctor.email || '—';
}

function getPatientDisplayName(patient: Patient): string {
  const fullName = `${patient.firstName || ''} ${patient.lastName || ''}`.trim();
  return fullName || patient.name || 'Unnamed Patient';
}

function getStaffDisplayName(staff: Staff): string {
  const fullName = `${staff.firstName || ''} ${staff.lastName || ''}`.trim();
  return fullName || staff.name || staff.email || 'Unnamed Staff';
}

function formatDate(date?: string): string {
  if (!date) return '—';
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return '—';
  return parsedDate.toLocaleDateString('en-NG', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatDateTime(date?: string): string {
  if (!date) return '—';
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return '—';
  return parsedDate.toLocaleString('en-NG', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDepartment(value?: string): string {
  if (!value) return 'Unknown';
  const department = DEPARTMENTS.find((item) => item.value === value);
  if (department) return department.label;
  return value
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatStatus(value?: string): string {
  if (!value) return 'Unknown';
  return value
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getOrderTimestamp(order: LabOrder): number {
  const timestamp = new Date(order.createdAt).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function getOrderCalendarDay(order: LabOrder): number {
  const date = new Date(order.createdAt);
  if (Number.isNaN(date.getTime())) return 0;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function isStatOrder(order: LabOrder): boolean {
  return order.isStat || order.priority === 'STAT';
}

function getStatusClasses(status?: string): string {
  switch (status) {
    case 'COMPLETED':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/60 font-extrabold';
    case 'VERIFIED':
      return 'bg-teal-50 text-teal-700 border-teal-200/60 font-extrabold';
    case 'RESULTS_RECORDED':
      return 'bg-blue-50 text-blue-700 border-blue-200/60 font-extrabold';
    case 'IN_PROGRESS':
      return 'bg-amber-50 text-amber-700 border-amber-200/60 font-extrabold';
    case 'SAMPLE_COLLECTED':
    case 'SPECIMEN_RECEIVED':
      return 'bg-cyan-50 text-cyan-700 border-cyan-200/60 font-extrabold';
    case 'SAMPLE_REJECTED':
    case 'RECOLLECTION_REQUIRED':
      return 'bg-rose-50 text-rose-700 border-rose-200/60 font-extrabold';
    case 'CANCELLED':
      return 'bg-slate-100 text-slate-600 border-slate-200/60 font-extrabold';
    default:
      return 'bg-slate-50 text-slate-600 border-slate-200/60 font-extrabold';
  }
}

function getPriorityClasses(priority?: string): string {
  switch (priority) {
    case 'STAT':
      return 'bg-rose-50 text-rose-700 border-rose-200/60 font-extrabold';
    case 'URGENT':
      return 'bg-orange-50 text-orange-700 border-orange-200/60 font-extrabold';
    default:
      return 'bg-slate-50 text-slate-600 border-slate-200/60 font-extrabold';
  }
}

const inputClass =
  'w-full px-4 py-3 text-xs rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm';

/* =========================================================
   COMPONENT
========================================================= */

export default function LabPage() {
  const [orders, setOrders] = useState<LabOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');

  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [createError, setCreateError] = useState('');
  const [form, setForm] = useState<CreateOrderForm>(INITIAL_FORM);

  /* Patient selection */
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientSearch, setPatientSearch] = useState('');
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  /* Doctor selection */
  const [staff, setStaff] = useState<Staff[]>([]);
  const [doctorSearch, setDoctorSearch] = useState('');
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Staff | null>(null);

  /* Catalogue selection */
  const [catalogueSearch, setCatalogueSearch] = useState('');
  const [catalogues, setCatalogues] = useState<LaboratoryPricingCatalogue[]>([]);
  const [loadingCatalogues, setLoadingCatalogues] = useState(false);
  const [selectedCatalogue, setSelectedCatalogue] = useState<LaboratoryPricingCatalogue | null>(null);

  /* FETCH LAB ORDERS */
  const fetchOrders = useCallback(
    async (requestedPage = 1, showRefreshState = false) => {
      try {
        if (showRefreshState) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError('');

        const params = new URLSearchParams();
        params.set('page', String(requestedPage));
        params.set('limit', '20');

        if (search.trim()) {
          params.set('accessionNumber', search.trim());
        }

        if (statusFilter !== 'ALL') {
          params.set('status', statusFilter);
        }

        if (priorityFilter !== 'ALL') {
          params.set('priority', priorityFilter);
        }

        if (departmentFilter !== 'ALL') {
          params.set('department', departmentFilter);
        }

        const response = await fetch(`${LAB_API_URL}?${params.toString()}`, {
          method: 'GET',
          headers: {
            ...getAuthHeaders(),
            'Content-Type': 'application/json',
          },
          cache: 'no-store',
        });

        const result: LabOrdersResponse = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(result.message || 'Failed to load laboratory orders.');
        }

        const responseData = result.data || result;

        setOrders(responseData.orders || []);
        setTotal(responseData.total || 0);
        setPage(responseData.page || requestedPage);
        setPages(responseData.pages || responseData.totalPages || 1);
      } catch (err) {
        setOrders([]);
        setError(err instanceof Error ? err.message : 'Unable to load laboratory orders.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, statusFilter, priorityFilter, departmentFilter]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOrders(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchOrders]);

  /* FETCH PATIENTS */
  const fetchPatients = useCallback(async (queryTerm = '') => {
    try {
      setLoadingPatients(true);
      const params = new URLSearchParams();
      params.set('limit', '10');
      if (queryTerm.trim()) params.set('search', queryTerm.trim());

      const response = await fetch(`${PATIENTS_API_URL}?${params.toString()}`, {
        headers: getAuthHeaders(),
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(json?.message || 'Failed to load patients.');

      const data = json?.data || json;
      const patientRows = data?.patients || data?.items || data?.results || (Array.isArray(data) ? data : []);
      setPatients(Array.isArray(patientRows) ? patientRows : []);
    } catch (err) {
      console.error('Failed to search patients:', err);
      setPatients([]);
    } finally {
      setLoadingPatients(false);
    }
  }, []);

  /* FETCH DOCTORS */
  const fetchDoctors = useCallback(async (queryTerm = '') => {
    try {
      setLoadingStaff(true);
      const params = new URLSearchParams();
      params.set('isActive', 'true');
      params.set('role', 'DOCTOR');
      if (queryTerm.trim()) params.set('search', queryTerm.trim());

      const response = await fetch(`${STAFF_API_URL}?${params.toString()}`, {
        headers: getAuthHeaders(),
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(json?.message || 'Failed to load doctors.');

      const data = json?.data || json;
      const staffRows = data?.staff || data?.users || data?.items || (Array.isArray(data) ? data : []);
      setStaff(Array.isArray(staffRows) ? staffRows : []);
    } catch (err) {
      console.error('Failed to search doctors:', err);
      setStaff([]);
    } finally {
      setLoadingStaff(false);
    }
  }, []);

  /* FETCH CATALOGUE */
  const fetchCatalogues = useCallback(async (queryTerm = '') => {
    try {
      setLoadingCatalogues(true);
      const params = new URLSearchParams();
      params.set('departmentName', 'Laboratory');
      params.set('activeOnly', 'true');
      if (queryTerm.trim()) params.set('search', queryTerm.trim());

      const response = await fetch(`${API_V1_URL}/billing/catalogue/available?${params.toString()}`, {
        headers: getAuthHeaders(),
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(json?.message || 'Failed to load Lab pricing catalogues.');

      const raw = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : Array.isArray(json?.items) ? json.items : [];
      setCatalogues(raw.filter((item: LaboratoryPricingCatalogue) => item && item._id && item.isActive !== false));
    } catch (err) {
      console.error('Failed to load Lab pricing catalogues:', err);
      setCatalogues([]);
    } finally {
      setLoadingCatalogues(false);
    }
  }, []);

  useEffect(() => {
    if (!showCreateModal) return;
    const timer = setTimeout(() => fetchPatients(patientSearch), 300);
    return () => clearTimeout(timer);
  }, [showCreateModal, patientSearch, fetchPatients]);

  useEffect(() => {
    if (!showCreateModal) return;
    const timer = setTimeout(() => fetchDoctors(doctorSearch), 300);
    return () => clearTimeout(timer);
  }, [showCreateModal, doctorSearch, fetchDoctors]);

  useEffect(() => {
    if (!showCreateModal) return;
    const timer = setTimeout(() => fetchCatalogues(catalogueSearch), 300);
    return () => clearTimeout(timer);
  }, [showCreateModal, catalogueSearch, fetchCatalogues]);

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setPatientSearch('');
    setSelectedPatient(null);
    setDoctorSearch('');
    setSelectedDoctor(null);
    setCatalogueSearch('');
    setSelectedCatalogue(null);
    setCreateError('');
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');

    if (!form.patientId) {
      setCreateError('Please search and select a patient.');
      return;
    }

    if (!form.doctorId) {
      setCreateError('Please search and select a requesting doctor.');
      return;
    }

    if (!form.testName.trim()) {
      setCreateError('Please enter a test name or select a Lab pricing plan.');
      return;
    }

    setCreatingOrder(true);

    try {
      const payload = {
        patientId: form.patientId,
        doctorId: form.doctorId,
        testName: form.testName.trim(),
        testCategory: form.testCategory,
        sampleType: form.sampleType.trim() || undefined,
        priority: form.isStat ? 'STAT' : form.priority,
        isStat: form.isStat || form.priority === 'STAT',
        notes: form.notes.trim() || undefined,
        pricingCatalogueItemId: selectedCatalogue?._id || undefined,
      };

      const response = await fetch(LAB_API_URL, {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result?.message || 'Failed to create laboratory order.');
      }

      setShowCreateModal(false);
      resetForm();
      fetchOrders(1);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Unable to create order.');
    } finally {
      setCreatingOrder(false);
    }
  };

  const sortedOrders = useMemo(() => {
    return orders.slice().sort((a, b) => getOrderTimestamp(b) - getOrderTimestamp(a));
  }, [orders]);

  const stats = useMemo(() => {
    const totalCount = total || orders.length;
    const statCount = orders.filter(isStatOrder).length;
    const inProgressCount = orders.filter((item) =>
      ['IN_PROGRESS', 'SAMPLE_COLLECTED', 'SPECIMEN_RECEIVED'].includes(item.status)
    ).length;
    const completedCount = orders.filter((item) =>
      ['COMPLETED', 'VERIFIED', 'RESULTS_RECORDED'].includes(item.status)
    ).length;

    return {
      total: totalCount,
      stat: statCount,
      inProgress: inProgressCount,
      completed: completedCount,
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

  // Real Bar Chart data for Lab Workload
  const statusChartData = useMemo(() => {
    const pending = orders.filter((o) => o.status === 'PENDING').length;
    const collected = orders.filter((o) => ['SAMPLE_COLLECTED', 'SPECIMEN_RECEIVED'].includes(o.status)).length;
    const inProg = orders.filter((o) => o.status === 'IN_PROGRESS').length;
    const recorded = orders.filter((o) => o.status === 'RESULTS_RECORDED').length;
    const verified = orders.filter((o) => ['VERIFIED', 'COMPLETED'].includes(o.status)).length;

    return [
      { name: 'Pending', count: pending, color: '#3b82f6' },
      { name: 'Sample Collected', count: collected, color: '#0ea5e9' },
      { name: 'In Progress', count: inProg, color: '#a855f7' },
      { name: 'Recorded', count: recorded, color: '#f59e0b' },
      { name: 'Completed', count: verified, color: MAIN_COLOR },
    ];
  }, [orders]);

  // Real Donut data for Department Category Breakdown
  const categoryDonutData = useMemo(() => {
    const counts: Record<string, number> = {};
    orders.forEach((o) => {
      const dept = formatDepartment(o.testCategory);
      counts[dept] = (counts[dept] || 0) + 1;
    });

    const colors = [MAIN_COLOR, '#3b82f6', '#f59e0b', '#a855f7', '#0ea5e9', '#f87171'];
    return Object.entries(counts).map(([name, value], idx) => ({
      name,
      value,
      color: colors[idx % colors.length],
    }));
  }, [orders]);

  return (
    <div className="space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      {/* Action Error Alert */}
      {error && (
        <div className="p-4 rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
          <button onClick={() => setError('')} className="p-1 rounded-lg hover:bg-rose-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Header Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 px-1">
        <span>Home</span>
        <span className="text-slate-300">❯</span>
        <span className="text-slate-800 font-extrabold">Laboratory Diagnostics Hub</span>
      </div>

      {/* Title & Top Control Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-1">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black tracking-tight text-[#0a1a30]">
              Laboratory Diagnostics Hub
            </h1>
            <span
              className="text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider text-white shadow-sm"
              style={{ backgroundColor: MAIN_COLOR }}
            >
              Lab Live Suite
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Manage test accessions, specimen collection, result verification, and diagnostic billing.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchOrders(page, true)}
            className="p-3 bg-white rounded-full border border-slate-200/80 text-slate-600 hover:text-[#0a1a30] hover:shadow-sm transition active:scale-95"
            title="Refresh Orders"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => {
              resetForm();
              setShowCreateModal(true);
            }}
            className="px-7 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
            style={{ backgroundColor: MAIN_COLOR }}
          >
            <Plus className="w-4 h-4" />
            <span>New Lab Order</span>
          </button>
        </div>
      </div>

      {/* Top 4 Metric Cards (Overview Style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Total Lab Orders */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-rose-50 text-rose-500 shadow-sm">
              <FlaskConical className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Total Lab Orders
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.total}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorTotalLab" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorTotalLab)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 2: STAT & Urgent Tests */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-purple-50 text-purple-500 shadow-sm">
              <Activity className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              STAT & Urgent Tests
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.stat}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorStatLab" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorStatLab)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 3: In Progress & Collected */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-amber-50 text-amber-500 shadow-sm">
              <Clock3 className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              In Progress & Specimen
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.inProgress}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorProgLab" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorProgLab)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 4: Completed & Verified */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-emerald-50 text-[#7fc453] shadow-sm">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Completed & Verified
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.completed}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorCompLab" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorCompLab)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Lab Workload Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Laboratory Test Status Workload
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Distribution of test orders by lifecycle status
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#7fc453]" />
              <span className="text-xs font-bold text-slate-600">Active Test Orders</span>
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
                    <Cell key={`lab-bar-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 1 Col: Test Department Category Donut Chart */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Department Breakdown
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Test requests categorized by lab specialty
              </p>
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer" />
          </div>

          <div className="h-52 w-full relative my-3 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDonutData.length ? categoryDonutData : [{ name: 'Haematology', value: 1, color: MAIN_COLOR }]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryDonutData.map((entry, index) => (
                    <Cell key={`dept-donut-${index}`} fill={entry.color} />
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
                Orders Total
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            {categoryDonutData.slice(0, 4).map((item) => (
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
        {/* Table Controls */}
        <div className="p-6 border-b border-slate-100 flex flex-col xl:flex-row items-center justify-between gap-4 bg-slate-50/40">
          <div className="relative w-full xl:w-96">
            <Search className="w-4 h-4 absolute left-4 top-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search accession #, patient, test name..."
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
                <option value="PENDING">Pending</option>
                <option value="SAMPLE_COLLECTED">Sample Collected</option>
                <option value="SPECIMEN_RECEIVED">Specimen Received</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESULTS_RECORDED">Results Recorded</option>
                <option value="VERIFIED">Verified</option>
                <option value="COMPLETED">Completed</option>
                <option value="SAMPLE_REJECTED">Sample Rejected</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 shadow-sm">
              <span>Priority:</span>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="bg-transparent focus:outline-none cursor-pointer font-bold text-[#0a1a30]"
              >
                <option value="ALL">All Priorities</option>
                <option value="ROUTINE">Routine</option>
                <option value="URGENT">Urgent</option>
                <option value="STAT">STAT (Emergency)</option>
              </select>
            </div>

            <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 shadow-sm">
              <span>Department:</span>
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="bg-transparent focus:outline-none cursor-pointer font-bold text-[#0a1a30]"
              >
                <option value="ALL">All Departments</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept.value} value={dept.value}>
                    {dept.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Orders Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1050px]">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                <th className="py-4 px-6">Patient</th>
                <th className="py-4 px-6">Accession #</th>
                <th className="py-4 px-6">Test & Category</th>
                <th className="py-4 px-6">Doctor</th>
                <th className="py-4 px-6">Priority</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <Loader2 className="w-8 h-8 text-[#7fc453] animate-spin mx-auto mb-2" />
                    <p className="text-xs font-bold text-slate-400">Loading laboratory test orders...</p>
                  </td>
                </tr>
              ) : sortedOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <FlaskConical className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-bold text-slate-700">No laboratory test orders found</p>
                    <p className="text-xs text-slate-400 mt-0.5 font-medium">Try adjusting your filters or create a new order.</p>
                  </td>
                </tr>
              ) : (
                sortedOrders.map((order) => {
                  const pName = getPatientName(order.patientId);
                  const docName = getDoctorName(order.doctorId);
                  const isStat = isStatOrder(order);

                  return (
                    <tr key={order._id} className="hover:bg-slate-50/70 transition-all duration-150">
                      <td className="py-4 px-6 font-bold text-[#0a1a30]">
                        <p className="font-extrabold text-sm">{pName}</p>
                        <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                          Date: {formatDate(order.createdAt)}
                        </p>
                      </td>

                      <td className="py-4 px-6">
                        <span className="font-mono font-extrabold text-slate-800 bg-slate-100 px-3 py-1 rounded-full border border-slate-200/60">
                          {order.accessionNumber || order._id}
                        </span>
                      </td>

                      <td className="py-4 px-6 max-w-[240px]">
                        <p className="font-extrabold text-[#7fc453] text-sm">{order.testName}</p>
                        <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                          {formatDepartment(order.testCategory)} {order.sampleType ? `• ${order.sampleType}` : ''}
                        </p>
                      </td>

                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#7fc453] flex items-center justify-center">
                            <Stethoscope className="w-4 h-4" />
                          </div>
                          <span className="font-bold text-slate-800">{docName}</span>
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <span
                          className={`px-3 py-1 rounded-full text-[10px] uppercase border ${getPriorityClasses(
                            order.priority
                          )}`}
                        >
                          {isStat ? 'STAT' : order.priority}
                        </span>
                      </td>

                      <td className="py-4 px-6">
                        <span
                          className={`px-3 py-1 rounded-full text-[10px] uppercase border ${getStatusClasses(
                            order.status
                          )}`}
                        >
                          {formatStatus(order.status)}
                        </span>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <Link
                          href={`/hms/lab/${order._id}`}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#7fc453]/10 hover:bg-[#7fc453] text-[#7fc453] hover:text-white text-xs font-black transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Process Order
                        </Link>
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
            <strong className="text-slate-900">{pages}</strong> (Total {total} Orders)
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
              disabled={page >= pages}
              onClick={() => setPage((current) => Math.min(current + 1, pages))}
              className="p-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* CREATE LAB ORDER MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[32px] max-w-2xl w-full p-6 space-y-5 shadow-2xl border border-slate-100 max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-black text-[#0a1a30]">New Laboratory Requisition Order</h2>
                <p className="text-xs text-slate-400 font-medium mt-0.5">
                  Select patient, requesting doctor, lab test catalogue, and priority.
                </p>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            {createError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{createError}</span>
              </div>
            )}

            <form onSubmit={handleCreateOrder} className="space-y-4 text-xs">
              {/* Patient Selection */}
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                  Patient *
                </label>
                {selectedPatient ? (
                  <div className="flex items-center justify-between p-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/50">
                    <div>
                      <p className="text-xs font-black text-[#0a1a30]">
                        {getPatientDisplayName(selectedPatient)}
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                        MRN: {selectedPatient.mrn || 'N/A'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPatient(null);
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
                        className={`${inputClass} pl-10`}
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
                                setSelectedPatient(patient);
                                setForm((prev) => ({ ...prev, patientId: patient._id }));
                                setPatientSearch('');
                              }}
                              className="w-full text-left px-4 py-3 hover:bg-slate-50 transition"
                            >
                              <p className="text-xs font-bold text-[#0a1a30]">{getPatientDisplayName(patient)}</p>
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

              {/* Requesting Doctor Selection */}
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                  Requesting Doctor *
                </label>
                {selectedDoctor ? (
                  <div className="flex items-center justify-between p-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/50">
                    <div>
                      <p className="text-xs font-black text-[#0a1a30]">
                        {getStaffDisplayName(selectedDoctor)}
                      </p>
                      <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                        {selectedDoctor.designation || selectedDoctor.role || 'Doctor'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDoctor(null);
                        setForm((prev) => ({ ...prev, doctorId: '' }));
                        setDoctorSearch('');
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
                        value={doctorSearch}
                        onChange={(e) => setDoctorSearch(e.target.value)}
                        placeholder="Search doctor by name..."
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                    {doctorSearch.trim() && (
                      <div className="mt-2 border border-slate-100 rounded-2xl overflow-hidden bg-white shadow-md max-h-48 overflow-y-auto divide-y divide-slate-100">
                        {staff.length ? (
                          staff.map((doc) => (
                            <button
                              type="button"
                              key={doc._id}
                              onClick={() => {
                                setSelectedDoctor(doc);
                                setForm((prev) => ({ ...prev, doctorId: doc._id }));
                                setDoctorSearch('');
                              }}
                              className="w-full text-left px-4 py-3 hover:bg-slate-50 transition"
                            >
                              <p className="text-xs font-bold text-[#0a1a30]">{getStaffDisplayName(doc)}</p>
                              <p className="text-[10px] text-slate-400 font-medium mt-0.5">{doc.email || 'Doctor'}</p>
                            </button>
                          ))
                        ) : (
                          <div className="p-4 text-center text-xs text-slate-400">
                            {loadingStaff ? 'Searching doctors...' : 'No doctors found.'}
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Lab Pricing Plan Selection */}
              <div className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-black text-[#0a1a30]">Laboratory Test Pricing Catalogue</p>
                    <p className="text-[10px] text-slate-400 font-medium">Select a pricing plan or type test details manually below</p>
                  </div>
                  <CreditCard className="w-4 h-4 text-[#7fc453]" />
                </div>

                <div className="relative">
                  <Search className="absolute left-3.5 top-3.5 w-3.5 h-3.5 text-slate-400" />
                  <input
                    value={catalogueSearch}
                    onChange={(e) => setCatalogueSearch(e.target.value)}
                    placeholder="Search Lab pricing plans..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:border-[#7fc453]"
                  />
                </div>

                {catalogues.length > 0 && (
                  <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                    {catalogues.map((cat) => {
                      const selected = selectedCatalogue?._id === cat._id;
                      return (
                        <button
                          key={cat._id}
                          type="button"
                          onClick={() => {
                            setSelectedCatalogue(cat);
                            setForm((prev) => ({
                              ...prev,
                              testName: cat.planName || cat.name || prev.testName,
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

              {/* Test Name & Category */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Test Name *
                  </label>
                  <input
                    required
                    value={form.testName}
                    onChange={(e) => setForm({ ...form, testName: e.target.value })}
                    placeholder="e.g. Full Blood Count (FBC)"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Test Category
                  </label>
                  <select
                    value={form.testCategory}
                    onChange={(e) => setForm({ ...form, testCategory: e.target.value as LabDepartment })}
                    className={inputClass}
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept.value} value={dept.value}>
                        {dept.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Priority & Sample Type */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Priority
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as LabPriority })}
                    className={inputClass}
                  >
                    <option value="ROUTINE">Routine</option>
                    <option value="URGENT">Urgent</option>
                    <option value="STAT">STAT (Emergency)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Sample Type
                  </label>
                  <input
                    value={form.sampleType}
                    onChange={(e) => setForm({ ...form, sampleType: e.target.value })}
                    placeholder="e.g. Whole Blood (EDTA)"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* STAT Toggle */}
              <label className="flex items-center gap-3 p-4 rounded-2xl bg-rose-50/60 border border-rose-200/60 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isStat}
                  onChange={(e) => setForm({ ...form, isStat: e.target.checked })}
                  className="w-4 h-4 accent-rose-600"
                />
                <span className="text-xs font-black text-rose-900">
                  Mark as STAT (Emergency turnaround required)
                </span>
              </label>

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
                  disabled={creatingOrder}
                  className="px-8 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
                  style={{ backgroundColor: MAIN_COLOR }}
                >
                  {creatingOrder ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Lab Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
