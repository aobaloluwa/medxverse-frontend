'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PatientApiService } from '@/services/patient.service';
import {
  Activity,
  AlertCircle,
  BedDouble,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CreditCard,
  DollarSign,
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
  TrendingUp,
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

enum SurgeryStatus {
  SCHEDULED = 'SCHEDULED',
  PRE_OP_PREPARATION = 'PRE_OP_PREPARATION',
  IN_PROGRESS = 'IN_PROGRESS',
  RECOVERY = 'RECOVERY',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  POSTPONED = 'POSTPONED',
}

enum UrgencyLevel {
  ELECTIVE = 'ELECTIVE',
  URGENT = 'URGENT',
  EMERGENCY = 'EMERGENCY',
}

enum AnesthesiaType {
  GENERAL = 'GENERAL',
  REGIONAL = 'REGIONAL',
  LOCAL = 'LOCAL',
  SPINAL = 'SPINAL',
  EPIDURAL = 'EPIDURAL',
  SEDATION = 'SEDATION',
  COMBINED = 'COMBINED',
}

enum SurgicalRole {
  PRIMARY_SURGEON = 'PRIMARY_SURGEON',
  ASSISTING_SURGEON = 'ASSISTING_SURGEON',
  ANAESTHETIST = 'ANAESTHETIST',
  SCRUB_NURSE = 'SCRUB_NURSE',
  CIRCULATING_NURSE = 'CIRCULATING_NURSE',
  THEATRE_TECHNICIAN = 'THEATRE_TECHNICIAN',
}

interface Patient {
  _id?: string;
  firstName?: string;
  lastName?: string;
  mrn?: string;
  gender?: string;
  dateOfBirth?: string;
}

interface Staff {
  _id?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  department?: string;
  isActive?: boolean;
}

interface SurgeryPricingCatalogue {
  _id: string;
  code?: string;
  name?: string;
  planName?: string;
  description?: string;
  departmentName?: string;
  price?: number;
  currency?: string;
  version?: number;
  isActive?: boolean;
}

interface SurgicalTeamMember {
  userId: Staff | string;
  role: string;
  credentialVerified?: boolean;
  notes?: string;
}

interface SurgicalTeamDraft {
  userId: string;
  role: SurgicalRole | string;
}

interface SurgeryCase {
  _id: string;
  patientId: Patient | string;
  leadSurgeonId: Staff | string;
  theatreId: string;
  procedureName: string;
  icdCode?: string;
  urgency: UrgencyLevel;
  status: SurgeryStatus;
  scheduledStartTime: string;
  scheduledEndTime: string;
  actualStartTime?: string;
  actualEndTime?: string;
  anesthesiaType: AnesthesiaType;
  surgicalTeam?: SurgicalTeamMember[];
  preOpAssessment?: {
    clearedForSurgery?: boolean;
    asaClassification?: string;
  };
  whoChecklist?: {
    signIn?: { completed?: boolean };
    timeOut?: { completed?: boolean };
    signOut?: { completed?: boolean };
  };
}

interface SurgeryResponse {
  cases: SurgeryCase[];
  total: number;
  page: number;
  totalPages: number;
}

const statusConfig: Record<
  SurgeryStatus,
  { label: string; className: string }
> = {
  [SurgeryStatus.SCHEDULED]: {
    label: 'Scheduled',
    className: 'bg-blue-50 text-blue-700 border border-blue-200/60',
  },
  [SurgeryStatus.PRE_OP_PREPARATION]: {
    label: 'Pre-Op',
    className: 'bg-amber-50 text-amber-700 border border-amber-200/60',
  },
  [SurgeryStatus.IN_PROGRESS]: {
    label: 'In Progress',
    className: 'bg-purple-50 text-purple-700 border border-purple-200/60',
  },
  [SurgeryStatus.RECOVERY]: {
    label: 'Recovery',
    className: 'bg-cyan-50 text-cyan-700 border border-cyan-200/60',
  },
  [SurgeryStatus.COMPLETED]: {
    label: 'Completed',
    className: 'bg-emerald-50 text-emerald-700 border border-emerald-200/60',
  },
  [SurgeryStatus.CANCELLED]: {
    label: 'Cancelled',
    className: 'bg-rose-50 text-rose-700 border border-rose-200/60',
  },
  [SurgeryStatus.POSTPONED]: {
    label: 'Postponed',
    className: 'bg-slate-100 text-slate-600 border border-slate-200/60',
  },
};

const urgencyConfig: Record<
  UrgencyLevel,
  { label: string; className: string }
> = {
  [UrgencyLevel.ELECTIVE]: {
    label: 'Elective',
    className: 'bg-slate-100 text-slate-600 border border-slate-200/60',
  },
  [UrgencyLevel.URGENT]: {
    label: 'Urgent',
    className: 'bg-orange-50 text-orange-700 border border-orange-200/60',
  },
  [UrgencyLevel.EMERGENCY]: {
    label: 'Emergency',
    className: 'bg-rose-50 text-rose-700 border border-rose-200/60',
  },
};

function getStaffName(person?: Staff | null) {
  return person
    ? `${person.firstName || ''} ${person.lastName || ''}`.trim() ||
        'Unnamed Staff'
    : 'Unnamed Staff';
}

function normalizeStaffId(value: unknown): string | undefined {
  if (!value) return undefined;
  if (typeof value === 'string') return value.trim() || undefined;
  if (typeof value === 'object') {
    const record = value as Record<string, unknown>;
    if (typeof record.$oid === 'string') return record.$oid;
    if (typeof record._id === 'string') return record._id;
    if (typeof record.id === 'string') return record.id;
  }
  return undefined;
}

function normalizeStaffRecord(raw: any): Staff | null {
  if (!raw || typeof raw !== 'object') return null;
  const source = raw.user || raw.account || raw.profile || raw;
  const id =
    normalizeStaffId(raw._id) ||
    normalizeStaffId(raw.id) ||
    normalizeStaffId(source._id) ||
    normalizeStaffId(source.id);
  if (!id) return null;
  return {
    ...raw,
    _id: id,
    firstName: raw.firstName ?? source.firstName ?? source.givenName ?? '',
    lastName: raw.lastName ?? source.lastName ?? source.familyName ?? '',
    role: raw.role ?? source.role ?? source.staffRole ?? source.jobRole ?? '',
    department: raw.department ?? source.department ?? '',
    isActive: raw.isActive ?? source.isActive ?? true,
  };
}

function extractStaffRows(json: any): any[] {
  const data = json?.data ?? json;
  const rows =
    data?.staff ??
    data?.users ??
    data?.accounts ??
    data?.items ??
    data?.results ??
    data?.records ??
    data;
  return Array.isArray(rows) ? rows : [];
}

function normalizeRole(value?: string): string {
  return String(value || '')
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, '_');
}

function getAllowedSurgicalRoles(person?: Staff | null): SurgicalRole[] {
  const role = normalizeRole(person?.role);
  const department = normalizeRole(person?.department);
  const source = `${role} ${department}`;
  if (role.includes('ANESTH') || role.includes('ANAESTH'))
    return [SurgicalRole.ANAESTHETIST];
  if (role.includes('NURSE') || source.includes('NURSING'))
    return [SurgicalRole.SCRUB_NURSE, SurgicalRole.CIRCULATING_NURSE];
  if (
    role.includes('TECHNICIAN') ||
    role.includes('TECHNOLOGIST') ||
    source.includes('THEATRE') ||
    source.includes('THEATER')
  )
    return [SurgicalRole.THEATRE_TECHNICIAN];
  if (
    role.includes('SURGEON') ||
    role === 'DOCTOR' ||
    role === 'PHYSICIAN' ||
    role.includes('MEDICAL_DOCTOR')
  )
    return [SurgicalRole.PRIMARY_SURGEON, SurgicalRole.ASSISTING_SURGEON];
  return [];
}

function getDefaultSurgicalRole(
  person: Staff,
  hasPrimarySurgeon: boolean
): SurgicalRole | undefined {
  const allowed = getAllowedSurgicalRoles(person);
  if (!allowed.length) return undefined;
  if (!hasPrimarySurgeon && allowed.includes(SurgicalRole.PRIMARY_SURGEON))
    return SurgicalRole.PRIMARY_SURGEON;
  if (allowed.includes(SurgicalRole.ASSISTING_SURGEON))
    return SurgicalRole.ASSISTING_SURGEON;
  return allowed[0];
}

function resolveStaffFromValue(
  value: Staff | string | undefined,
  directory: Record<string, Staff>
): Staff | undefined {
  if (!value) return undefined;

  if (typeof value === 'string') {
    return directory[normalizeStaffId(value) || value] || undefined;
  }

  const record = value as Staff & {
    _id?: string | { $oid?: string } | { toHexString?: () => string };
    toHexString?: () => string;
  };

  const id =
    typeof record._id === 'string'
      ? record._id
      : record._id && typeof record._id === 'object'
        ? (record._id as { $oid?: string }).$oid ||
          (typeof (
            record._id as { toHexString?: () => string }
          ).toHexString === 'function'
            ? (record._id as { toHexString: () => string }).toHexString()
            : undefined)
        : typeof record.toHexString === 'function'
          ? record.toHexString()
          : undefined;

  if (id && directory[id]) {
    return directory[id];
  }

  if (record.firstName || record.lastName || record.role || record.department) {
    return record;
  }

  return undefined;
}

function formatLabel(value?: string) {
  if (!value) return 'N/A';

  return value
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default function SurgeryPage() {
  const router = useRouter();

  const [cases, setCases] = useState<SurgeryCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [urgencyFilter, setUrgencyFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('');

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCases, setTotalCases] = useState(0);

  const [selectedCase, setSelectedCase] = useState<SurgeryCase | null>(null);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);

  const [scheduleForm, setScheduleForm] = useState({
    patientId: '',
    leadSurgeonId: '',
    theatreId: '',
    procedureName: '',
    icdCode: '',
    urgency: UrgencyLevel.ELECTIVE,
    scheduledStartTime: '',
    scheduledEndTime: '',
    anesthesiaType: AnesthesiaType.GENERAL,
  });

  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientSearch, setPatientSearch] = useState('');
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  const [staff, setStaff] = useState<Staff[]>([]);
  const [staffDirectory, setStaffDirectory] = useState<Record<string, Staff>>({});
  const [staffSearch, setStaffSearch] = useState('');
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [surgicalTeam, setSurgicalTeam] = useState<SurgicalTeamDraft[]>([]);

  const [catalogueSearch, setCatalogueSearch] = useState('');
  const [catalogues, setCatalogues] = useState<SurgeryPricingCatalogue[]>([]);
  const [selectedCatalogue, setSelectedCatalogue] =
    useState<SurgeryPricingCatalogue | null>(null);
  const [loadingCatalogues, setLoadingCatalogues] = useState(false);

  const fetchPatients = useCallback(async (queryTerm: string = '') => {
    try {
      setLoadingPatients(true);
      const res = await PatientApiService.getPatients({
        search: queryTerm,
        limit: 10,
      });
      setPatients(res.patients || []);
    } catch (error) {
      console.error('Failed to search patients:', error);
      setPatients([]);
    } finally {
      setLoadingPatients(false);
    }
  }, []);

  const fetchCatalogues = useCallback(async (queryTerm: string = '') => {
    try {
      setLoadingCatalogues(true);
      const params = new URLSearchParams();
      params.set('departmentName', 'Surgery');
      params.set('activeOnly', 'true');
      if (queryTerm.trim()) params.set('search', queryTerm.trim());

      const token = localStorage.getItem('token');
      const res = await fetch(
        `${API_BASE_URL}/billing/catalogue/available?${params.toString()}`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          cache: 'no-store',
        }
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          json?.message ||
            json?.error ||
            `Failed to load Surgery pricing catalogues (${res.status})`
        );
      }

      const raw = Array.isArray(json)
        ? json
        : Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json?.data?.items)
            ? json.data.items
            : Array.isArray(json?.items)
              ? json.items
              : [];

      setCatalogues(
        raw.filter(
          (item: SurgeryPricingCatalogue) =>
            item && item._id && item.isActive !== false
        )
      );
    } catch (error) {
      console.error('Failed to load Surgery pricing catalogues:', error);
      setCatalogues([]);
    } finally {
      setLoadingCatalogues(false);
    }
  }, []);

  const fetchStaffDirectory = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/staff?isActive=true`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.message || 'Failed to load staff directory.');
      }

      const rows = extractStaffRows(json);
      const directory = rows.reduce((acc: Record<string, Staff>, raw: any) => {
        const person = normalizeStaffRecord(raw);
        if (person?._id) acc[person._id] = person;
        return acc;
      }, {});

      setStaffDirectory(directory);
    } catch (error) {
      console.error('Failed to load staff directory:', error);
      setStaffDirectory({});
    }
  }, []);

  const fetchStaff = useCallback(async (queryTerm: string = '') => {
    try {
      setLoadingStaff(true);

      const params = new URLSearchParams();
      params.set('isActive', 'true');
      if (queryTerm.trim()) {
        params.set('search', queryTerm.trim());
      }

      const token = localStorage.getItem('token');

      const res = await fetch(`${API_BASE_URL}/staff?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(json?.message || 'Failed to load staff.');
      }

      const normalized = extractStaffRows(json)
        .map(normalizeStaffRecord)
        .filter((person): person is Staff => Boolean(person));
      setStaff(normalized);
      setStaffDirectory((current) => {
        const next = { ...current };
        for (const person of normalized) {
          if (person._id) next[person._id] = person;
        }
        return next;
      });
    } catch (error) {
      console.error('Failed to search staff:', error);
      setStaff([]);
    } finally {
      setLoadingStaff(false);
    }
  }, []);

  useEffect(() => {
    fetchStaffDirectory();
  }, [fetchStaffDirectory]);

  useEffect(() => {
    if (!isScheduleOpen) return;

    const timer = setTimeout(() => {
      fetchPatients(patientSearch);
    }, 300);

    return () => clearTimeout(timer);
  }, [patientSearch, isScheduleOpen, fetchPatients]);

  useEffect(() => {
    if (!isScheduleOpen) return;

    const timer = setTimeout(() => {
      fetchStaff(staffSearch);
    }, 300);

    return () => clearTimeout(timer);
  }, [staffSearch, isScheduleOpen, fetchStaff]);

  useEffect(() => {
    if (!isScheduleOpen) return;

    const timer = setTimeout(() => {
      fetchCatalogues(catalogueSearch);
    }, 300);

    return () => clearTimeout(timer);
  }, [catalogueSearch, isScheduleOpen, fetchCatalogues]);

  const resetScheduleForm = () => {
    setScheduleForm({
      patientId: '',
      leadSurgeonId: '',
      theatreId: '',
      procedureName: '',
      icdCode: '',
      urgency: UrgencyLevel.ELECTIVE,
      scheduledStartTime: '',
      scheduledEndTime: '',
      anesthesiaType: AnesthesiaType.GENERAL,
    });
    setPatients([]);
    setPatientSearch('');
    setSelectedPatient(null);
    setStaff([]);
    setStaffSearch('');
    setSelectedStaff(null);
    setSurgicalTeam([]);
    setCatalogueSearch('');
    setCatalogues([]);
    setSelectedCatalogue(null);
    setActionError(null);
  };

  const addStaffToTeam = () => {
    const staffId = normalizeStaffId(selectedStaff?._id);
    if (!selectedStaff || !staffId) return;
    if (surgicalTeam.some((member) => member.userId === staffId)) return;

    const role = getDefaultSurgicalRole(
      selectedStaff,
      surgicalTeam.some((member) => member.role === SurgicalRole.PRIMARY_SURGEON)
    );

    if (!role) {
      setActionError(
        'This staff member is not eligible for a supported surgical team role. Please select a surgeon, anaesthetist, nurse, or theatre technician.'
      );
      return;
    }

    setSurgicalTeam((current) => [...current, { userId: staffId, role }]);
    if (role === SurgicalRole.PRIMARY_SURGEON) {
      setScheduleForm((prev) => ({ ...prev, leadSurgeonId: staffId }));
    }
    setSelectedStaff(null);
    setStaffSearch('');
  };

  const removeStaffFromTeam = (userId: string) => {
    setSurgicalTeam((current) => {
      const remaining = current.filter((member) => member.userId !== userId);

      const primary = remaining.find(
        (member) => member.role === SurgicalRole.PRIMARY_SURGEON
      );

      if (primary) {
        setScheduleForm((prev) => ({
          ...prev,
          leadSurgeonId: primary.userId,
        }));
      } else {
        setScheduleForm((prev) => ({
          ...prev,
          leadSurgeonId: '',
        }));
      }

      return remaining;
    });
  };

  const updateTeamRole = (userId: string, role: SurgicalRole) => {
    const person = staff.find((item) => normalizeStaffId(item._id) === userId);
    const allowed = getAllowedSurgicalRoles(person);
    if (!person || !allowed.includes(role)) {
      setActionError(
        `${getStaffName(person)} cannot be assigned the ${formatLabel(
          role
        )} role based on the staff record.`
      );
      return;
    }

    setSurgicalTeam((current) => {
      const next =
        role === SurgicalRole.PRIMARY_SURGEON
          ? current.map((member) =>
              member.userId === userId
                ? { ...member, role }
                : member.role === SurgicalRole.PRIMARY_SURGEON
                  ? { ...member, role: SurgicalRole.ASSISTING_SURGEON }
                  : member
            )
          : current.map((member) =>
              member.userId === userId ? { ...member, role } : member
            );

      const primary = next.find(
        (member) => member.role === SurgicalRole.PRIMARY_SURGEON
      );
      setScheduleForm((prev) => ({
        ...prev,
        leadSurgeonId: primary?.userId || '',
      }));
      return next;
    });
  };

  const fetchCases = useCallback(async () => {
    setLoading(true);
    setActionError(null);

    try {
      const token = localStorage.getItem('token');

      const params = new URLSearchParams();

      params.set('page', String(page));
      params.set('limit', '20');

      if (statusFilter !== 'ALL') {
        params.set('status', statusFilter);
      }

      if (dateFilter) {
        params.set('date', dateFilter);
      }

      const res = await fetch(`${API_BASE_URL}/surgery?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(json?.message || 'Failed to load surgical cases.');
      }

      const responseData: SurgeryResponse =
        json?.data ||
        json || {
          cases: [],
          total: 0,
          page: 1,
          totalPages: 1,
        };

      setCases(Array.isArray(responseData.cases) ? responseData.cases : []);
      setTotalCases(responseData.total || 0);
      setTotalPages(responseData.totalPages || 1);
    } catch (error: any) {
      console.error('Failed to fetch surgical cases:', error);
      setCases([]);
      setActionError(error?.message || 'Unable to load surgical cases.');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, dateFilter]);

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  const filteredCases = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return cases
      .filter((surgery) => {
        const patient =
          typeof surgery.patientId === 'object'
            ? surgery.patientId
            : undefined;

        const surgeon =
          typeof surgery.leadSurgeonId === 'object'
            ? surgery.leadSurgeonId
            : undefined;

        const patientName = `${patient?.firstName || ''} ${
          patient?.lastName || ''
        }`.toLowerCase();

        const mrn = patient?.mrn?.toLowerCase() || '';

        const surgeonName = `${surgeon?.firstName || ''} ${
          surgeon?.lastName || ''
        }`.toLowerCase();

        const procedure = surgery.procedureName?.toLowerCase() || '';
        const theatre = surgery.theatreId?.toLowerCase() || '';

        const matchesSearch =
          !query ||
          patientName.includes(query) ||
          mrn.includes(query) ||
          surgeonName.includes(query) ||
          procedure.includes(query) ||
          theatre.includes(query);

        const matchesUrgency =
          urgencyFilter === 'ALL' || surgery.urgency === urgencyFilter;

        return matchesSearch && matchesUrgency;
      })
      .sort((a, b) => {
        const aTime = Date.parse(a.scheduledStartTime || '') || 0;
        const bTime = Date.parse(b.scheduledStartTime || '') || 0;

        const aDate = new Date(aTime);
        const bDate = new Date(bTime);
        const aDay = Date.UTC(
          aDate.getFullYear(),
          aDate.getMonth(),
          aDate.getDate()
        );
        const bDay = Date.UTC(
          bDate.getFullYear(),
          bDate.getMonth(),
          bDate.getDate()
        );

        if (aDay !== bDay) {
          return bDay - aDay;
        }

        const urgencyRank: Record<UrgencyLevel, number> = {
          [UrgencyLevel.EMERGENCY]: 0,
          [UrgencyLevel.URGENT]: 1,
          [UrgencyLevel.ELECTIVE]: 2,
        };
        const urgencyDifference =
          (urgencyRank[a.urgency] ?? 99) - (urgencyRank[b.urgency] ?? 99);

        if (urgencyDifference !== 0) {
          return urgencyDifference;
        }

        return bTime - aTime;
      });
  }, [cases, searchTerm, urgencyFilter]);

  const stats = useMemo(() => {
    const scheduled = cases.filter(
      (item) => item.status === SurgeryStatus.SCHEDULED
    ).length;
    const preOp = cases.filter(
      (item) => item.status === SurgeryStatus.PRE_OP_PREPARATION
    ).length;
    const inProgress = cases.filter(
      (item) => item.status === SurgeryStatus.IN_PROGRESS
    ).length;
    const completed = cases.filter(
      (item) => item.status === SurgeryStatus.COMPLETED
    ).length;
    const recovery = cases.filter(
      (item) => item.status === SurgeryStatus.RECOVERY
    ).length;
    const emergency = cases.filter(
      (item) => item.urgency === UrgencyLevel.EMERGENCY
    ).length;

    // Calculate OT utilization (active rooms in progress vs total theatres)
    const activeTheatres = new Set(
      cases
        .filter((c) => c.status === SurgeryStatus.IN_PROGRESS && c.theatreId)
        .map((c) => c.theatreId.toLowerCase())
    ).size;

    // Revenue calculated from catalogue items or actual procedure fees
    const calculatedRevenue = cases.reduce((sum, item) => {
      const p = (item as any).price || (item as any).fee || (item as any).pricingCatalogueItemId?.price || 0;
      return sum + Number(p);
    }, 0);

    return {
      total: totalCases || cases.length,
      scheduled,
      preOp,
      inProgress,
      completed,
      recovery,
      emergency,
      activeTheatres: activeTheatres || (inProgress > 0 ? inProgress : 0),
      totalRevenue: calculatedRevenue,
    };
  }, [cases, totalCases]);

  // Area sparkline data computed strictly from actual scheduledStartTime of cases
  const sparklineTrend = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const counts: Record<string, number> = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };
    cases.forEach((item) => {
      if (item.scheduledStartTime) {
        const dayName = days[new Date(item.scheduledStartTime).getDay()];
        counts[dayName] = (counts[dayName] || 0) + 1;
      }
    });
    return days.map((day) => ({ name: day, val: counts[day] }));
  }, [cases]);

  // Urgency distribution donut data computed strictly from actual cases
  const urgencyDonutData = useMemo(() => {
    const electiveCount = cases.filter(
      (c) => c.urgency === UrgencyLevel.ELECTIVE
    ).length;
    const urgentCount = cases.filter(
      (c) => c.urgency === UrgencyLevel.URGENT
    ).length;
    const emergencyCount = cases.filter(
      (c) => c.urgency === UrgencyLevel.EMERGENCY
    ).length;

    return [
      {
        name: 'Elective',
        value: electiveCount,
        color: '#0ea5e9',
      },
      {
        name: 'Urgent',
        value: urgentCount,
        color: '#f59e0b',
      },
      {
        name: 'Emergency',
        value: emergencyCount,
        color: '#f87171',
      },
    ];
  }, [cases]);

  // Status breakdown chart data
  const statusChartData = useMemo(() => {
    return [
      { name: 'Scheduled', count: stats.scheduled, color: '#3b82f6' },
      { name: 'Pre-Op', count: stats.preOp, color: '#f59e0b' },
      { name: 'In Progress', count: stats.inProgress, color: '#a855f7' },
      { name: 'Recovery', count: stats.recovery, color: '#06b6d4' },
      { name: 'Completed', count: stats.completed, color: MAIN_COLOR },
    ];
  }, [stats]);

  const handleScheduleSurgery = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setActionError(null);

    try {
      const token = localStorage.getItem('token');

      if (!scheduleForm.patientId) {
        throw new Error('Please select a patient.');
      }

      if (!scheduleForm.leadSurgeonId) {
        throw new Error('Please add a primary surgeon to the surgical team.');
      }

      if (!surgicalTeam.length) {
        throw new Error(
          'Please add at least one staff member to the surgical team.'
        );
      }

      if (loadingCatalogues) {
        throw new Error(
          'Please wait for the Surgery pricing plans to finish loading.'
        );
      }

      if (!catalogues.length) {
        throw new Error(
          'No active Surgery pricing catalogue is available. Create an active Surgery pricing plan in Billing before scheduling this procedure.'
        );
      }

      if (!selectedCatalogue?._id) {
        throw new Error(
          'Please select a Surgery pricing plan before scheduling the procedure.'
        );
      }

      const primary = surgicalTeam.find(
        (member) => member.role === SurgicalRole.PRIMARY_SURGEON
      );
      if (!primary || primary.userId !== scheduleForm.leadSurgeonId) {
        throw new Error(
          'The lead surgeon must be assigned as the primary surgeon in the surgical team.'
        );
      }

      for (const member of surgicalTeam) {
        const person = staff.find(
          (item) => normalizeStaffId(item._id) === member.userId
        );
        if (
          !person ||
          !getAllowedSurgicalRoles(person).includes(
            member.role as SurgicalRole
          )
        ) {
          throw new Error(
            `${getStaffName(
              person
            )} is not eligible for the selected surgical role. Please correct the team before scheduling.`
          );
        }
      }

      const payload = {
        patientId: scheduleForm.patientId,
        leadSurgeonId: scheduleForm.leadSurgeonId,
        surgicalTeam,
        theatreId: scheduleForm.theatreId,
        procedureName: scheduleForm.procedureName,
        icdCode: scheduleForm.icdCode || undefined,
        urgency: scheduleForm.urgency,
        scheduledStartTime: new Date(
          scheduleForm.scheduledStartTime
        ).toISOString(),
        scheduledEndTime: new Date(
          scheduleForm.scheduledEndTime
        ).toISOString(),
        anesthesiaType: scheduleForm.anesthesiaType,
        pricingCatalogueItemId: selectedCatalogue?._id || undefined,
      };

      const res = await fetch(`${API_BASE_URL}/surgery`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(json?.message || 'Failed to schedule surgical case.');
      }

      setIsScheduleOpen(false);
      resetScheduleForm();
      fetchCases();
    } catch (error: any) {
      console.error('Failed to schedule surgery:', error);
      setActionError(error?.message || 'Failed to schedule surgical case.');
    }
  };

  const formatTime = (value?: string) => {
    if (!value) return '--';

    return new Date(value).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDate = (value?: string) => {
    if (!value) return '--';

    return new Date(value).toLocaleDateString([], {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getPatientName = (surgery: SurgeryCase) => {
    if (typeof surgery.patientId === 'string') {
      return 'Patient';
    }

    return `${surgery.patientId?.firstName || 'Unknown'} ${
      surgery.patientId?.lastName || 'Patient'
    }`;
  };

  const getPatientMrn = (surgery: SurgeryCase) => {
    if (typeof surgery.patientId === 'string') {
      return 'MRN unavailable';
    }

    return surgery.patientId?.mrn || 'MRN unavailable';
  };

  const getSurgeonName = (surgery: SurgeryCase) => {
    const resolved = resolveStaffFromValue(
      surgery.leadSurgeonId,
      staffDirectory
    );

    if (!resolved) {
      return 'Assigned Surgeon';
    }

    const fullName = `${resolved.firstName || ''} ${
      resolved.lastName || ''
    }`.trim();
    return fullName || 'Assigned Surgeon';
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
        <span className="text-slate-800 font-extrabold">Surgery & OT Hub</span>
      </div>

      {/* Title & Top Control Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-1">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black tracking-tight text-[#0a1a30]">
              Surgery & Operating Theatre
            </h1>
            <span
              className="text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider text-white shadow-sm"
              style={{ backgroundColor: MAIN_COLOR }}
            >
              OT Live Center
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Schedule, monitor operating theatre occupancy, and orchestrate surgical teams in real time.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchCases}
            className="p-3 bg-white rounded-full border border-slate-200/80 text-slate-600 hover:text-[#0a1a30] hover:shadow-sm transition active:scale-95"
            title="Refresh Surgical Cases"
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
            <span>Schedule Surgery</span>
          </button>
        </div>
      </div>

      {/* Top 4 Metric Cards (Matching Overview Page Design) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Total Surgeries */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-rose-50 text-rose-500 shadow-sm">
              <Stethoscope className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Total Surgeries
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.total}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorSurg" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorSurg)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 2: Operating Theatres */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-emerald-50 text-[#7fc453] shadow-sm">
              <Hospital className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Operating Theatres
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : `${stats.activeTheatres} Active`}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorOT" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorOT)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 3: Active & Pre-Op Cases */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-amber-50 text-amber-500 shadow-sm">
              <Clock3 className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              In Progress & Pre-Op
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.inProgress + stats.preOp}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorActiveCard" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorActiveCard)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 4: Estimated Surgery Revenue */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-cyan-50 text-cyan-500 shadow-sm">
              <DollarSign className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Surgery Revenue Est.
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : `₦${stats.totalRevenue.toLocaleString()}`}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorSurgRev" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorSurgRev)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Analytics Charts & Live OT Grid Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Surgery Workload & Status Breakdown Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Surgical Procedure Workload
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Current case pipeline categorized by lifecycle status
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#7fc453]" />
              <span className="text-xs font-bold text-slate-600">Active Cases</span>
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
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 1 Col: Urgency Breakdown Donut Chart */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Urgency Breakdown
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Distribution of surgical urgency levels
              </p>
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer" />
          </div>

          <div className="h-52 w-full relative my-3 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={urgencyDonutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {urgencyDonutData.map((entry, index) => (
                    <Cell key={`urgency-${index}`} fill={entry.color} />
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
                Surgeries
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
            {urgencyDonutData.map((item) => (
              <div key={item.name} className="flex flex-col items-center text-center">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-[11px] font-bold text-slate-600">{item.name}</span>
                </div>
                <span className="text-sm font-black text-[#0a1a30]">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Operating Theatre Rooms Grid */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black text-[#0a1a30]">
                Operating Theatre Rooms Live Status
              </h2>
              <span className="bg-emerald-50 text-[#7fc453] text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border border-emerald-100">
                Real-Time Monitors
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5 font-medium">
              Live view of active surgical procedure rooms and availability
            </p>
          </div>

          <div className="w-10 h-10 rounded-2xl bg-emerald-50 flex items-center justify-center text-[#7fc453] shadow-sm">
            <Hospital className="w-5 h-5" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {['Theatre 1', 'Theatre 2', 'Theatre 3', 'Theatre 4'].map((theatre) => {
            const theatreCases = cases.filter(
              (item) => item.theatreId?.toLowerCase() === theatre.toLowerCase()
            );

            const activeCase = theatreCases.find(
              (item) => item.status === SurgeryStatus.IN_PROGRESS
            );

            const preOpCase = theatreCases.find(
              (item) => item.status === SurgeryStatus.PRE_OP_PREPARATION
            );

            const isOccupied = Boolean(activeCase);

            return (
              <div
                key={theatre}
                className={`rounded-[24px] border p-5 transition-all duration-200 ${
                  isOccupied
                    ? 'bg-purple-50/40 border-purple-200/80 shadow-sm'
                    : 'bg-slate-50/70 border-slate-200/60 hover:bg-white hover:shadow-md'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        isOccupied ? 'bg-purple-600 animate-pulse' : 'bg-[#7fc453]'
                      }`}
                    />
                    <span className="text-sm font-black text-[#0a1a30]">
                      {theatre}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                      isOccupied
                        ? 'bg-purple-100 text-purple-700'
                        : preOpCase
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-emerald-100 text-[#7fc453]'
                    }`}
                  >
                    {isOccupied ? 'In Surgery' : preOpCase ? 'Pre-Op' : 'Available'}
                  </span>
                </div>

                {activeCase ? (
                  <div className="mt-4 space-y-1.5 pt-3 border-t border-purple-100">
                    <p className="text-xs font-black text-purple-900 truncate">
                      {activeCase.procedureName}
                    </p>
                    <p className="text-[11px] font-bold text-slate-500">
                      Surgeon: {getSurgeonName(activeCase)}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Time: {formatTime(activeCase.scheduledStartTime)} - {formatTime(activeCase.scheduledEndTime)}
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 space-y-1 pt-3 border-t border-slate-200/60">
                    <p className="text-xs font-bold text-slate-600">
                      {theatreCases.length} scheduled case{theatreCases.length === 1 ? '' : 's'} today
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium">
                      Ready for next procedure
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Surgery Table & Filters Section */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
        {/* Table Header Controls */}
        <div className="p-6 border-b border-slate-100 flex flex-col xl:flex-row items-center justify-between gap-4 bg-slate-50/40">
          <div className="relative w-full xl:w-96">
            <Search className="w-4 h-4 absolute left-4 top-3.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              placeholder="Search patient, MRN, procedure, surgeon, theatre..."
              className="w-full pl-11 pr-4 py-3 text-xs rounded-full border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
            <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 shadow-sm">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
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
                <option value={SurgeryStatus.SCHEDULED}>Scheduled</option>
                <option value={SurgeryStatus.PRE_OP_PREPARATION}>Pre-Op</option>
                <option value={SurgeryStatus.IN_PROGRESS}>In Progress</option>
                <option value={SurgeryStatus.RECOVERY}>Recovery</option>
                <option value={SurgeryStatus.COMPLETED}>Completed</option>
                <option value={SurgeryStatus.CANCELLED}>Cancelled</option>
              </select>
            </div>

            <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 shadow-sm">
              <span>Urgency:</span>
              <select
                value={urgencyFilter}
                onChange={(e) => {
                  setUrgencyFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent focus:outline-none cursor-pointer font-bold text-[#0a1a30]"
              >
                <option value="ALL">All Urgencies</option>
                <option value={UrgencyLevel.ELECTIVE}>Elective</option>
                <option value={UrgencyLevel.URGENT}>Urgent</option>
                <option value={UrgencyLevel.EMERGENCY}>Emergency</option>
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

        {/* Surgery Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1100px]">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                <th className="py-4 px-6">Patient</th>
                <th className="py-4 px-6">Procedure</th>
                <th className="py-4 px-6">Theatre</th>
                <th className="py-4 px-6">Lead Surgeon</th>
                <th className="py-4 px-6">Schedule</th>
                <th className="py-4 px-6">Urgency</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {loading ? (
                <TableSkeleton />
              ) : filteredCases.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center">
                    <div className="max-w-xs mx-auto space-y-3">
                      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                        <Hospital className="w-6 h-6" />
                      </div>
                      <p className="text-sm font-bold text-slate-700">
                        No surgical cases found
                      </p>
                      <p className="text-xs text-slate-400 font-medium">
                        Try adjusting search parameters or schedule a new procedure.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredCases.map((surgery) => {
                  const patientName = getPatientName(surgery);
                  const patientMrn = getPatientMrn(surgery);
                  const surgeonName = getSurgeonName(surgery);

                  const status =
                    statusConfig[surgery.status] ||
                    statusConfig[SurgeryStatus.SCHEDULED];

                  const urgency =
                    urgencyConfig[surgery.urgency] ||
                    urgencyConfig[UrgencyLevel.ELECTIVE];

                  const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
                    patientName
                  )}`;

                  return (
                    <tr
                      key={surgery._id}
                      className="hover:bg-slate-50/80 transition-all duration-150 group"
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <img
                            src={avatarUrl}
                            alt={patientName}
                            className="w-10 h-10 rounded-2xl bg-slate-100 border border-slate-200/60 shrink-0"
                          />
                          <div>
                            <div className="font-extrabold text-[#0a1a30] text-sm group-hover:text-[#7fc453] transition-colors">
                              {patientName}
                            </div>
                            <div className="text-[11px] font-mono text-slate-400 font-semibold">
                              MRN: {patientMrn}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6 max-w-[220px]">
                        <div className="font-extrabold text-slate-800 line-clamp-2">
                          {surgery.procedureName}
                        </div>
                        {surgery.icdCode && (
                          <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                            ICD: {surgery.icdCode}
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
                            <Hospital className="w-4 h-4" />
                          </div>
                          <span className="font-bold text-slate-800">
                            {surgery.theatreId}
                          </span>
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#7fc453] flex items-center justify-center">
                            <Stethoscope className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-800 whitespace-nowrap">
                              {surgeonName}
                            </p>
                            <p className="text-[10px] text-slate-400 font-medium">
                              {surgery.surgicalTeam?.length || 0} team member(s)
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <div className="font-bold text-slate-800 whitespace-nowrap">
                          {formatTime(surgery.scheduledStartTime)} —{' '}
                          {formatTime(surgery.scheduledEndTime)}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5 font-medium">
                          {formatDate(surgery.scheduledStartTime)}
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${urgency.className}`}
                        >
                          {surgery.urgency === UrgencyLevel.EMERGENCY && (
                            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                          )}
                          {urgency.label}
                        </span>
                      </td>

                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${status.className}`}
                        >
                          {surgery.status === SurgeryStatus.IN_PROGRESS && (
                            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                          )}
                          {status.label}
                        </span>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedCase(surgery)}
                            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                            title="Quick View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() =>
                              router.push(`/hms/surgery/${surgery._id}`)
                            }
                            className="px-3 py-1.5 rounded-full bg-[#7fc453]/10 hover:bg-[#7fc453] text-[#7fc453] hover:text-white text-xs font-extrabold transition-all"
                          >
                            Manage Case
                          </button>
                        </div>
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
            <strong className="text-slate-900">{totalPages}</strong> (Total {totalCases} Cases)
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
              onClick={() =>
                setPage((current) => Math.min(current + 1, totalPages))
              }
              className="p-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Details Modal Drawer */}
      {selectedCase && (
        <SurgeryDetailsModal
          surgery={selectedCase}
          onClose={() => setSelectedCase(null)}
          formatTime={formatTime}
          formatDate={formatDate}
          getPatientName={getPatientName}
          getPatientMrn={getPatientMrn}
          getSurgeonName={getSurgeonName}
          staffDirectory={staffDirectory}
        />
      )}

      {/* Schedule Surgery Drawer Modal */}
      {isScheduleOpen && (
        <ScheduleSurgeryModal
          form={scheduleForm}
          setForm={setScheduleForm}
          onClose={() => setIsScheduleOpen(false)}
          onSubmit={handleScheduleSurgery}
          patients={patients}
          patientSearch={patientSearch}
          setPatientSearch={setPatientSearch}
          loadingPatients={loadingPatients}
          selectedPatient={selectedPatient}
          setSelectedPatient={setSelectedPatient}
          setPatients={setPatients}
          staff={staff}
          staffSearch={staffSearch}
          setStaffSearch={setStaffSearch}
          loadingStaff={loadingStaff}
          selectedStaff={selectedStaff}
          setSelectedStaff={setSelectedStaff}
          surgicalTeam={surgicalTeam}
          addStaffToTeam={addStaffToTeam}
          removeStaffFromTeam={removeStaffFromTeam}
          updateTeamRole={updateTeamRole}
          catalogueSearch={catalogueSearch}
          setCatalogueSearch={setCatalogueSearch}
          catalogues={catalogues}
          selectedCatalogue={selectedCatalogue}
          setSelectedCatalogue={setSelectedCatalogue}
          loadingCatalogues={loadingCatalogues}
        />
      )}
    </div>
  );
}

function TableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, index) => (
        <tr key={index} className="animate-pulse border-b border-slate-100">
          <td className="py-4 px-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-slate-200" />
              <div>
                <div className="h-4 bg-slate-200 rounded-lg w-28 mb-1.5" />
                <div className="h-3 bg-slate-100 rounded-lg w-20" />
              </div>
            </div>
          </td>
          <td className="py-4 px-6">
            <div className="h-4 bg-slate-200 rounded-lg w-40" />
          </td>
          <td className="py-4 px-6">
            <div className="h-8 bg-slate-100 rounded-xl w-24" />
          </td>
          <td className="py-4 px-6">
            <div className="h-4 bg-slate-200 rounded-lg w-28" />
          </td>
          <td className="py-4 px-6">
            <div className="h-4 bg-slate-200 rounded-lg w-32 mb-1" />
            <div className="h-3 bg-slate-100 rounded-lg w-20" />
          </td>
          <td className="py-4 px-6">
            <div className="h-6 bg-slate-200 rounded-full w-20" />
          </td>
          <td className="py-4 px-6">
            <div className="h-6 bg-slate-200 rounded-full w-24" />
          </td>
          <td className="py-4 px-6">
            <div className="h-8 bg-slate-200 rounded-xl w-16 ml-auto" />
          </td>
        </tr>
      ))}
    </>
  );
}

function SurgeryDetailsModal({
  surgery,
  onClose,
  formatTime,
  formatDate,
  getPatientName,
  getPatientMrn,
  getSurgeonName,
  staffDirectory,
}: {
  surgery: SurgeryCase;
  onClose: () => void;
  formatTime: (value?: string) => string;
  formatDate: (value?: string) => string;
  getPatientName: (surgery: SurgeryCase) => string;
  getPatientMrn: (surgery: SurgeryCase) => string;
  getSurgeonName: (surgery: SurgeryCase) => string;
  staffDirectory: Record<string, Staff>;
}) {
  const status =
    statusConfig[surgery.status] || statusConfig[SurgeryStatus.SCHEDULED];
  const urgency =
    urgencyConfig[surgery.urgency] || urgencyConfig[UrgencyLevel.ELECTIVE];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-[32px] max-w-3xl w-full max-h-[90vh] shadow-2xl my-8 overflow-y-auto border border-slate-100">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-black text-[#0a1a30]">
                Surgical Case Details
              </h2>
              <span
                className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase ${status.className}`}
              >
                {status.label}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 font-mono">
              Case ID: {surgery._id}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InfoCard
              label="Patient"
              value={getPatientName(surgery)}
              secondary={getPatientMrn(surgery)}
            />

            <InfoCard
              label="Procedure"
              value={surgery.procedureName}
              secondary={
                surgery.icdCode ? `ICD Code: ${surgery.icdCode}` : 'No ICD code'
              }
            />

            <InfoCard
              label="Lead Surgeon"
              value={getSurgeonName(surgery)}
              secondary="Primary attending surgeon"
            />

            <InfoCard
              label="Theatre & Schedule"
              value={surgery.theatreId}
              secondary={`${formatDate(
                surgery.scheduledStartTime
              )} • ${formatTime(
                surgery.scheduledStartTime
              )} - ${formatTime(surgery.scheduledEndTime)}`}
            />

            <InfoCard
              label="Anaesthesia Type"
              value={surgery.anesthesiaType}
              secondary="Planned anaesthesia protocol"
            />

            <InfoCard
              label="Surgical Urgency"
              value={urgency.label}
              secondary="Priority level"
            />
          </div>

          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3">
              Operating Theatre Team
            </h3>

            <div className="border border-slate-100 rounded-2xl overflow-hidden divide-y divide-slate-100">
              {surgery.surgicalTeam && surgery.surgicalTeam.length > 0 ? (
                surgery.surgicalTeam.map((member, index) => {
                  const resolvedStaff = resolveStaffFromValue(
                    member.userId,
                    staffDirectory
                  );

                  const name = resolvedStaff
                    ? `${resolvedStaff.firstName || ''} ${
                        resolvedStaff.lastName || ''
                      }`.trim() || 'Assigned Staff'
                    : 'Assigned Staff';

                  return (
                    <div
                      key={`${member.role}-${index}`}
                      className="px-4 py-3 flex items-center justify-between bg-slate-50/40"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#7fc453] flex items-center justify-center">
                          <Users className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800">
                            {name}
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium">
                            {member.role.replaceAll('_', ' ')}
                          </p>
                        </div>
                      </div>

                      {member.credentialVerified && (
                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                          Credential Verified
                        </span>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="p-5 text-xs text-slate-400 text-center font-medium">
                  No additional surgical team members registered.
                </div>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3">
              Surgical Readiness & Safety Checklist
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <ReadinessItem
                label="Pre-Op Assessment"
                completed={surgery.preOpAssessment?.clearedForSurgery === true}
              />
              <ReadinessItem
                label="WHO Sign In"
                completed={surgery.whoChecklist?.signIn?.completed === true}
              />
              <ReadinessItem
                label="WHO Time Out"
                completed={surgery.whoChecklist?.timeOut?.completed === true}
              />
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-all shadow-sm"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function InfoCard({
  label,
  value,
  secondary,
}: {
  label: string;
  value: string;
  secondary?: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className="text-sm font-black text-[#0a1a30] mt-1">{value}</p>
      {secondary && (
        <p className="text-[10px] text-slate-400 mt-1 font-medium">{secondary}</p>
      )}
    </div>
  );
}

function ReadinessItem({
  label,
  completed,
}: {
  label: string;
  completed: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 transition ${
        completed
          ? 'bg-emerald-50/60 border-emerald-200/60'
          : 'bg-amber-50/60 border-amber-200/60'
      }`}
    >
      <div className="flex items-center gap-2">
        {completed ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
        ) : (
          <Clock3 className="w-4 h-4 text-amber-600" />
        )}
        <span
          className={`text-xs font-bold ${
            completed ? 'text-emerald-700' : 'text-amber-700'
          }`}
        >
          {completed ? 'Complete' : 'Pending'}
        </span>
      </div>
      <p className="text-[10px] font-bold text-slate-500 mt-2">{label}</p>
    </div>
  );
}

function ScheduleSurgeryModal({
  form,
  setForm,
  onClose,
  onSubmit,
  patients,
  patientSearch,
  setPatientSearch,
  loadingPatients,
  selectedPatient,
  setSelectedPatient,
  setPatients,
  staff,
  staffSearch,
  setStaffSearch,
  loadingStaff,
  selectedStaff,
  setSelectedStaff,
  surgicalTeam,
  addStaffToTeam,
  removeStaffFromTeam,
  updateTeamRole,
  catalogueSearch,
  setCatalogueSearch,
  catalogues,
  selectedCatalogue,
  setSelectedCatalogue,
  loadingCatalogues,
}: {
  form: {
    patientId: string;
    leadSurgeonId: string;
    theatreId: string;
    procedureName: string;
    icdCode: string;
    urgency: UrgencyLevel;
    scheduledStartTime: string;
    scheduledEndTime: string;
    anesthesiaType: AnesthesiaType;
  };
  setForm: React.Dispatch<React.SetStateAction<typeof form>>;
  onClose: () => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  patients: Patient[];
  patientSearch: string;
  setPatientSearch: React.Dispatch<React.SetStateAction<string>>;
  loadingPatients: boolean;
  selectedPatient: Patient | null;
  setSelectedPatient: React.Dispatch<React.SetStateAction<Patient | null>>;
  setPatients: React.Dispatch<React.SetStateAction<Patient[]>>;
  staff: Staff[];
  staffSearch: string;
  setStaffSearch: React.Dispatch<React.SetStateAction<string>>;
  loadingStaff: boolean;
  selectedStaff: Staff | null;
  setSelectedStaff: React.Dispatch<React.SetStateAction<Staff | null>>;
  surgicalTeam: SurgicalTeamDraft[];
  addStaffToTeam: () => void;
  removeStaffFromTeam: (userId: string) => void;
  updateTeamRole: (userId: string, role: SurgicalRole) => void;
  catalogueSearch: string;
  setCatalogueSearch: React.Dispatch<React.SetStateAction<string>>;
  catalogues: SurgeryPricingCatalogue[];
  selectedCatalogue: SurgeryPricingCatalogue | null;
  setSelectedCatalogue: React.Dispatch<
    React.SetStateAction<SurgeryPricingCatalogue | null>
  >;
  loadingCatalogues: boolean;
}) {
  const displayStaff = staff.filter((person) => {
    const id = normalizeStaffId(person._id);
    return Boolean(
      id &&
        person.isActive !== false &&
        getAllowedSurgicalRoles(person).length &&
        !surgicalTeam.some((member) => member.userId === id)
    );
  });

  const getPersonName = (person?: Patient | Staff | null) =>
    person
      ? `${person.firstName || ''} ${person.lastName || ''}`.trim() ||
        'Unnamed Person'
      : '';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-[32px] max-w-3xl w-full max-h-[90vh] shadow-2xl my-8 overflow-y-auto border border-slate-100">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-black text-[#0a1a30]">
                Schedule Surgery
              </h2>
              <span
                className="text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider"
                style={{ backgroundColor: MAIN_COLOR }}
              >
                Surgical Workflow
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 font-medium">
              Select patient, pricing plan, and assign qualified surgical team members.
            </p>
          </div>

          <button
            onClick={onClose}
            type="button"
            className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-5">
          {/* Patient Search */}
          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
              Patient *
            </label>

            {selectedPatient ? (
              <div className="flex items-center justify-between p-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/50">
                <div>
                  <p className="text-xs font-black text-[#0a1a30]">
                    {getPersonName(selectedPatient)}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5 font-mono">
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
                  Change Patient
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
                    className={`${inputClass} pl-10 pr-20`}
                  />
                  {loadingPatients && (
                    <span className="absolute right-3.5 top-3.5 text-[10px] text-slate-400 font-medium">
                      Searching...
                    </span>
                  )}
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
                            setForm((prev) => ({
                              ...prev,
                              patientId: patient._id || '',
                            }));
                            setPatientSearch('');
                            setPatients([]);
                          }}
                          className="w-full text-left px-4 py-3 hover:bg-slate-50 transition"
                        >
                          <p className="text-xs font-bold text-[#0a1a30]">
                            {patient.firstName} {patient.lastName}
                          </p>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                            MRN: {patient.mrn || 'N/A'}
                          </p>
                        </button>
                      ))
                    ) : (
                      <div className="p-4 text-center text-xs text-slate-400">
                        {loadingPatients
                          ? 'Searching patients...'
                          : 'No matching patients found.'}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Pricing Catalogue */}
          <div className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs font-black text-[#0a1a30]">
                  Surgery Pricing Plan *
                </p>
                <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                  Select the catalogue pricing tier for this procedure
                </p>
              </div>
              <CreditCard className="w-4 h-4 text-[#7fc453]" />
            </div>

            <div className="relative mb-3">
              <Search className="absolute left-3.5 top-3.5 w-3.5 h-3.5 text-slate-400" />
              <input
                value={catalogueSearch}
                onChange={(e) => setCatalogueSearch(e.target.value)}
                placeholder="Search Surgery pricing plans..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:border-[#7fc453]"
              />
            </div>

            {loadingCatalogues ? (
              <div className="p-4 rounded-xl bg-white border border-slate-100 text-xs text-slate-400 flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Loading Surgery pricing plans...
              </div>
            ) : catalogues.length === 0 ? (
              <div className="p-4 rounded-xl bg-white border border-amber-100 text-xs text-amber-700 font-medium">
                No active Surgery pricing catalogue available.
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {catalogues.map((catalogue) => {
                  const selected = selectedCatalogue?._id === catalogue._id;
                  const name =
                    catalogue.planName ||
                    catalogue.name ||
                    catalogue.code ||
                    'Surgery Pricing Plan';
                  let money = 'Price not set';
                  if (typeof catalogue.price === 'number') {
                    try {
                      money = new Intl.NumberFormat('en-NG', {
                        style: 'currency',
                        currency: catalogue.currency || 'NGN',
                        maximumFractionDigits: 2,
                      }).format(catalogue.price);
                    } catch {
                      money = `${catalogue.currency || 'NGN'} ${catalogue.price.toLocaleString()}`;
                    }
                  }

                  return (
                    <button
                      key={catalogue._id}
                      type="button"
                      onClick={() => setSelectedCatalogue(catalogue)}
                      className={`w-full text-left p-3 rounded-xl border transition-all ${
                        selected
                          ? 'border-[#7fc453] bg-emerald-50/50 ring-2 ring-[#7fc453]/20'
                          : 'border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 truncate">
                            {name}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                            {catalogue.code || 'SURGERY_PROCEDURE'}
                            {catalogue.version
                              ? ` • Version ${catalogue.version}`
                              : ''}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-xs font-black text-[#7fc453]">
                            {money}
                          </p>
                          {selected && (
                            <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#7fc453] mt-0.5">
                              Selected
                            </p>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Surgical Team */}
          <div className="border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between mb-2">
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Surgical Team Assignment *
                </label>
                <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                  Assign qualified surgeon, anaesthetist, scrub & circulating nurses.
                </p>
              </div>

              <span className="text-[10px] font-extrabold text-[#7fc453] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                {surgicalTeam.length} member{surgicalTeam.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="relative">
              <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={staffSearch}
                onChange={(e) => setStaffSearch(e.target.value)}
                placeholder="Search staff by name, role or department..."
                className={`${inputClass} pl-10 pr-20`}
              />
              {loadingStaff && (
                <span className="absolute right-3.5 top-3.5 text-[10px] text-slate-400 font-medium">
                  Searching...
                </span>
              )}
            </div>

            {staffSearch.trim() && (
              <div className="mt-2 border border-slate-100 rounded-2xl overflow-hidden bg-white shadow-md max-h-56 overflow-y-auto divide-y divide-slate-100">
                {displayStaff.length ? (
                  displayStaff.map((person) => (
                    <button
                      type="button"
                      key={person._id}
                      onClick={() => setSelectedStaff(person)}
                      className="w-full text-left px-4 py-3 hover:bg-slate-50 transition"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold text-slate-800">
                            {getPersonName(person)}
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                            {person.role || 'Staff'}
                            {person.department
                              ? ` • ${person.department}`
                              : ''}
                          </p>
                        </div>
                        <span className="text-[10px] font-bold text-[#7fc453]">
                          Select
                        </span>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="p-4 text-center text-xs text-slate-400">
                    {loadingStaff ? 'Searching staff...' : 'No staff found.'}
                  </div>
                )}
              </div>
            )}

            {selectedStaff && (
              <div className="mt-3 flex items-center gap-3">
                <div className="flex-1 p-3 rounded-2xl border border-emerald-200 bg-emerald-50/40">
                  <p className="text-xs font-bold text-slate-800">
                    {getStaffName(selectedStaff)}
                  </p>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                    {selectedStaff.role || 'Staff'}
                    {selectedStaff.department
                      ? ` • ${selectedStaff.department}`
                      : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addStaffToTeam}
                  className="px-5 py-3 text-white text-xs font-bold rounded-xl shadow-md transition active:scale-95"
                  style={{ backgroundColor: MAIN_COLOR }}
                >
                  Add to Team
                </button>
              </div>
            )}

            {surgicalTeam.length > 0 && (
              <div className="mt-4 space-y-2">
                {surgicalTeam.map((member) => {
                  const person = staff.find(
                    (item) => normalizeStaffId(item._id) === member.userId
                  );

                  return (
                    <div
                      key={member.userId}
                      className="flex flex-col sm:flex-row sm:items-center gap-3 p-3.5 rounded-2xl border border-slate-100 bg-slate-50/60"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#7fc453] flex items-center justify-center shrink-0">
                          <Users className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 truncate">
                            {getPersonName(person)}
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium">
                            {person?.department || person?.role || 'Staff'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={member.role}
                          onChange={(e) =>
                            updateTeamRole(
                              member.userId,
                              e.target.value as SurgicalRole
                            )
                          }
                          className="px-3 py-2 text-[10px] font-bold rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-none focus:border-[#7fc453]"
                        >
                          {getAllowedSurgicalRoles(person).map((role) => (
                            <option key={role} value={role}>
                              {String(role).replace(/_/g, ' ')}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => removeStaffFromTeam(member.userId)}
                          className="px-3 py-2 rounded-xl bg-rose-50 text-rose-600 text-[10px] font-bold hover:bg-rose-100"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Theatre Room">
              <input
                required
                value={form.theatreId}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    theatreId: e.target.value,
                  }))
                }
                placeholder="e.g. Theatre 1"
                className={inputClass}
              />
            </FormField>

            <FormField label="Procedure Name">
              <input
                required
                value={form.procedureName}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    procedureName: e.target.value,
                  }))
                }
                placeholder="e.g. Appendectomy"
                className={inputClass}
              />
            </FormField>

            <FormField label="ICD Code">
              <input
                value={form.icdCode}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    icdCode: e.target.value,
                  }))
                }
                placeholder="Optional ICD-10 code"
                className={inputClass}
              />
            </FormField>

            <FormField label="Surgical Urgency">
              <select
                value={form.urgency}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    urgency: e.target.value as UrgencyLevel,
                  }))
                }
                className={inputClass}
              >
                <option value={UrgencyLevel.ELECTIVE}>Elective</option>
                <option value={UrgencyLevel.URGENT}>Urgent</option>
                <option value={UrgencyLevel.EMERGENCY}>Emergency</option>
              </select>
            </FormField>

            <FormField label="Scheduled Start Time">
              <input
                required
                type="datetime-local"
                value={form.scheduledStartTime}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    scheduledStartTime: e.target.value,
                  }))
                }
                className={inputClass}
              />
            </FormField>

            <FormField label="Scheduled End Time">
              <input
                required
                type="datetime-local"
                value={form.scheduledEndTime}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    scheduledEndTime: e.target.value,
                  }))
                }
                className={inputClass}
              />
            </FormField>

            <FormField label="Anaesthesia Type">
              <select
                value={form.anesthesiaType}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    anesthesiaType: e.target.value as AnesthesiaType,
                  }))
                }
                className={inputClass}
              >
                {Object.values(AnesthesiaType).map((type) => (
                  <option key={type} value={type}>
                    {formatLabel(type)}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-8 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95"
              style={{ backgroundColor: MAIN_COLOR }}
            >
              Schedule Surgery
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="space-y-1.5 block">
      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
        {label}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  'w-full px-4 py-3 text-xs rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm';
