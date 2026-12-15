'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  Plus,
  Clock,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  X,
  Search,
  Users,
  ListOrdered,
  Bell,
  Settings2,
  UserCheck,
  UserX,
  ArrowRightLeft,
  Activity,
  ShieldAlert,
  CheckCircle2,
  Phone,
  Mail,
  Video,
  Zap,
  Building,
  Loader2,
} from 'lucide-react';

import { AppointmentApiService, API_BASE_URL, getAuthHeaders, getAccessToken } from '@/services/appointment.service';
import { PatientApiService } from '@/services/patient.service';
import { departmentService, Department } from '@/services/department.service';
import {
  IAppointment,
  AppointmentStatus,
  AppointmentType,
  CreateAppointmentDTO,
  IPopulatedPatient,
  IPopulatedDoctor,
  IQueueTicket,
  QueuePriority,
  QueueTicketStatus,
} from '@/types/appointment';
import { IPatient } from '@/types/patient';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const MAIN_COLOR = '#7fc453';
const SECONDARY_COLOR = '#0a1a30';

const REASON_TEMPLATES = [
  'Routine Follow-up Consultation',
  'General Medical Consultation',
  'Chronic Condition Management & Review',
  'Acute Symptoms / Urgent Evaluation',
  'Prescription & Medication Refill',
  'Pre-operative Clinical Assessment',
  'Post-surgical Recovery Follow-up',
  'Diagnostic Test & Lab Results Review',
];

interface SmartCreateAppointmentDTO extends CreateAppointmentDTO {
  department?: string;
  priority?: QueuePriority;
  source?: string;
  reminderPolicyMinutes?: number[];
}

interface ScheduleAvailability {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

interface ScheduleBlockedTime {
  startAt: string;
  endAt: string;
  reason?: string;
}

interface ScheduleRule {
  type: AppointmentType;
  durationMinutes: number;
  bufferMinutes?: number;
}

interface QueueRules {
  appointmentWeight: number;
  arrivalWeight: number;
  priorityWeight: number;
  delayWeight: number;
}

interface CreateScheduleDTO {
  providerId: string;
  department?: string;
  timezone?: string;
  availability: ScheduleAvailability[];
  blockedTimes: ScheduleBlockedTime[];
  rules: ScheduleRule[];
  queueRules: QueueRules;
  reminderMinutes: number[];
  active: boolean;
}

const getLocalDateString = (date = new Date()): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatDateDisplay = (dateString?: string | null): string => {
  if (!dateString) return 'N/A';
  const [year, month, day] = dateString.split('T')[0].split('-');
  if (year && month && day) {
    const d = new Date(Number(year), Number(month) - 1, Number(day));
    return d.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
  return new Date(dateString).toLocaleDateString();
};

const STATUS_BADGE_STYLES: Record<AppointmentStatus, string> = {
  [AppointmentStatus.SCHEDULED]: 'bg-blue-50 text-blue-700 border-blue-200',
  [AppointmentStatus.CHECKED_IN]: 'bg-purple-50 text-purple-700 border-purple-200',
  [AppointmentStatus.IN_PROGRESS]: 'bg-amber-50 text-amber-700 border-amber-200',
  [AppointmentStatus.COMPLETED]: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  [AppointmentStatus.CANCELLED]: 'bg-rose-50 text-rose-700 border-rose-200',
  [AppointmentStatus.NO_SHOW]: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<IAppointment[]>([]);
  const [chartAppointments, setChartAppointments] = useState<IAppointment[]>([]);
  const [queue, setQueue] = useState<IQueueTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [queueLoading, setQueueLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [queueError, setQueueError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'calendar' | 'queue'>('calendar');

  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedDate, setSelectedDate] = useState(getLocalDateString());
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [queuePriority, setQueuePriority] = useState<string>('ALL');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadChartAppointments = useCallback(async () => {
    try {
      const query: Record<string, unknown> = { limit: 200 };
      if (selectedDepartment) query.department = selectedDepartment;
      if (selectedDoctor) query.doctorId = selectedDoctor;
      const res = await AppointmentApiService.getAppointments(query as any);
      setChartAppointments(Array.isArray(res?.appointments) ? res.appointments : []);
    } catch (err) {
      console.error('Failed to load chart appointments', err);
    }
  }, [selectedDepartment, selectedDoctor]);

  useEffect(() => {
    void loadChartAppointments();
  }, [loadChartAppointments]);

  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isCheckInModalOpen, setIsCheckInModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<IAppointment | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<IQueueTicket | null>(null);

  const [patients, setPatients] = useState<IPatient[]>([]);
  const [doctors, setDoctors] = useState<IPopulatedDoctor[]>([]);
  const [patientSearch, setPatientSearch] = useState('');
  const [doctorSearch, setDoctorSearch] = useState('');
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [liveConnected, setLiveConnected] = useState(false);
  const [authWarning, setAuthWarning] = useState<string | null>(null);

  const [departmentsList, setDepartmentsList] = useState<Department[]>([]);
  const [isManageDepartmentsOpen, setIsManageDepartmentsOpen] = useState(false);
  const [newDeptForm, setNewDeptForm] = useState({ name: '', code: '', description: '' });
  const [deptSubmitting, setDeptSubmitting] = useState(false);
  const [deptError, setDeptError] = useState<string | null>(null);

  const loadDepartments = useCallback(async () => {
    try {
      const list = await departmentService.getDepartments();
      setDepartmentsList(list);
    } catch (err) {
      console.error('Failed to load departments', err);
    }
  }, []);

  useEffect(() => {
    void loadDepartments();
  }, [loadDepartments]);

  const handleCreateDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeptForm.name.trim()) return;
    try {
      setDeptSubmitting(true);
      setDeptError(null);
      await departmentService.createDepartment(newDeptForm);
      setNewDeptForm({ name: '', code: '', description: '' });
      await loadDepartments();
    } catch (err: any) {
      setDeptError(err.message || 'Failed to create department');
    } finally {
      setDeptSubmitting(false);
    }
  };

  const handleDeleteDepartment = async (id: string) => {
    if (!confirm('Are you sure you want to delete this department?')) return;
    try {
      await departmentService.deleteDepartment(id);
      await loadDepartments();
    } catch (err: any) {
      alert(err.message || 'Failed to delete department');
    }
  };

  const [bookForm, setBookForm] = useState<SmartCreateAppointmentDTO>({
    patientId: '',
    doctorId: '',
    appointmentDate: selectedDate,
    startTime: '09:00',
    endTime: '',
    type: AppointmentType.CONSULTATION,
    department: '',
    priority: QueuePriority.ROUTINE,
    source: 'FRONT_DESK',
    reminderPolicyMinutes: [1440, 120],
    reason: '',
    notes: '',
  } as SmartCreateAppointmentDTO);

  const [statusForm, setStatusForm] = useState({
    status: AppointmentStatus.SCHEDULED,
    notes: '',
  });

  const [checkInForm, setCheckInForm] = useState({
    priority: QueuePriority.ROUTINE,
    notes: '',
  });

  const [scheduleForm, setScheduleForm] = useState<CreateScheduleDTO>({
    providerId: '',
    department: '',
    timezone: 'Africa/Lagos',
    availability: [
      { dayOfWeek: 1, startTime: '08:00', endTime: '17:00' },
      { dayOfWeek: 2, startTime: '08:00', endTime: '17:00' },
      { dayOfWeek: 3, startTime: '08:00', endTime: '17:00' },
      { dayOfWeek: 4, startTime: '08:00', endTime: '17:00' },
      { dayOfWeek: 5, startTime: '08:00', endTime: '17:00' },
    ],
    blockedTimes: [],
    rules: [
      { type: AppointmentType.CONSULTATION, durationMinutes: 30, bufferMinutes: 0 },
      { type: AppointmentType.FOLLOW_UP, durationMinutes: 20, bufferMinutes: 0 },
    ],
    queueRules: { appointmentWeight: 1, arrivalWeight: 1, priorityWeight: 10, delayWeight: 2 },
    reminderMinutes: [1440, 120],
    active: true,
  } as CreateScheduleDTO);

  const loadAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const query: Record<string, unknown> = { page, limit: 25 };
      if (selectedStatus !== 'ALL') query.status = selectedStatus;
      if (selectedDate) query.date = selectedDate;
      if (selectedDepartment) query.department = selectedDepartment;
      if (selectedDoctor) query.doctorId = selectedDoctor;
      const res = await AppointmentApiService.getAppointments(query as any);
      const safeAppointments = Array.isArray(res?.appointments) ? res.appointments : [];
      setAppointments(safeAppointments);
      setTotalPages(Number(res?.pages) > 0 ? Number(res.pages) : 1);
    } catch (err: any) {
      setError(err.message || 'Failed to load appointments');
    } finally {
      setLoading(false);
    }
  }, [page, selectedStatus, selectedDate, selectedDepartment, selectedDoctor]);

  const loadQueue = useCallback(async () => {
    try {
      setQueueLoading(true);
      setQueueError(null);
      const tickets = await AppointmentApiService.getQueue({
        date: selectedDate,
        department: selectedDepartment || undefined,
        providerId: selectedDoctor || undefined,
      });
      setQueue(Array.isArray(tickets) ? tickets : []);
    } catch (err: any) {
      setQueueError(err.message || 'Failed to load queue');
    } finally {
      setQueueLoading(false);
    }
  }, [selectedDate, selectedDepartment, selectedDoctor]);

  useEffect(() => {
    if (!getAccessToken()) {
      setAuthWarning('Your session is not ready. Please sign in again if appointment data does not load.');
    } else {
      setAuthWarning(null);
    }
    void loadAppointments();
  }, [loadAppointments]);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  useEffect(() => {
    let socket: WebSocket | null = null;
    let retry: ReturnType<typeof setTimeout> | null = null;
    let stopped = false;

    const connect = () => {
      if (stopped) return;
      try {
        const raw = API_BASE_URL.replace(/\/api\/v1$/i, '');
        const wsOrigin = raw.replace(/^http/, 'ws');
        const token = getAccessToken();
        if (!token) {
          setLiveConnected(false);
          return;
        }
        const url = `${wsOrigin}/ws/appointments?token=${encodeURIComponent(token)}`;
        socket = new WebSocket(url);

        socket.onopen = () => setLiveConnected(true);
        socket.onclose = () => {
          setLiveConnected(false);
          if (!stopped) retry = setTimeout(connect, 5000);
        };
        socket.onerror = () => {
          setLiveConnected(false);
        };
        socket.onmessage = () => {
          void Promise.all([loadAppointments(), loadQueue()]);
        };
      } catch {
        setLiveConnected(false);
        retry = setTimeout(connect, 5000);
      }
    };

    connect();
    return () => {
      stopped = true;
      if (retry) clearTimeout(retry);
      socket?.close();
    };
  }, [loadAppointments, loadQueue]);

  const fetchDoctors = useCallback(async (queryTerm = '') => {
    try {
      setLoadingDoctors(true);
      const queryParams = new URLSearchParams({
        role: 'DOCTOR',
        isActive: 'true',
        ...(queryTerm ? { search: queryTerm } : {}),
      });
      const response = await fetch(`${API_BASE_URL}/staff?${queryParams.toString()}`, {
        headers: getAuthHeaders(),
      });
      const json = await response.json();
      const data = json?.data ?? json;
      setDoctors(Array.isArray(data) ? data : []);
    } catch {
      setDoctors([]);
    } finally {
      setLoadingDoctors(false);
    }
  }, []);

  const fetchPatients = useCallback(async (queryTerm = '') => {
    try {
      setLoadingPatients(true);
      const res = await PatientApiService.getPatients({ search: queryTerm, limit: 15 });
      setPatients(res.patients || []);
    } catch {
      setPatients([]);
    } finally {
      setLoadingPatients(false);
    }
  }, []);

  useEffect(() => {
    if (!isBookModalOpen && !isScheduleModalOpen) return;
    const timer = setTimeout(() => {
      void fetchDoctors(doctorSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [doctorSearch, isBookModalOpen, isScheduleModalOpen, fetchDoctors]);

  useEffect(() => {
    if (!isBookModalOpen) return;
    const timer = setTimeout(() => {
      void fetchPatients(patientSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [patientSearch, isBookModalOpen, fetchPatients]);

  const resetBookForm = () => {
    setBookForm({
      patientId: '',
      doctorId: '',
      appointmentDate: selectedDate,
      startTime: '09:00',
      endTime: '',
      type: AppointmentType.CONSULTATION,
      department: '',
      priority: QueuePriority.ROUTINE,
      source: 'FRONT_DESK',
      reminderPolicyMinutes: [1440, 120],
      reason: '',
      notes: '',
    } as SmartCreateAppointmentDTO);
    setPatients([]);
    setPatientSearch('');
    setDoctorSearch('');
    setFormError(null);
  };

  const [formError, setFormError] = useState<string | null>(null);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    try {
      const payload = Object.fromEntries(
        Object.entries(bookForm).filter(([_, value]) => value !== '' && value !== null && value !== undefined)
      ) as SmartCreateAppointmentDTO;
      await AppointmentApiService.createAppointment(payload);
      setIsBookModalOpen(false);
      resetBookForm();
      await Promise.all([loadAppointments(), loadQueue()]);
    } catch (err: any) {
      setFormError(err.message || 'Failed to book appointment');
    } finally {
      setSubmitting(false);
    }
  };

  const updateStatus = async (status: AppointmentStatus) => {
    if (!selectedAppointment) return;
    setSubmitting(true);
    setFormError(null);
    try {
      await AppointmentApiService.updateAppointmentStatus(selectedAppointment._id, {
        status,
        notes: statusForm.notes,
      });
      setIsStatusModalOpen(false);
      setSelectedAppointment(null);
      await loadAppointments();
    } catch (err: any) {
      setFormError(err.message || 'Failed to update appointment');
    } finally {
      setSubmitting(false);
    }
  };

  const checkIn = async () => {
    if (!selectedAppointment) return;
    setSubmitting(true);
    setFormError(null);
    try {
      await AppointmentApiService.checkIn(selectedAppointment._id, checkInForm);
      setIsCheckInModalOpen(false);
      setSelectedAppointment(null);
      await Promise.all([loadAppointments(), loadQueue(), loadChartAppointments()]);
    } catch (err: any) {
      alert(err.message || 'Check-in failed');
      setFormError(err.message || 'Check-in failed');
    } finally {
      setSubmitting(false);
    }
  };

  const updateQueueTicket = async (ticket: IQueueTicket, status: QueueTicketStatus) => {
    setSubmitting(true);
    try {
      await AppointmentApiService.updateQueueTicket(ticket._id, status);
      await loadQueue();
    } catch (err: any) {
      setQueueError(err.message || 'Queue update failed');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredQueue = useMemo(
    () => queue.filter((ticket) => queuePriority === 'ALL' || ticket.priority === queuePriority),
    [queue, queuePriority]
  );

  const metrics = useMemo(() => {
    const today = appointments.filter(
      (a) => formatDateDisplay(a.appointmentDate) === formatDateDisplay(selectedDate)
    );
    return {
      total: today.length,
      scheduled: today.filter((a) => a.status === AppointmentStatus.SCHEDULED).length,
      checkedIn: today.filter((a) => a.status === AppointmentStatus.CHECKED_IN).length,
      inProgress: today.filter((a) => a.status === AppointmentStatus.IN_PROGRESS).length,
      completed: today.filter((a) => a.status === AppointmentStatus.COMPLETED).length,
      cancelled: today.filter((a) => a.status === AppointmentStatus.CANCELLED).length,
      noShow: today.filter((a) => a.status === AppointmentStatus.NO_SHOW).length,
      highRisk: today.filter((a: any) => a.noShowRiskLevel === 'HIGH').length,
      waiting: queue.filter((q) => q.status === QueueTicketStatus.WAITING).length,
    };
  }, [appointments, queue, selectedDate]);

  const departments = useMemo(() => {
    const fromApi = departmentsList.map((d) => d.name);
    const fromAppointments = appointments.map((a: any) => a.department).filter(Boolean);
    return [...new Set([...fromApi, ...fromAppointments])] as string[];
  }, [departmentsList, appointments]);

  const getRealAppointmentChartData = () => {
    const resultDays: { dateKey: string; label: string; booked: number; completed: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateKey = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      resultDays.push({ dateKey, label, booked: 0, completed: 0 });
    }

    const map = new Map<string, { booked: number; completed: number }>();
    resultDays.forEach((item) => {
      map.set(item.dateKey, { booked: 0, completed: 0 });
    });

    chartAppointments.forEach((a: any) => {
      const dateVal = a.appointmentDate || a.createdAt;
      if (dateVal) {
        const dateKey = new Date(dateVal).toISOString().slice(0, 10);
        if (map.has(dateKey)) {
          const current = map.get(dateKey)!;
          current.booked += 1;
          if (a.status === AppointmentStatus.COMPLETED) {
            current.completed += 1;
          }
        }
      }
    });

    return resultDays.map((item) => {
      const counts = map.get(item.dateKey)!;
      return {
        day: item.label,
        booked: counts.booked,
        completed: counts.completed,
      };
    });
  };

  const priorityClass = (priority: QueuePriority) => {
    if (priority === QueuePriority.EMERGENCY) return 'bg-rose-50 text-rose-700 border-rose-200';
    if (priority === QueuePriority.URGENT) return 'bg-orange-50 text-orange-700 border-orange-200';
    if (priority === QueuePriority.PRIORITY) return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  const renderStatusBadge = (status: AppointmentStatus) => (
    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
      STATUS_BADGE_STYLES[status] || 'bg-slate-100 text-slate-600 border-slate-200'
    }`}>
      {status.replace(/_/g, ' ')}
    </span>
  );

  return (
    <div className="min-h-full space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 px-1">
        <span>Home</span>
        <span className="text-slate-300">❯</span>
        <span className="text-slate-800 font-extrabold">Smart Appointments & Queue Hub</span>
      </div>

      {authWarning && (
        <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl text-xs font-medium">
          {authWarning}
        </div>
      )}

      {/* Header Banner matching overview template */}
      <div className="bg-white rounded-[32px] border border-slate-100 p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-2" style={{ color: MAIN_COLOR }}>
              <Building className="w-4 h-4" /> Smart Appointments & Queue Hub
            </div>
            <h1 className="text-3xl font-black text-[#0a1a30] tracking-tight">Appointments & Queue Management</h1>
            <p className="text-slate-400 text-xs mt-1.5 max-w-2xl font-medium leading-relaxed">
              Book, remind and manage every appointment across clinics, theatres, scans and teleconsults with real-time queue synchronization.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <span className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-black border ${
              liveConnected ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-50 text-slate-500 border-slate-200'
            }`}>
              <span className={`w-2 h-2 rounded-full ${liveConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
              {liveConnected ? 'REAL-TIME LIVE' : 'CONNECTING'}
            </span>
            <button onClick={() => setIsScheduleModalOpen(true)} className="flex items-center gap-2 px-5 py-3 border border-slate-200 bg-white text-slate-700 font-black rounded-full shadow-sm hover:bg-slate-50 text-xs">
              <Settings2 className="w-4 h-4" /> Provider Rules
            </button>
            <button onClick={() => { resetBookForm(); setIsBookModalOpen(true); }} className="flex items-center gap-2 px-6 py-3 text-white font-black rounded-full shadow-lg shadow-[#7fc453]/30 text-xs transition active:scale-95" style={{ backgroundColor: SECONDARY_COLOR }}>
              <Plus className="w-4 h-4" style={{ color: MAIN_COLOR }} /> New Appointment
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Cards matching overview template */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-[20px] bg-blue-50 text-blue-600 flex items-center justify-center shadow-sm">
            <CalendarIcon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">Total Appointments</p>
            <p className="text-2xl font-black text-[#0a1a30] mt-0.5">{loading ? '...' : metrics.total}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-[20px] bg-emerald-50 text-[#7fc453] flex items-center justify-center shadow-sm">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">Checked In</p>
            <p className="text-2xl font-black text-[#0a1a30] mt-0.5">{loading ? '...' : metrics.checkedIn}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-[20px] bg-amber-50 text-amber-600 flex items-center justify-center shadow-sm">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">Queue Waiting</p>
            <p className="text-2xl font-black text-[#0a1a30] mt-0.5">{queueLoading ? '...' : metrics.waiting}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-[20px] bg-purple-50 text-purple-600 flex items-center justify-center shadow-sm">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">High Risk No-Show</p>
            <p className="text-2xl font-black text-[#0a1a30] mt-0.5">{loading ? '...' : metrics.highRisk}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-[20px] bg-rose-50 text-rose-600 flex items-center justify-center shadow-sm">
            <UserX className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">No Shows</p>
            <p className="text-2xl font-black text-[#0a1a30] mt-0.5">{loading ? '...' : metrics.noShow}</p>
          </div>
        </div>
      </div>

      {/* Recharts Analytics Chart matching overview template */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-black text-[#0a1a30]">Appointments & Completion Trend</h2>
            <p className="text-xs text-slate-400 mt-0.5">Rolling last 7 days volume of booked appointments vs completed consultations.</p>
          </div>
          <div className="flex items-center gap-5 text-xs font-bold">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#7fc453] inline-block shadow-xs"></span>
              <span className="text-slate-700">Booked Appointments (Green Area)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#3b82f6] inline-block shadow-xs"></span>
              <span className="text-slate-700">Completed Consultations (Blue Area)</span>
            </div>
          </div>
        </div>
        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={getRealAppointmentChartData()}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0a1a30', borderRadius: '16px', border: 'none', color: '#fff', fontSize: '12px' }} />
              <Area type="monotone" dataKey="booked" stroke={MAIN_COLOR} fill="#7fc453" fillOpacity={0.15} strokeWidth={3} name="Booked Appointments" />
              <Area type="monotone" dataKey="completed" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} strokeWidth={2} name="Completed Consultations" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* View Switcher & Filters */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex gap-1.5 bg-slate-50 p-1.5 rounded-full">
          <button onClick={() => setActiveView('calendar')} className={`px-6 py-2.5 rounded-full text-xs font-bold transition ${activeView === 'calendar' ? 'text-white shadow-md' : 'text-slate-500 hover:text-slate-800'}`} style={{ backgroundColor: activeView === 'calendar' ? SECONDARY_COLOR : 'transparent' }}>
            <CalendarIcon className="inline w-4 h-4 mr-2" style={{ color: activeView === 'calendar' ? MAIN_COLOR : 'inherit' }} /> Calendar View
          </button>
          <button onClick={() => setActiveView('queue')} className={`px-6 py-2.5 rounded-full text-xs font-bold transition ${activeView === 'queue' ? 'text-white shadow-md' : 'text-slate-500 hover:text-slate-800'}`} style={{ backgroundColor: activeView === 'queue' ? SECONDARY_COLOR : 'transparent' }}>
            <ListOrdered className="inline w-4 h-4 mr-2" style={{ color: activeView === 'queue' ? MAIN_COLOR : 'inherit' }} /> Live Queue View
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input type="date" value={selectedDate} onChange={(e) => { setSelectedDate(e.target.value); setPage(1); setBookForm((f) => ({ ...f, appointmentDate: e.target.value })); }} className="px-4 py-2.5 border border-slate-200/80 rounded-full text-xs font-bold text-slate-700 bg-slate-50 outline-none" />
          <select value={selectedDoctor} onChange={(e) => { setSelectedDoctor(e.target.value); setPage(1); }} className="px-4 py-2.5 border border-slate-200/80 rounded-full text-xs font-bold text-slate-700 bg-slate-50 outline-none min-w-44">
            <option value="">All providers</option>
            {doctors.map((doc) => <option key={doc._id} value={doc._id}>Dr. {doc.firstName} {doc.lastName}</option>)}
          </select>
          <select value={selectedDepartment} onChange={(e) => { setSelectedDepartment(e.target.value); setPage(1); }} className="px-4 py-2.5 border border-slate-200/80 rounded-full text-xs font-bold text-slate-700 bg-slate-50 outline-none">
            <option value="">All departments</option>
            {departments.map((department) => <option key={department} value={department}>{department}</option>)}
          </select>
          <button onClick={() => { void loadAppointments(); void loadQueue(); void loadChartAppointments(); }} className="p-3 bg-slate-50 border border-slate-200/80 hover:bg-slate-100 text-slate-700 rounded-full transition shadow-sm" title="Refresh">
            <RefreshCw className={`w-4 h-4 ${loading || queueLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {activeView === 'queue' ? (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-7 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Live Resequenced Queue</h2>
              <p className="text-xs text-slate-400 mt-0.5">Weighted by appointment time, arrival age, clinical priority, and provider delay.</p>
            </div>
            <div className="flex items-center gap-3">
              <select value={queuePriority} onChange={(e) => setQueuePriority(e.target.value)} className="px-4 py-2.5 border border-slate-200/80 rounded-full text-xs font-bold text-slate-700 bg-slate-50 outline-none">
                <option value="ALL">All priorities</option>
                {Object.values(QueuePriority).map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
              <button onClick={() => { resetBookForm(); setIsBookModalOpen(true); }} className="px-5 py-2.5 text-white rounded-full font-black text-xs shadow-md" style={{ backgroundColor: SECONDARY_COLOR }}>
                <Plus className="inline w-4 h-4 mr-1 text-[#7fc453]" /> Walk-in Token
              </button>
            </div>
          </div>
          {queueError && <div className="p-4 bg-rose-50 text-rose-700 border border-rose-200 rounded-3xl text-xs">{queueError}</div>}
          {queueLoading ? <div className="py-16 text-center text-slate-400 text-xs font-bold">Loading live queue...</div> : filteredQueue.length === 0 ? (
            <div className="py-16 text-center text-slate-400 text-xs font-bold">No active queue tickets for this filter.</div>
          ) : (
            <div className="divide-y divide-slate-50">
              {filteredQueue.map((ticket, index) => {
                const patient = typeof ticket.patientId === 'object' ? ticket.patientId as any : null;
                return (
                  <div key={ticket._id} className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/80 transition px-4 rounded-2xl">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-[20px] bg-slate-100 flex flex-col items-center justify-center shrink-0 shadow-sm">
                        <span className="text-[9px] text-slate-400 font-bold">#{ticket.position || index + 1}</span>
                        <span className="text-sm font-black text-[#0a1a30]">{ticket.ticketNumber?.slice(-3)}</span>
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-extrabold text-[#0a1a30] text-sm">{patient ? `${patient.firstName} ${patient.lastName}` : 'Walk-in Patient'}</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black border ${priorityClass(ticket.priority)}`}>{ticket.priority}</span>
                          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black bg-blue-50 text-blue-700 border border-blue-200">{ticket.status.replace(/_/g, ' ')}</span>
                        </div>
                        <div className="flex flex-wrap gap-4 text-xs text-slate-500 mt-1 font-medium">
                          <span><Users className="inline w-3.5 h-3.5 mr-1 text-[#7fc453]" />{ticket.department || 'Outpatient'}</span>
                          <span><Clock className="inline w-3.5 h-3.5 mr-1 text-amber-500" />Delay {ticket.delayMinutes || 0}m</span>
                          <span><Zap className="inline w-3.5 h-3.5 mr-1 text-purple-500" />Score {Number(ticket.sequenceScore || 0).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {ticket.status === QueueTicketStatus.WAITING && (
                        <button onClick={() => void updateQueueTicket(ticket, QueueTicketStatus.CALLED)} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-black shadow-sm transition">Call In</button>
                      )}
                      {ticket.status === QueueTicketStatus.CALLED && (
                        <button onClick={() => void updateQueueTicket(ticket, QueueTicketStatus.IN_SERVICE)} className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-full text-xs font-black shadow-sm transition">Start</button>
                      )}
                      {ticket.status === QueueTicketStatus.IN_SERVICE && (
                        <button onClick={() => void updateQueueTicket(ticket, QueueTicketStatus.COMPLETED)} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-xs font-black shadow-sm transition">Complete</button>
                      )}
                      <button onClick={() => setSelectedTicket(ticket)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full text-xs font-bold transition">Details</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-7 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Provider Calendar & Appointments</h2>
              <p className="text-xs text-slate-400 mt-0.5">Concurrent booking is validated by provider schedule and locked slot keys.</p>
            </div>
            <span className="text-xs font-bold text-slate-400">{appointments.length} appointments</span>
          </div>
          {loading ? <div className="py-16 text-center text-slate-400 text-xs font-bold">Loading appointments...</div> : error ? (
            <div className="p-4 bg-rose-50 text-rose-700 rounded-3xl text-xs">{error}</div>
          ) : appointments.length === 0 ? <div className="py-16 text-center text-slate-400 text-xs font-bold">No appointments found for this filter.</div> : (
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left text-xs min-w-[700px]">
                <thead className="text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100 text-[10px]">
                  <tr>
                    <th className="pb-4 pl-4">Time</th>
                    <th className="pb-4">Patient</th>
                    <th className="pb-4">Provider</th>
                    <th className="pb-4">Type</th>
                    <th className="pb-4">Priority</th>
                    <th className="pb-4">Risk</th>
                    <th className="pb-4">Status</th>
                    <th className="pb-4 pr-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {appointments.map((item) => {
                    const patient = typeof item.patientId === 'object' ? item.patientId as IPopulatedPatient : null;
                    const doctor = typeof item.doctorId === 'object' ? item.doctorId as IPopulatedDoctor : null;
                    const risk = (item as any).noShowRiskLevel;
                    return (
                      <tr key={item._id} className="hover:bg-slate-50/80 transition">
                        <td className="py-4 pl-4">
                          <div className="font-black text-[#0a1a30]">{item.startTime}–{item.endTime || '—'}</div>
                          <div className="text-[10px] text-slate-400 font-medium">{formatDateDisplay(item.appointmentDate)}</div>
                        </td>
                        <td className="py-4 font-bold text-[#0a1a30]">
                          {patient ? `${patient.firstName} ${patient.lastName}` : 'N/A'}
                          <span className="block text-[10px] text-slate-400 font-medium">{patient?.mrn || 'No MRN'}</span>
                        </td>
                        <td className="py-4 font-bold text-slate-700">{doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : 'Unassigned'}</td>
                        <td className="py-4 text-slate-600 font-medium">{item.type.replace(/_/g, ' ')}</td>
                        <td className="py-4">
                          <span className={`px-2.5 py-0.5 rounded-full border text-[9px] font-black ${priorityClass((item as any).priority || QueuePriority.ROUTINE)}`}>
                            {(item as any).priority || QueuePriority.ROUTINE}
                          </span>
                        </td>
                        <td className="py-4">
                          {risk === 'HIGH' ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[9px] font-black">HIGH RISK</span>
                          ) : (
                            <span className="text-slate-400 text-[11px] font-bold">Normal</span>
                          )}
                        </td>
                        <td className="py-4">{renderStatusBadge(item.status)}</td>
                        <td className="py-4 pr-4 text-right space-x-2">
                          <button onClick={() => { setSelectedAppointment(item); setIsCheckInModalOpen(true); }} className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-full font-bold text-[11px] transition">Check In</button>
                          <button onClick={() => { setSelectedAppointment(item); setStatusForm({ status: item.status, notes: item.notes || '' }); setIsStatusModalOpen(true); }} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full font-bold text-[11px] transition">Status</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* MODAL: BOOK APPOINTMENT */}
      {isBookModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[32px] max-w-lg w-full p-7 space-y-4 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-[#0a1a30] text-sm flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-[#7fc453]" /> Book New Appointment & Queue Token
              </h3>
              <button onClick={() => setIsBookModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            {formError && <div className="p-3 bg-rose-50 text-rose-700 rounded-2xl text-xs font-bold">{formError}</div>}
            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Select Patient</label>
                <div className="space-y-2">
                  <input type="text" placeholder="Search patient name, phone..." value={patientSearch} onChange={(e) => setPatientSearch(e.target.value)} className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium text-xs" />
                  <select required value={bookForm.patientId} onChange={(e) => setBookForm({ ...bookForm, patientId: e.target.value })} className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-bold text-slate-700">
                    <option value="">-- Choose patient from search --</option>
                    {patients.map((pat) => <option key={pat._id || (pat as any).id} value={pat._id || (pat as any).id}>{pat.firstName} {pat.lastName} ({pat.mrn || 'No MRN'})</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Select Provider (Doctor)</label>
                <select required value={bookForm.doctorId} onChange={(e) => setBookForm({ ...bookForm, doctorId: e.target.value })} className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-bold text-slate-700">
                  <option value="">-- Choose doctor --</option>
                  {doctors.map((doc) => <option key={doc._id} value={doc._id}>Dr. {doc.firstName} {doc.lastName} ({(doc as any).specialty || 'General'})</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Appointment Date</label>
                  <input type="date" required value={bookForm.appointmentDate} onChange={(e) => setBookForm({ ...bookForm, appointmentDate: e.target.value })} className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium" />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Start Time</label>
                  <input type="time" required value={bookForm.startTime} onChange={(e) => setBookForm({ ...bookForm, startTime: e.target.value })} className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Type</label>
                  <select value={bookForm.type} onChange={(e) => setBookForm({ ...bookForm, type: e.target.value as AppointmentType })} className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-bold text-slate-700">
                    {Object.values(AppointmentType).map((t) => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Priority</label>
                  <select value={bookForm.priority} onChange={(e) => setBookForm({ ...bookForm, priority: e.target.value as QueuePriority })} className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-bold text-slate-700">
                    {Object.values(QueuePriority).map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-slate-600">Department</label>
                  <button
                    type="button"
                    onClick={() => setIsManageDepartmentsOpen(true)}
                    className="text-xs font-extrabold text-[#7fc453] hover:underline flex items-center gap-1"
                  >
                    Setup / Manage Departments
                  </button>
                </div>
                <select
                  value={bookForm.department || ''}
                  onChange={(e) => setBookForm({ ...bookForm, department: e.target.value })}
                  className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-bold text-slate-700"
                >
                  <option value="">-- Select Department --</option>
                  {departmentsList.map((dept) => (
                    <option key={dept._id} value={dept.name}>
                      {dept.name} {dept.code ? `(${dept.code})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-slate-600">Reason for Visit</label>
                  <span className="text-[10px] font-bold text-slate-400">Click template to apply</span>
                </div>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {REASON_TEMPLATES.map((tmpl) => (
                    <button
                      key={tmpl}
                      type="button"
                      onClick={() => setBookForm({ ...bookForm, reason: tmpl })}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-[#7fc453]/20 text-slate-600 hover:text-slate-900 rounded-full text-[10px] font-bold transition border border-slate-200/80"
                    >
                      {tmpl}
                    </button>
                  ))}
                </div>
                <textarea rows={2} value={bookForm.reason || ''} onChange={(e) => setBookForm({ ...bookForm, reason: e.target.value })} placeholder="Select template above or type reason..." className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium text-xs text-slate-800" />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsBookModalOpen(false)} className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-full font-bold">Cancel</button>
                <button type="submit" disabled={submitting} className="px-6 py-2.5 text-white rounded-full font-black shadow-md flex items-center gap-2" style={{ backgroundColor: SECONDARY_COLOR }}>
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{submitting ? 'Booking...' : 'Confirm Appointment'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: STATUS UPDATE */}
      {isStatusModalOpen && selectedAppointment && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[32px] max-w-md w-full p-7 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-[#0a1a30] text-sm flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-600" /> Update Appointment Status
              </h3>
              <button onClick={() => setIsStatusModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">New Status</label>
                <select value={statusForm.status} onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value as AppointmentStatus })} className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-bold text-slate-700">
                  {Object.values(AppointmentStatus).map((st) => <option key={st} value={st}>{st.replace(/_/g, ' ')}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Notes</label>
                <textarea rows={3} value={statusForm.notes} onChange={(e) => setStatusForm({ ...statusForm, notes: e.target.value })} className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium" />
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsStatusModalOpen(false)} className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-full font-bold">Cancel</button>
                <button type="button" disabled={submitting} onClick={() => void updateStatus(statusForm.status)} className="px-6 py-2.5 text-white rounded-full font-black shadow-md" style={{ backgroundColor: SECONDARY_COLOR }}>
                  {submitting ? 'Updating...' : 'Update Status'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CHECK IN */}
      {isCheckInModalOpen && selectedAppointment && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[32px] max-w-md w-full p-7 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-[#0a1a30] text-sm flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-600" /> Check In Appointment & Generate Queue Token
              </h3>
              <button onClick={() => setIsCheckInModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Queue Priority</label>
                <select value={checkInForm.priority} onChange={(e) => setCheckInForm({ ...checkInForm, priority: e.target.value as QueuePriority })} className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-bold text-slate-700">
                  {Object.values(QueuePriority).map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Notes</label>
                <textarea rows={3} value={checkInForm.notes} onChange={(e) => setCheckInForm({ ...checkInForm, notes: e.target.value })} className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium" />
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsCheckInModalOpen(false)} className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-full font-bold">Cancel</button>
                <button type="button" disabled={submitting} onClick={() => void checkIn()} className="px-6 py-2.5 text-white rounded-full font-black shadow-md" style={{ backgroundColor: SECONDARY_COLOR }}>
                  {submitting ? 'Checking in...' : 'Check In & Queue'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: TICKET DETAILS */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[32px] max-w-md w-full p-7 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-[#0a1a30] text-sm flex items-center gap-2">
                <ListOrdered className="w-4 h-4 text-[#7fc453]" /> Queue Ticket Details
              </h3>
              <button onClick={() => setSelectedTicket(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            {(() => {
              const patient = typeof selectedTicket.patientId === 'object' ? (selectedTicket.patientId as any) : null;
              return (
                <div className="space-y-4 text-xs">
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Token Number</span>
                      <p className="text-xl font-black text-[#0a1a30] font-mono mt-0.5">{selectedTicket.ticketNumber}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Queue Position</span>
                      <p className="text-xl font-black text-[#7fc453] mt-0.5">#{selectedTicket.position || '1'}</p>
                    </div>
                  </div>

                  <div className="space-y-2 font-medium">
                    <div className="flex justify-between py-2 border-b border-slate-50">
                      <span className="text-slate-400 font-bold">Patient Name:</span>
                      <span className="font-bold text-[#0a1a30]">{patient ? `${patient.firstName} ${patient.lastName}` : 'Walk-in Patient'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-50">
                      <span className="text-slate-400 font-bold">MRN:</span>
                      <span className="font-mono font-bold text-slate-700">{patient?.mrn || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-50">
                      <span className="text-slate-400 font-bold">Department:</span>
                      <span className="font-bold text-blue-600">{selectedTicket.department || 'Outpatient'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-50">
                      <span className="text-slate-400 font-bold">Priority:</span>
                      <span className="font-bold text-amber-600">{selectedTicket.priority}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-50">
                      <span className="text-slate-400 font-bold">Status:</span>
                      <span className="font-black text-emerald-600">{selectedTicket.status.replace(/_/g, ' ')}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-50">
                      <span className="text-slate-400 font-bold">Delay Time:</span>
                      <span className="font-bold text-slate-700">{selectedTicket.delayMinutes || 0} mins</span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-slate-400 font-bold">Sequence Score:</span>
                      <span className="font-bold text-purple-600">{Number(selectedTicket.sequenceScore || 0).toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => setSelectedTicket(null)}
                      className="px-6 py-2.5 text-white rounded-full font-black shadow-md text-xs"
                      style={{ backgroundColor: SECONDARY_COLOR }}
                    >
                      Close Details
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* MODAL: MANAGE DEPARTMENTS */}
      {isManageDepartmentsOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[32px] max-w-xl w-full p-7 space-y-5 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-[#0a1a30] text-base flex items-center gap-2">
                <Building className="w-5 h-5 text-[#7fc453]" /> Manage Hospital Departments
              </h3>
              <button onClick={() => setIsManageDepartmentsOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Configure and set up the hospital's clinical and administrative departments. These appear in appointment booking and filters.
            </p>

            {deptError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs font-bold">
                {deptError}
              </div>
            )}

            {/* Add Department Form */}
            <form onSubmit={handleCreateDepartment} className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-3">
              <h4 className="text-xs font-black text-[#0a1a30] uppercase tracking-wider">Add New Department</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Department Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Cardiology"
                    value={newDeptForm.name}
                    onChange={(e) => setNewDeptForm({ ...newDeptForm, name: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl outline-none bg-white font-medium text-xs text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Department Code</label>
                  <input
                    type="text"
                    placeholder="e.g. CARD"
                    value={newDeptForm.code}
                    onChange={(e) => setNewDeptForm({ ...newDeptForm, code: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl outline-none bg-white font-medium text-xs text-slate-800"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Description</label>
                <input
                  type="text"
                  placeholder="Brief description or specialty details"
                  value={newDeptForm.description}
                  onChange={(e) => setNewDeptForm({ ...newDeptForm, description: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl outline-none bg-white font-medium text-xs text-slate-800"
                />
              </div>
              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={deptSubmitting}
                  className="px-5 py-2 text-white rounded-full text-xs font-black shadow-sm flex items-center gap-1.5"
                  style={{ backgroundColor: SECONDARY_COLOR }}
                >
                  {deptSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Add Department</span>
                </button>
              </div>
            </form>

            {/* Departments List */}
            <div className="space-y-2">
              <h4 className="text-xs font-black text-[#0a1a30] uppercase tracking-wider">Active Departments ({departmentsList.length})</h4>
              <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                {departmentsList.map((dept) => (
                  <div key={dept._id} className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-2xl shadow-sm hover:border-slate-200 transition">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 text-xs">{dept.name}</span>
                        {dept.code && <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-extrabold rounded-md">{dept.code}</span>}
                      </div>
                      {dept.description && <p className="text-[11px] text-slate-400 mt-0.5">{dept.description}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteDepartment(dept._id)}
                      className="text-slate-400 hover:text-rose-600 p-1.5 transition rounded-lg hover:bg-rose-50"
                      title="Delete department"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {departmentsList.length === 0 && (
                  <div className="text-center py-6 text-slate-400 text-xs">No departments configured yet.</div>
                )}
              </div>
            </div>

            <div className="pt-3 flex justify-end">
              <button
                type="button"
                onClick={() => setIsManageDepartmentsOpen(false)}
                className="px-6 py-2.5 bg-slate-100 text-slate-700 rounded-full text-xs font-black hover:bg-slate-200 transition"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
