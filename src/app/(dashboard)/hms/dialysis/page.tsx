'use client';

import React, { useEffect, useState, useMemo } from 'react';
import {
  Activity,
  Droplet,
  Plus,
  RefreshCw,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  X,
  Play,
  Check,
  Ban,
  Sliders,
  User,
  Gauge,
  Thermometer,
  Clock,
  Edit3,
} from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://medxverse-backend.onrender.com/api/v1';

export default function DialysisPage() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [accessFilter, setAccessFilter] = useState('ALL');

  // Modal States
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState<any>(null);

  // Form State for New Session
  const [createForm, setCreateForm] = useState({
    patientName: '',
    mrn: '',
    stationNumber: 'Station 01',
    machineId: 'Fresenius 5008S - M01',
    accessType: 'AV_FISTULA',
    preDialysisWeightKg: '72.5',
    targetUltrafiltrationMl: '2500',
    dialysateTemperatureC: '36.5',
    bloodFlowRateMlMin: '320',
    notes: '',
  });

  // Update Telemetry Form State
  const [updateForm, setUpdateForm] = useState({
    postDialysisWeightKg: '',
    status: 'COMPLETED',
    complications: '',
    notes: '',
  });

  const fetchSessions = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE}/dialysis`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setSessions(json.data || []);
      } else {
        setError(json.message || 'Failed to fetch dialysis telemetry.');
      }
    } catch (err: any) {
      setError('Unable to connect to dialysis backend service.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  // Filtered Sessions
  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      const patientName = `${s.patientId?.firstName || ''} ${s.patientId?.lastName || ''}`.toLowerCase();
      const mrn = (s.patientId?.mrn || '').toLowerCase();
      const station = (s.stationNumber || '').toLowerCase();
      const search = searchQuery.toLowerCase();

      const matchesSearch = !search || patientName.includes(search) || mrn.includes(search) || station.includes(search);
      const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
      const matchesAccess = accessFilter === 'ALL' || s.accessType === accessFilter;

      return matchesSearch && matchesStatus && matchesAccess;
    });
  }, [sessions, searchQuery, statusFilter, accessFilter]);

  // KPI Calculations
  const kpis = useMemo(() => {
    const total = sessions.length;
    const inProgress = sessions.filter((s) => s.status === 'IN_PROGRESS').length;
    const scheduled = sessions.filter((s) => s.status === 'SCHEDULED').length;
    const completed = sessions.filter((s) => s.status === 'COMPLETED').length;
    const avgUf = total > 0 ? Math.round(sessions.reduce((acc, s) => acc + (s.targetUltrafiltrationMl || 0), 0) / total) : 0;

    return { total, inProgress, scheduled, completed, avgUf };
  }, [sessions]);

  // Create Session Submit
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE}/dialysis`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...createForm,
          preDialysisWeightKg: parseFloat(createForm.preDialysisWeightKg),
          targetUltrafiltrationMl: parseInt(createForm.targetUltrafiltrationMl, 10),
          dialysateTemperatureC: parseFloat(createForm.dialysateTemperatureC),
          bloodFlowRateMlMin: parseInt(createForm.bloodFlowRateMlMin, 10),
          // Fallback mock patient ID if no patient selected
          patientId: '650000000000000000000001',
          status: 'SCHEDULED',
        }),
      });

      const json = await res.json();
      if (json.success) {
        setIsCreateOpen(false);
        fetchSessions();
      } else {
        setError(json.message || 'Failed to schedule dialysis session.');
      }
    } catch (err: any) {
      setError(err.message || 'Error creating dialysis session.');
    } finally {
      setLoading(false);
    }
  };

  // Update Session Submit
  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSession) return;
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE}/dialysis/${selectedSession._id}`, {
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

      const json = await res.json();
      if (json.success) {
        setIsUpdateOpen(false);
        setSelectedSession(null);
        fetchSessions();
      } else {
        setError(json.message || 'Failed to update session.');
      }
    } catch (err: any) {
      setError(err.message || 'Error updating session.');
    } finally {
      setLoading(false);
    }
  };

  const openUpdateModal = (session: any) => {
    setSelectedSession(session);
    setUpdateForm({
      postDialysisWeightKg: session.postDialysisWeightKg?.toString() || '',
      status: session.status || 'COMPLETED',
      complications: session.complications?.join(', ') || '',
      notes: session.notes || '',
    });
    setIsUpdateOpen(true);
  };

  return (
    <div className="space-y-6 font-sans antialiased text-slate-800 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-5">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 flex items-center gap-2.5">
            <Droplet className="h-7 w-7 text-[#1b7b68]" /> Dialysis &amp; Renal Unit Workstation
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time hemodialysis, ultrafiltration monitoring, vascular access management &amp; station telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchSessions}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-200 transition"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Sync Telemetry
          </button>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1b7b68] text-white text-xs font-bold rounded-xl hover:bg-[#166657] transition shadow-md shadow-[#1b7b68]/20"
          >
            <Plus className="h-4 w-4" /> Schedule Dialysis Session
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="flex items-center justify-between p-4 rounded-xl bg-rose-50 text-rose-700 border border-rose-100 text-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')} className="p-1 hover:bg-rose-100 rounded-lg">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* KPI Telemetry Banner */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-5">
        <div className="p-4 rounded-2xl bg-white border border-slate-100 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Sessions</p>
          <p className="text-2xl font-black text-slate-900">{kpis.total}</p>
        </div>
        <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-100 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">In Progress</p>
          <p className="text-2xl font-black text-emerald-900">{kpis.inProgress}</p>
        </div>
        <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-100 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Scheduled</p>
          <p className="text-2xl font-black text-amber-900">{kpis.scheduled}</p>
        </div>
        <div className="p-4 rounded-2xl bg-sky-50/80 border border-sky-100 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-sky-800">Completed</p>
          <p className="text-2xl font-black text-sky-900">{kpis.completed}</p>
        </div>
        <div className="p-4 rounded-2xl bg-purple-50/80 border border-purple-100 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-purple-800">Avg UF Target</p>
          <p className="text-2xl font-black text-purple-900">{kpis.avgUf} <span className="text-xs font-semibold">mL</span></p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search patient name, MRN, station or machine ID..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 outline-none focus:border-[#1b7b68] focus:bg-white transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold">
            <Filter className="h-3.5 w-3.5 text-[#1b7b68]" /> Status:
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 rounded-xl px-3 py-2 outline-none focus:border-[#1b7b68]"
          >
            <option value="ALL">All Statuses</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <select
            value={accessFilter}
            onChange={(e) => setAccessFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 rounded-xl px-3 py-2 outline-none focus:border-[#1b7b68]"
          >
            <option value="ALL">All Vascular Access Types</option>
            <option value="AV_FISTULA">AV Fistula</option>
            <option value="AV_GRAFT">AV Graft</option>
            <option value="CVC_CATHETER">CVC Catheter</option>
            <option value="PERITONEAL">Peritoneal</option>
          </select>
        </div>
      </div>

      {/* Main Sessions Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-16 bg-white rounded-3xl border border-slate-100 shadow-sm space-y-3">
          <Loader2 className="h-8 w-8 animate-spin text-[#1b7b68]" />
          <p className="text-xs font-bold text-slate-500">Loading dialysis telemetry &amp; station status...</p>
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-slate-100 shadow-sm space-y-3">
          <Droplet className="h-12 w-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No Dialysis Sessions Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            No active dialysis sessions match your filter criteria. Click below to schedule a new patient session.
          </p>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#1b7b68] text-white text-xs font-bold rounded-xl hover:bg-[#166657] transition mt-2"
          >
            <Plus className="h-3.5 w-3.5" /> Schedule New Session
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSessions.map((session) => (
            <div
              key={session._id}
              className="group relative flex flex-col justify-between p-5 bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition"
            >
              <div className="space-y-3">
                {/* Station Badge & Status */}
                <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#e8f5f3] text-[#1b7b68] font-black text-xs">
                      {session.stationNumber?.replace(/Station /i, '') || '01'}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-slate-900">{session.stationNumber}</p>
                      <p className="text-[10px] text-slate-400 font-medium">{session.machineId}</p>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                      session.status === 'IN_PROGRESS'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : session.status === 'SCHEDULED'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : session.status === 'COMPLETED'
                        ? 'bg-sky-50 text-sky-700 border-sky-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {session.status?.replace('_', ' ')}
                  </span>
                </div>

                {/* Patient Info */}
                <div>
                  <h4 className="text-sm font-black text-slate-900 leading-tight">
                    {session.patientId?.firstName
                      ? `${session.patientId.firstName} ${session.patientId.lastName || ''}`
                      : session.patientName || 'Emergency Patient'}
                  </h4>
                  <p className="text-xs font-semibold text-slate-400 mt-0.5">
                    MRN: {session.patientId?.mrn || session.mrn || 'HMS-PL-9023'}
                  </p>
                </div>

                {/* Telemetry Metrics Grid */}
                <div className="grid grid-cols-2 gap-2 bg-slate-50/80 p-3 rounded-2xl text-xs font-medium">
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Pre-Weight</p>
                    <p className="font-bold text-slate-800">{session.preDialysisWeightKg || 70} kg</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Post-Weight</p>
                    <p className="font-bold text-slate-800">
                      {session.postDialysisWeightKg ? `${session.postDialysisWeightKg} kg` : 'Pending'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">UF Goal</p>
                    <p className="font-bold text-[#1b7b68]">{session.targetUltrafiltrationMl} mL</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Blood Flow</p>
                    <p className="font-bold text-slate-800">{session.bloodFlowRateMlMin} mL/min</p>
                  </div>
                </div>

                {/* Access Type & Temp */}
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                  <span className="font-semibold text-slate-600">Access: <strong className="text-slate-800">{session.accessType}</strong></span>
                  <span className="flex items-center gap-1 font-semibold text-slate-600">
                    <Thermometer className="h-3 w-3 text-rose-500" /> {session.dialysateTemperatureC || 36.5}°C
                  </span>
                </div>

                {/* Complications Tag if any */}
                {session.complications && session.complications.length > 0 && (
                  <div className="flex items-center gap-1.5 p-2 rounded-xl bg-rose-50 text-rose-700 text-[10px] font-bold">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span className="truncate">Complications: {session.complications.join(', ')}</span>
                  </div>
                )}
              </div>

              {/* Card Action Controls */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  onClick={() => openUpdateModal(session)}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-[#1b7b68] hover:text-white text-xs font-bold text-slate-700 transition"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Update Telemetry &amp; Status
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Schedule Dialysis Session Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Droplet className="h-5 w-5 text-[#1b7b68]" /> Schedule Dialysis Session
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Setup machine parameters, pre-dialysis weight, and UF target.</p>
              </div>
              <button onClick={() => setIsCreateOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Patient Name</label>
                  <input
                    type="text"
                    required
                    value={createForm.patientName}
                    onChange={(e) => setCreateForm({ ...createForm, patientName: e.target.value })}
                    placeholder="e.g. John Doe"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">MRN Number</label>
                  <input
                    type="text"
                    required
                    value={createForm.mrn}
                    onChange={(e) => setCreateForm({ ...createForm, mrn: e.target.value })}
                    placeholder="e.g. HMS-PL-9023"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Station Number</label>
                  <input
                    type="text"
                    required
                    value={createForm.stationNumber}
                    onChange={(e) => setCreateForm({ ...createForm, stationNumber: e.target.value })}
                    placeholder="Station 01"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Machine Model / ID</label>
                  <input
                    type="text"
                    required
                    value={createForm.machineId}
                    onChange={(e) => setCreateForm({ ...createForm, machineId: e.target.value })}
                    placeholder="Fresenius 5008S"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Vascular Access Type</label>
                  <select
                    value={createForm.accessType}
                    onChange={(e) => setCreateForm({ ...createForm, accessType: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#1b7b68]"
                  >
                    <option value="AV_FISTULA">AV Fistula</option>
                    <option value="AV_GRAFT">AV Graft</option>
                    <option value="CVC_CATHETER">CVC Catheter</option>
                    <option value="PERITONEAL">Peritoneal Dialysis</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Pre-Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={createForm.preDialysisWeightKg}
                    onChange={(e) => setCreateForm({ ...createForm, preDialysisWeightKg: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">UF Goal (mL)</label>
                  <input
                    type="number"
                    required
                    value={createForm.targetUltrafiltrationMl}
                    onChange={(e) => setCreateForm({ ...createForm, targetUltrafiltrationMl: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Temp (°C)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={createForm.dialysateTemperatureC}
                    onChange={(e) => setCreateForm({ ...createForm, dialysateTemperatureC: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Flow (mL/min)</label>
                  <input
                    type="number"
                    required
                    value={createForm.bloodFlowRateMlMin}
                    onChange={(e) => setCreateForm({ ...createForm, bloodFlowRateMlMin: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-[#1b7b68] text-white text-xs font-bold rounded-xl hover:bg-[#166657] transition disabled:opacity-50"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Schedule Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Telemetry Modal */}
      {isUpdateOpen && selectedSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-black text-slate-900">Update Dialysis Session</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {selectedSession.stationNumber} — {selectedSession.patientId?.firstName || 'Patient'}
                </p>
              </div>
              <button onClick={() => setIsUpdateOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Session Status</label>
                <select
                  value={updateForm.status}
                  onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#1b7b68]"
                >
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Post-Dialysis Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={updateForm.postDialysisWeightKg}
                  onChange={(e) => setUpdateForm({ ...updateForm, postDialysisWeightKg: e.target.value })}
                  placeholder="e.g. 70.1"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#1b7b68]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Complications (comma separated)</label>
                <input
                  type="text"
                  value={updateForm.complications}
                  onChange={(e) => setUpdateForm({ ...updateForm, complications: e.target.value })}
                  placeholder="e.g. Hypotension, Muscle cramps"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#1b7b68]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Clinical / Nursing Notes</label>
                <textarea
                  rows={3}
                  value={updateForm.notes}
                  onChange={(e) => setUpdateForm({ ...updateForm, notes: e.target.value })}
                  placeholder="Enter observation notes..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs outline-none focus:border-[#1b7b68]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsUpdateOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-[#1b7b68] text-white text-xs font-bold rounded-xl hover:bg-[#166657] transition disabled:opacity-50"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
