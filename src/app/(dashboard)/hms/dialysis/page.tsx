'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Droplets,
  Edit3,
  Eye,
  Filter,
  Hospital,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Thermometer,
  UserRound,
  Users,
  X,
} from 'lucide-react';

const DEFAULT_HOST = 'https://medxverse-backend.onrender.com';
const RAW_API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  DEFAULT_HOST
).trim().replace(/\/+$/, '');

const API_BASE_URL = RAW_API_BASE_URL.endsWith('/api/v1')
  ? RAW_API_BASE_URL
  : `${RAW_API_BASE_URL}/api/v1`;

const textareaClass =
  'mt-1.5 min-h-24 w-full resize-y rounded-2xl border border-slate-200 bg-slate-50/80 px-3.5 py-3 text-xs font-medium leading-relaxed text-slate-800 shadow-xs outline-none transition placeholder:text-slate-400 hover:border-slate-300 hover:bg-white focus:border-[#1b7b68] focus:bg-white focus:ring-4 focus:ring-[#1b7b68]/10';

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

function MetricCard({
  icon,
  label,
  value,
  iconClass,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  iconClass: string;
}) {
  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 flex items-center justify-between">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {label}
        </p>
        <p className="text-2xl font-black text-slate-800 mt-1">
          {value}
        </p>
      </div>
      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${iconClass}`}>
        {icon}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const statusConfig: Record<string, { label: string; class: string }> = {
    SCHEDULED: { label: 'Scheduled', class: 'bg-blue-50 text-blue-700 border-blue-100' },
    IN_PROGRESS: { label: 'In Progress', class: 'bg-purple-50 text-purple-700 border-purple-100' },
    COMPLETED: { label: 'Completed', class: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
    CANCELLED: { label: 'Cancelled', class: 'bg-rose-50 text-rose-700 border-rose-100' },
  };
  const config = statusConfig[status] || { label: status, class: 'bg-slate-100 text-slate-700 border-slate-200' };
  return (
    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${config.class}`}>
      {config.label}
    </span>
  );
}

function AccessBadge({ access }: { access: string }) {
  return (
    <span className="bg-[#e8f5f3] text-[#1b7b68] px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-[#1b7b68]/20">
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
    const scheduled = sessions.filter((s) => s.status === DialysisStatus.SCHEDULED).length;
    const inProgress = sessions.filter((s) => s.status === DialysisStatus.IN_PROGRESS).length;
    const completed = sessions.filter((s) => s.status === DialysisStatus.COMPLETED).length;
    const highUf = sessions.filter((s) => (s.targetUltrafiltrationMl || 0) >= 3000).length;
    const cvcAccess = sessions.filter((s) => s.accessType === AccessType.CVC_CATHETER).length;

    return { scheduled, inProgress, completed, highUf, cvcAccess };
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
      setActionError(err.message || 'Error scheduling session.');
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
      setActionError(err.message || 'Error updating session.');
    } finally {
      setLoading(false);
    }
  };

  const openUpdateModal = (session: DialysisSession) => {
    setSelectedSession(session);
    setUpdateForm({
      status: session.status || DialysisStatus.COMPLETED,
      postDialysisWeightKg: session.postDialysisWeightKg?.toString() || '',
      complications: session.complications?.join(', ') || '',
      notes: session.notes || '',
    });
    setIsUpdateOpen(true);
  };

  const getPatientName = (session: DialysisSession) => {
    if (typeof session.patientId === 'object') {
      return `${session.patientId?.firstName || 'Patient'} ${session.patientId?.lastName || ''}`.trim();
    }
    return session.patientName || 'Emergency Patient';
  };

  const getPatientMrn = (session: DialysisSession) => {
    if (typeof session.patientId === 'object') {
      return session.patientId?.mrn || 'MRN unavailable';
    }
    return session.mrn || 'MRN unavailable';
  };

  return (
    <div className="space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-12">
      {/* Error Banner */}
      {actionError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="font-medium">{actionError}</span>
          <button onClick={() => setActionError(null)} className="ml-auto p-1 rounded-lg hover:bg-rose-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-800">
              Dialysis &amp; Renal Management
            </h1>
            <span className="bg-[#e8f5f3] text-[#1b7b68] text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
              Surgical &amp; Renal Care
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Schedule, monitor hemodialysis, and manage vascular access &amp; ultrafiltration telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchSessions}
            className="p-3 rounded-2xl border border-slate-100 bg-white text-slate-500 hover:text-[#1b7b68] hover:bg-[#e8f5f3] transition-all"
            title="Refresh dialysis telemetry"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => {
              setActionError(null);
              setIsScheduleOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#1b7b68] hover:bg-[#146253] text-white text-xs font-bold rounded-2xl shadow-md shadow-[#1b7b68]/20 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Dialysis Session</span>
          </button>
        </div>
      </div>

      {/* 5 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <MetricCard
          icon={<CalendarDays className="w-5 h-5" />}
          label="Scheduled"
          value={stats.scheduled}
          iconClass="bg-blue-50 text-blue-600"
        />
        <MetricCard
          icon={<Activity className="w-5 h-5" />}
          label="In Progress"
          value={stats.inProgress}
          iconClass="bg-purple-50 text-purple-600"
        />
        <MetricCard
          icon={<CheckCircle2 className="w-5 h-5" />}
          label="Completed"
          value={stats.completed}
          iconClass="bg-emerald-50 text-emerald-600"
        />
        <MetricCard
          icon={<Droplets className="w-5 h-5" />}
          label="High UF Target"
          value={stats.highUf}
          iconClass="bg-amber-50 text-amber-600"
        />
        <MetricCard
          icon={<ShieldAlert className="w-5 h-5" />}
          label="CVC Access"
          value={stats.cvcAccess}
          iconClass="bg-rose-50 text-rose-600"
        />
      </div>

      {/* Overview Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-extrabold text-slate-800">
                Renal Station Overview
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Today&apos;s active hemodialysis stations &amp; machine status
              </p>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-[#e8f5f3] flex items-center justify-center text-[#1b7b68]">
              <Hospital className="w-5 h-5" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {['Station 01', 'Station 02', 'Station 03', 'Station 04'].map((station) => {
              const stationSessions = sessions.filter(
                (item) => item.stationNumber?.toLowerCase() === station.toLowerCase()
              );
              const activeSession = stationSessions.find(
                (item) => item.status === DialysisStatus.IN_PROGRESS
              );

              return (
                <div key={station} className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">{station}</span>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        activeSession ? 'bg-purple-500 animate-pulse' : 'bg-emerald-500'
                      }`}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2">
                    {activeSession
                      ? 'Hemodialysis in progress'
                      : `${stationSessions.length} scheduled session${stationSessions.length === 1 ? '' : 's'}`}
                  </p>
                  <p className={`text-[11px] font-bold mt-2 ${activeSession ? 'text-purple-600' : 'text-emerald-600'}`}>
                    {activeSession ? 'Occupied' : 'Available'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Summary Card */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-800">Renal Protocol Summary</h2>
              <span className="px-2 py-0.5 rounded-full bg-[#e8f5f3] text-[#1b7b68] text-[9px] font-bold uppercase">
                Live
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Active ultrafiltration &amp; blood flow rate parameters.
            </p>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between text-xs border-b border-slate-50 pb-2">
                <span className="text-slate-500 font-medium">Standard UF Rate:</span>
                <span className="font-bold text-slate-800">500 – 1000 mL/hr</span>
              </div>
              <div className="flex items-center justify-between text-xs border-b border-slate-50 pb-2">
                <span className="text-slate-500 font-medium">Target Blood Flow:</span>
                <span className="font-bold text-slate-800">300 – 400 mL/min</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">Dialysate Temp:</span>
                <span className="font-bold text-slate-800">36.5 °C (Normothermic)</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsScheduleOpen(true)}
            className="w-full mt-5 py-2.5 rounded-2xl bg-[#e8f5f3] hover:bg-[#1b7b68] hover:text-white text-[#1b7b68] text-xs font-bold transition-all text-center"
          >
            + Quick Schedule Session
          </button>
        </div>
      </div>

      {/* Filter & Search Controls */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative flex-1 w-full max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by patient name, MRN, station or machine..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1b7b68]/20 focus:bg-white focus:border-[#1b7b68] transition-all"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-semibold text-slate-700 outline-none focus:border-[#1b7b68] focus:bg-white"
            >
              <option value="ALL">All Statuses</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>

            <select
              value={accessFilter}
              onChange={(e) => setAccessFilter(e.target.value)}
              className="px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-semibold text-slate-700 outline-none focus:border-[#1b7b68] focus:bg-white"
            >
              <option value="ALL">All Vascular Access</option>
              <option value="AV_FISTULA">AV Fistula</option>
              <option value="AV_GRAFT">AV Graft</option>
              <option value="CVC_CATHETER">CVC Catheter</option>
              <option value="PERITONEAL">Peritoneal</option>
            </select>
          </div>
        </div>

        {/* Sessions List Cards */}
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <Loader2 className="w-6 h-6 animate-spin text-[#1b7b68]" />
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <Droplets className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">No Dialysis Sessions Found</p>
            <p className="text-xs">No active sessions match your search criteria. Click &quot;Schedule Dialysis Session&quot; to add one.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredSessions.map((session) => (
              <div
                key={session._id}
                className="rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 p-4 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-[#e8f5f3] flex items-center justify-center text-[#1b7b68] shrink-0">
                    <Droplets className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-extrabold text-slate-800">
                        {getPatientName(session)}
                      </p>
                      <StatusBadge status={session.status} />
                      <AccessBadge access={session.accessType} />
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      MRN: <strong className="text-slate-600">{getPatientMrn(session)}</strong> &bull; {session.stationNumber} ({session.machineId})
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-xs font-semibold text-slate-600">
                      <span>Pre-Weight: <strong>{session.preDialysisWeightKg} kg</strong></span>
                      <span>Post-Weight: <strong>{session.postDialysisWeightKg ? `${session.postDialysisWeightKg} kg` : 'Pending'}</strong></span>
                      <span>UF Target: <strong className="text-[#1b7b68]">{session.targetUltrafiltrationMl} mL</strong></span>
                      <span>Flow: <strong>{session.bloodFlowRateMlMin} mL/min</strong></span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={() => openUpdateModal(session)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-[#1b7b68] hover:text-white hover:border-[#1b7b68] transition"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Update
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Schedule Modal */}
      {isScheduleOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-800">Schedule Dialysis Session</h3>
                <p className="text-xs text-slate-400">Configure machine telemetry and UF parameters</p>
              </div>
              <button onClick={() => setIsScheduleOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleScheduleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase">Patient Name</label>
                  <input
                    type="text"
                    required
                    value={scheduleForm.patientName}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, patientName: e.target.value })}
                    placeholder="e.g. John Doe"
                    className="w-full mt-1.5 px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase">MRN Number</label>
                  <input
                    type="text"
                    required
                    value={scheduleForm.mrn}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, mrn: e.target.value })}
                    placeholder="e.g. HMS-PL-9023"
                    className="w-full mt-1.5 px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase">Station Number</label>
                  <input
                    type="text"
                    required
                    value={scheduleForm.stationNumber}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, stationNumber: e.target.value })}
                    className="w-full mt-1.5 px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase">Machine Model</label>
                  <input
                    type="text"
                    required
                    value={scheduleForm.machineId}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, machineId: e.target.value })}
                    className="w-full mt-1.5 px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase">Vascular Access</label>
                  <select
                    value={scheduleForm.accessType}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, accessType: e.target.value as AccessType })}
                    className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-semibold text-slate-700 outline-none focus:border-[#1b7b68]"
                  >
                    <option value="AV_FISTULA">AV Fistula</option>
                    <option value="AV_GRAFT">AV Graft</option>
                    <option value="CVC_CATHETER">CVC Catheter</option>
                    <option value="PERITONEAL">Peritoneal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase">Pre-Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={scheduleForm.preDialysisWeightKg}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, preDialysisWeightKg: e.target.value })}
                    className="w-full mt-1.5 px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase">UF Goal (mL)</label>
                  <input
                    type="number"
                    required
                    value={scheduleForm.targetUltrafiltrationMl}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, targetUltrafiltrationMl: e.target.value })}
                    className="w-full mt-1.5 px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase">Temp (°C)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={scheduleForm.dialysateTemperatureC}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, dialysateTemperatureC: e.target.value })}
                    className="w-full mt-1.5 px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase">Flow (mL/min)</label>
                  <input
                    type="number"
                    required
                    value={scheduleForm.bloodFlowRateMlMin}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, bloodFlowRateMlMin: e.target.value })}
                    className="w-full mt-1.5 px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsScheduleOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-2xl hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 bg-[#1b7b68] text-white text-xs font-bold rounded-2xl hover:bg-[#146253] transition disabled:opacity-50"
                >
                  Schedule Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Modal */}
      {isUpdateOpen && selectedSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-800">Update Session Telemetry</h3>
                <p className="text-xs text-slate-400">{selectedSession.stationNumber} &bull; {getPatientName(selectedSession)}</p>
              </div>
              <button onClick={() => setIsUpdateOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase">Session Status</label>
                <select
                  value={updateForm.status}
                  onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value as DialysisStatus })}
                  className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-semibold text-slate-700 outline-none focus:border-[#1b7b68]"
                >
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase">Post-Dialysis Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={updateForm.postDialysisWeightKg}
                  onChange={(e) => setUpdateForm({ ...updateForm, postDialysisWeightKg: e.target.value })}
                  placeholder="e.g. 70.1"
                  className="w-full mt-1.5 px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs outline-none focus:border-[#1b7b68]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase">Complications (comma separated)</label>
                <input
                  type="text"
                  value={updateForm.complications}
                  onChange={(e) => setUpdateForm({ ...updateForm, complications: e.target.value })}
                  placeholder="e.g. Hypotension, Muscle cramps"
                  className="w-full mt-1.5 px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs outline-none focus:border-[#1b7b68]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase">Clinical Notes</label>
                <textarea
                  rows={3}
                  value={updateForm.notes}
                  onChange={(e) => setUpdateForm({ ...updateForm, notes: e.target.value })}
                  placeholder="Observation notes..."
                  className={textareaClass}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsUpdateOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-2xl hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 bg-[#1b7b68] text-white text-xs font-bold rounded-2xl hover:bg-[#146253] transition disabled:opacity-50"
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
