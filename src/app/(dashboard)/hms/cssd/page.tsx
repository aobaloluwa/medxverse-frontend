'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Boxes,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Edit3,
  Eye,
  Filter,
  Flame,
  Hospital,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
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
    QUEUED: { label: 'Queued', class: 'bg-slate-100 text-slate-700 border-slate-200' },
    IN_PROCESS: { label: 'In Process', class: 'bg-[#e8f5f3] text-[#1b7b68] border-[#1b7b68]/30' },
    STERILIZED: { label: 'Sterilized', class: 'bg-purple-50 text-purple-700 border-purple-100' },
    RELEASED: { label: 'Released to OR', class: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
    FAILED: { label: 'Failed', class: 'bg-rose-50 text-rose-700 border-rose-100 animate-pulse' },
  };
  const config = statusConfig[status] || { label: status, class: 'bg-slate-100 text-slate-700 border-slate-200' };
  return (
    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${config.class}`}>
      {config.label}
    </span>
  );
}

function MethodBadge({ method }: { method: string }) {
  return (
    <span className="bg-[#e8f5f3] text-[#1b7b68] px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-[#1b7b68]/20">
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
    batchNumber: 'B-2026-0902',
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
        setBatches(json.data || []);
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
              CSSD Sterile Services
            </h1>
            <span className="bg-[#e8f5f3] text-[#1b7b68] text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
              Diagnostics &amp; Support
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Central Sterile Supply Department: Autoclave batch tracking, biological indicator verification &amp; OR tray release.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchBatches}
            className="p-3 rounded-2xl border border-slate-100 bg-white text-slate-500 hover:text-[#1b7b68] hover:bg-[#e8f5f3] transition-all"
            title="Refresh CSSD telemetry"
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
            <span>Start Sterilization Batch</span>
          </button>
        </div>
      </div>

      {/* 5 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <MetricCard
          icon={<Clock3 className="w-5 h-5" />}
          label="In Process"
          value={stats.queued}
          iconClass="bg-amber-50 text-amber-600"
        />
        <MetricCard
          icon={<CheckCircle2 className="w-5 h-5" />}
          label="Released to OR"
          value={stats.released}
          iconClass="bg-emerald-50 text-emerald-600"
        />
        <MetricCard
          icon={<ShieldCheck className="w-5 h-5" />}
          label="BI Passed"
          value={stats.passedBI}
          iconClass="bg-purple-50 text-purple-600"
        />
        <MetricCard
          icon={<Flame className="w-5 h-5" />}
          label="Pass Rate"
          value={stats.passRate}
          iconClass="bg-blue-50 text-blue-600"
        />
        <MetricCard
          icon={<ShieldAlert className="w-5 h-5" />}
          label="Failed"
          value={stats.failed}
          iconClass="bg-rose-50 text-rose-600"
        />
      </div>

      {/* Overview Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-extrabold text-slate-800">
                Sterilizer Unit Overview
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Autoclave equipment &amp; biological spore verification
              </p>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-[#e8f5f3] flex items-center justify-center text-[#1b7b68]">
              <Hospital className="w-5 h-5" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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
                    <span className="text-xs font-bold text-slate-700">{equipment}</span>
                    <span className={`w-2 h-2 rounded-full ${activeBatch ? 'bg-purple-500 animate-pulse' : 'bg-emerald-500'}`} />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2">
                    {activeBatch ? 'Sterilization in progress' : `${equipmentBatches.length} batch record(s)`}
                  </p>
                  <p className={`text-[11px] font-bold mt-2 ${activeBatch ? 'text-purple-600' : 'text-emerald-600'}`}>
                    {activeBatch ? 'In Cycle' : 'Ready'}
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
              <h2 className="text-sm font-extrabold text-slate-800">CSSD Release Protocol</h2>
              <span className="px-2 py-0.5 rounded-full bg-[#e8f5f3] text-[#1b7b68] text-[9px] font-bold uppercase">
                Sterile
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Required parameters for surgical tray release.
            </p>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between text-xs border-b border-slate-50 pb-2">
                <span className="text-slate-500 font-medium">Autoclave Temp:</span>
                <span className="font-bold text-slate-800">134 °C (Standard)</span>
              </div>
              <div className="flex items-center justify-between text-xs border-b border-slate-50 pb-2">
                <span className="text-slate-500 font-medium">Cycle Time:</span>
                <span className="font-bold text-slate-800">18 – 30 mins</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">Biological Indicator:</span>
                <span className="font-bold text-emerald-600">Must Pass Prior to Release</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsScheduleOpen(true)}
            className="w-full mt-5 py-2.5 rounded-2xl bg-[#e8f5f3] hover:bg-[#1b7b68] hover:text-white text-[#1b7b68] text-xs font-bold transition-all text-center"
          >
            + Start Sterilization Batch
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
              placeholder="Search by batch number or sterilizer ID..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1b7b68]/20 focus:bg-white focus:border-[#1b7b68] transition-all"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-semibold text-slate-700 outline-none focus:border-[#1b7b68] focus:bg-white"
            >
              <option value="ALL">All Methods</option>
              <option value="AUTOCLAVE">Autoclave</option>
              <option value="ETHYLENE_OXIDE">Ethylene Oxide</option>
              <option value="PLASMA_GAS">Plasma Gas</option>
              <option value="DRY_HEAT">Dry Heat</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-semibold text-slate-700 outline-none focus:border-[#1b7b68] focus:bg-white"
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

        {/* Batches List Cards */}
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <Loader2 className="w-6 h-6 animate-spin text-[#1b7b68]" />
          </div>
        ) : filteredBatches.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <Flame className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">No Sterilization Batches Found</p>
            <p className="text-xs">No active batches match your search criteria. Click &quot;Start Sterilization Batch&quot; to add one.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredBatches.map((batch) => (
              <div
                key={batch._id}
                className="rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 p-4 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-[#e8f5f3] flex items-center justify-center text-[#1b7b68] shrink-0">
                    <Boxes className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-extrabold text-slate-800">
                        Batch #{batch.batchNumber}
                      </p>
                      <StatusBadge status={batch.status} />
                      <MethodBadge method={batch.sterilizationType} />
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Sterilizer: <strong className="text-slate-600">{batch.sterilizerId}</strong> &bull; Temp: <strong>{batch.temperatureC}°C</strong> &bull; Time: <strong>{batch.cycleDurationMin} mins</strong>
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-xs font-semibold text-slate-600">
                      <span>Biological Indicator: <strong className={batch.biologicalIndicatorPassed ? 'text-emerald-600' : 'text-rose-600'}>{batch.biologicalIndicatorPassed ? 'PASSED' : 'FAILED'}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={() => openUpdateModal(batch)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-[#1b7b68] hover:text-white hover:border-[#1b7b68] transition"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Verify / Release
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
                <h3 className="text-base font-extrabold text-slate-800">Start Sterilization Batch</h3>
                <p className="text-xs text-slate-400">Configure sterilizer parameters &amp; cycle duration</p>
              </div>
              <button onClick={() => setIsScheduleOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleScheduleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase">Batch Number</label>
                  <input
                    type="text"
                    required
                    value={scheduleForm.batchNumber}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, batchNumber: e.target.value })}
                    placeholder="B-2026-0902"
                    className="w-full mt-1.5 px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase">Sterilizer ID</label>
                  <input
                    type="text"
                    required
                    value={scheduleForm.sterilizerId}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, sterilizerId: e.target.value })}
                    placeholder="AUTOCLAVE-01"
                    className="w-full mt-1.5 px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase">Method</label>
                  <select
                    value={scheduleForm.sterilizationType}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, sterilizationType: e.target.value as SterilizationType })}
                    className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-semibold text-slate-700 outline-none focus:border-[#1b7b68]"
                  >
                    <option value="AUTOCLAVE">Autoclave</option>
                    <option value="ETHYLENE_OXIDE">Ethylene Oxide</option>
                    <option value="PLASMA_GAS">Plasma Gas</option>
                    <option value="DRY_HEAT">Dry Heat</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase">Temp (°C)</label>
                  <input
                    type="number"
                    required
                    value={scheduleForm.temperatureC}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, temperatureC: e.target.value })}
                    className="w-full mt-1.5 px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase">Duration (Min)</label>
                  <input
                    type="number"
                    required
                    value={scheduleForm.cycleDurationMin}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, cycleDurationMin: e.target.value })}
                    className="w-full mt-1.5 px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase">Notes &amp; Instrument Set List</label>
                <textarea
                  rows={2}
                  value={scheduleForm.notes}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, notes: e.target.value })}
                  placeholder="e.g. Major surgery trays..."
                  className={textareaClass}
                />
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
                  Queue Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Modal */}
      {isUpdateOpen && selectedBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-800">Verify &amp; Release Batch</h3>
                <p className="text-xs text-slate-400">Batch #{selectedBatch.batchNumber} &bull; {selectedBatch.sterilizerId}</p>
              </div>
              <button onClick={() => setIsUpdateOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase">Batch Status</label>
                <select
                  value={updateForm.status}
                  onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value as BatchStatus })}
                  className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-semibold text-slate-700 outline-none focus:border-[#1b7b68]"
                >
                  <option value="RELEASED">Released to Operating Rooms</option>
                  <option value="STERILIZED">Sterilized (Awaiting BI Verification)</option>
                  <option value="IN_PROCESS">In Process</option>
                  <option value="QUEUED">Queued</option>
                  <option value="FAILED">Failed (Quarantine / Re-sterilize)</option>
                </select>
              </div>

              <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                <div>
                  <p className="text-xs font-bold text-slate-800">Biological Indicator Test</p>
                  <p className="text-[10px] text-slate-400">Spore vial pass / fail check</p>
                </div>
                <button
                  type="button"
                  onClick={() => setUpdateForm({ ...updateForm, biologicalIndicatorPassed: !updateForm.biologicalIndicatorPassed })}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${
                    updateForm.biologicalIndicatorPassed ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                  }`}
                >
                  {updateForm.biologicalIndicatorPassed ? 'PASSED' : 'FAILED'}
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase">Quality Notes</label>
                <textarea
                  rows={3}
                  value={updateForm.notes}
                  onChange={(e) => setUpdateForm({ ...updateForm, notes: e.target.value })}
                  placeholder="Record chemical indicator strip result, sterility release stamp..."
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
