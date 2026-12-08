'use client';

import React, { useEffect, useState, useMemo, useCallback, FormEvent } from 'react';
import {
  Activity,
  AlertCircle,
  Boxes,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Edit3,
  Filter,
  Flame,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Thermometer,
  X,
} from 'lucide-react';

const RAW_API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  'https://medxverse-backend.onrender.com/api/v1';

const NORMALIZED_API_ORIGIN = RAW_API_URL.replace(/\/$/, '');
const API_BASE_URL = /\/api\/v1$/i.test(NORMALIZED_API_ORIGIN)
  ? NORMALIZED_API_ORIGIN
  : `${NORMALIZED_API_ORIGIN}/api/v1`;

const inputClass =
  'mt-2 h-11 w-full rounded-2xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 shadow-sm outline-none transition placeholder:text-slate-300 hover:border-slate-300 focus:border-[#1b7b68] focus:ring-4 focus:ring-[#1b7b68]/10';
const textareaClass =
  'mt-2 min-h-24 w-full resize-y rounded-2xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-medium leading-6 text-slate-700 shadow-sm outline-none transition placeholder:text-slate-300 hover:border-slate-300 focus:border-[#1b7b68] focus:ring-4 focus:ring-[#1b7b68]/10';
const selectClass =
  'mt-2 h-11 w-full appearance-none rounded-2xl border border-slate-200 bg-white px-3.5 pr-10 text-sm font-medium text-slate-700 shadow-sm outline-none transition hover:border-slate-300 focus:border-[#1b7b68] focus:ring-4 focus:ring-[#1b7b68]/10';

type BatchStatus = 'QUEUED' | 'IN_PROCESS' | 'STERILIZED' | 'RELEASED' | 'FAILED';
type SterilizationType = 'AUTOCLAVE' | 'ETHYLENE_OXIDE' | 'PLASMA_GAS' | 'DRY_HEAT';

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

function Modal({
  open,
  onClose,
  title,
  eyebrow,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-3xl border border-slate-100 bg-white p-6 shadow-2xl sm:p-7 animate-in fade-in zoom-in duration-150">
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            {eyebrow && (
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#1b7b68]">
                {eyebrow}
              </p>
            )}
            <h3 className="text-lg font-extrabold tracking-tight text-slate-900">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}

export default function CssdPage() {
  const [batches, setBatches] = useState<CssdBatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');

  // Modals
  const [modal, setModal] = useState<'create' | 'update' | null>(null);
  const [selectedBatch, setSelectedBatch] = useState<CssdBatch | null>(null);

  // Form State
  const [form, setForm] = useState({
    batchNumber: 'B-2026-0902',
    sterilizerId: 'AUTOCLAVE-01 (Getinge)',
    sterilizationType: 'AUTOCLAVE' as SterilizationType,
    temperatureC: '134',
    cycleDurationMin: '18',
    status: 'RELEASED' as BatchStatus,
    biologicalIndicatorPassed: true,
    notes: 'Standard surgical tray set sterilization.',
  });

  const fetchBatches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/cssd`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setBatches(json.data || []);
      } else {
        const errJson = await res.json().catch(() => ({}));
        setError(errJson.message || 'Failed to fetch CSSD batches.');
      }
    } catch (err: any) {
      setError('Unable to connect to CSSD sterile service.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBatches();
  }, [fetchBatches]);

  const filteredBatches = useMemo(() => {
    return batches.filter((b) => {
      const batchNo = (b.batchNumber || '').toLowerCase();
      const sterilizer = (b.sterilizerId || '').toLowerCase();
      const query = searchQuery.toLowerCase();

      const matchesSearch = !query || batchNo.includes(query) || sterilizer.includes(query);
      const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
      const matchesType = typeFilter === 'ALL' || b.sterilizationType === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [batches, searchQuery, statusFilter, typeFilter]);

  const stats = useMemo(() => {
    const total = batches.length;
    const queued = batches.filter((b) => b.status === 'QUEUED' || b.status === 'IN_PROCESS').length;
    const released = batches.filter((b) => b.status === 'RELEASED' || b.status === 'STERILIZED').length;
    const passedBI = batches.filter((b) => b.biologicalIndicatorPassed).length;
    const passRate = total > 0 ? Math.round((passedBI / total) * 100) : 100;
    return { total, queued, released, passedBI, passRate };
  }, [batches]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/cssd`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          batchNumber: form.batchNumber,
          sterilizerId: form.sterilizerId,
          sterilizationType: form.sterilizationType,
          temperatureC: parseFloat(form.temperatureC),
          cycleDurationMin: parseInt(form.cycleDurationMin, 10),
          status: 'QUEUED',
          biologicalIndicatorPassed: true,
          notes: form.notes,
        }),
      });

      if (res.ok) {
        setModal(null);
        fetchBatches();
      } else {
        const errJson = await res.json().catch(() => ({}));
        setError(errJson.message || 'Failed to queue sterilization batch.');
      }
    } catch (err: any) {
      setError(err.message || 'Error connecting to server.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBatch) return;
    setSaving(true);
    setError(null);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/cssd/${selectedBatch._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: form.status,
          biologicalIndicatorPassed: form.biologicalIndicatorPassed,
          notes: form.notes,
        }),
      });

      if (res.ok) {
        setModal(null);
        setSelectedBatch(null);
        fetchBatches();
      } else {
        const errJson = await res.json().catch(() => ({}));
        setError(errJson.message || 'Failed to update batch.');
      }
    } catch (err: any) {
      setError(err.message || 'Error updating batch.');
    } finally {
      setSaving(false);
    }
  };

  const openUpdateModal = (batch: CssdBatch) => {
    setSelectedBatch(batch);
    setForm({
      batchNumber: batch.batchNumber,
      sterilizerId: batch.sterilizerId,
      sterilizationType: batch.sterilizationType,
      temperatureC: batch.temperatureC.toString(),
      cycleDurationMin: batch.cycleDurationMin.toString(),
      status: batch.status,
      biologicalIndicatorPassed: batch.biologicalIndicatorPassed,
      notes: batch.notes || '',
    });
    setModal('update');
  };

  return (
    <div className="space-y-6 font-sans antialiased text-slate-800 pb-12">
      {/* Eyebrow Header */}
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#1b7b68]">
          MHMS DIAGNOSTICS &amp; SUPPORT
        </p>
        <div className="mt-1 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 flex items-center gap-2.5">
              <Flame className="h-7 w-7 text-[#1b7b68]" /> CSSD Sterile Services Workstation
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Central Sterile Supply Department: Autoclave batch tracking, biological indicators, &amp; OR tray release.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={fetchBatches}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm hover:border-slate-300 hover:bg-slate-50 transition active:scale-98"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#1b7b68] ${loading ? 'animate-spin' : ''}`} /> Refresh Batches
            </button>
            <button
              onClick={() => {
                setForm({
                  batchNumber: `B-2026-${Math.floor(1000 + Math.random() * 9000)}`,
                  sterilizerId: 'AUTOCLAVE-01 (Getinge)',
                  sterilizationType: 'AUTOCLAVE',
                  temperatureC: '134',
                  cycleDurationMin: '18',
                  status: 'QUEUED',
                  biologicalIndicatorPassed: true,
                  notes: 'Standard surgical tray set sterilization.',
                });
                setModal('create');
              }}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#1b7b68] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-[#1b7b68]/20 hover:bg-[#166657] transition active:scale-98"
            >
              <Plus className="h-4 w-4" /> Start Sterilization Batch
            </button>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="rounded-lg p-1 hover:bg-rose-100">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* KPI Cards Banner */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Batches</p>
          <p className="text-2xl font-black text-slate-900">{stats.total}</p>
        </div>
        <div className="rounded-3xl border border-amber-100 bg-amber-50/60 p-5 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">In Process / Queued</p>
          <p className="text-2xl font-black text-amber-900">{stats.queued}</p>
        </div>
        <div className="rounded-3xl border border-emerald-100 bg-emerald-50/60 p-5 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Released to OR</p>
          <p className="text-2xl font-black text-emerald-900">{stats.released}</p>
        </div>
        <div className="rounded-3xl border border-purple-100 bg-purple-50/60 p-5 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-purple-800">BI Indicator Passed</p>
          <p className="text-2xl font-black text-purple-900">{stats.passedBI}</p>
        </div>
        <div className="rounded-3xl border border-sky-100 bg-sky-50/60 p-5 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-sky-800">Sterile Pass Rate</p>
          <p className="text-2xl font-black text-sky-900">{stats.passRate}%</p>
        </div>
      </div>

      {/* Filter & Search Bar Section */}
      <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search batch number or sterilizer ID..."
              className={inputClass.replace('mt-2', '')}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className={selectClass.replace('mt-2', '')}
            >
              <option value="ALL">All Methods</option>
              <option value="AUTOCLAVE">Autoclave (Steam)</option>
              <option value="ETHYLENE_OXIDE">Ethylene Oxide</option>
              <option value="PLASMA_GAS">Plasma Gas</option>
              <option value="DRY_HEAT">Dry Heat</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={selectClass.replace('mt-2', '')}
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

        {/* Batches Table */}
        {loading ? (
          <div className="flex flex-col items-center justify-center p-12 text-slate-400 space-y-2">
            <Loader2 className="h-7 w-7 animate-spin text-[#1b7b68]" />
            <p className="text-xs font-bold">Loading sterilization batches...</p>
          </div>
        ) : filteredBatches.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <ShieldCheck className="h-10 w-10 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">No Sterilization Batches Found</p>
            <p className="text-xs">No active batches match your search criteria. Click &quot;Start Sterilization Batch&quot; to add one.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-medium text-slate-700">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-black uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-3">Batch Number</th>
                  <th className="py-3 px-3">Sterilizer ID</th>
                  <th className="py-3 px-3">Method</th>
                  <th className="py-3 px-3">Temp / Duration</th>
                  <th className="py-3 px-3">Biological Indicator</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredBatches.map((batch) => (
                  <tr key={batch._id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-3">
                      <p className="font-bold text-slate-900">#{batch.batchNumber}</p>
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-slate-800">
                      {batch.sterilizerId}
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="inline-flex rounded-lg bg-[#e8f5f3] px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-[#1b7b68]">
                        {batch.sterilizationType}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-bold text-slate-800">{batch.temperatureC}°C</p>
                      <p className="text-[10px] text-slate-400">{batch.cycleDurationMin} mins</p>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className={`font-black ${batch.biologicalIndicatorPassed ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {batch.biologicalIndicatorPassed ? 'PASSED' : 'FAILED'}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase border ${
                          batch.status === 'RELEASED' || batch.status === 'STERILIZED'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : batch.status === 'IN_PROCESS'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : batch.status === 'FAILED'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {batch.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <button
                        onClick={() => openUpdateModal(batch)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-[#1b7b68] hover:text-white hover:border-[#1b7b68] transition"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Verify / Release
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Start Sterilization Batch Modal */}
      <Modal
        open={modal === 'create'}
        onClose={() => setModal(null)}
        title="Start Sterilization Batch"
        eyebrow="CSSD Autoclave Cycle Setup"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-extrabold uppercase text-slate-500">Batch Number</label>
              <input
                type="text"
                required
                value={form.batchNumber}
                onChange={(e) => setForm({ ...form, batchNumber: e.target.value })}
                placeholder="B-2026-0902"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-[11px] font-extrabold uppercase text-slate-500">Sterilizer Equipment ID</label>
              <input
                type="text"
                required
                value={form.sterilizerId}
                onChange={(e) => setForm({ ...form, sterilizerId: e.target.value })}
                placeholder="AUTOCLAVE-01"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-extrabold uppercase text-slate-500">Method</label>
              <select
                value={form.sterilizationType}
                onChange={(e) => setForm({ ...form, sterilizationType: e.target.value as SterilizationType })}
                className={selectClass}
              >
                <option value="AUTOCLAVE">Autoclave</option>
                <option value="ETHYLENE_OXIDE">Ethylene Oxide</option>
                <option value="PLASMA_GAS">Plasma Gas</option>
                <option value="DRY_HEAT">Dry Heat</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-extrabold uppercase text-slate-500">Temp (°C)</label>
              <input
                type="number"
                required
                value={form.temperatureC}
                onChange={(e) => setForm({ ...form, temperatureC: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-[11px] font-extrabold uppercase text-slate-500">Duration (Min)</label>
              <input
                type="number"
                required
                value={form.cycleDurationMin}
                onChange={(e) => setForm({ ...form, cycleDurationMin: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase text-slate-500">Instrument Tray Sets &amp; Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="e.g. Major surgery trays, orthopedics kit..."
              className={textareaClass}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModal(null)}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#1b7b68] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-[#1b7b68]/20 hover:bg-[#166657] transition disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Queue Batch
            </button>
          </div>
        </form>
      </Modal>

      {/* Verify & Release Batch Modal */}
      <Modal
        open={modal === 'update'}
        onClose={() => setModal(null)}
        title={`Verify & Release Batch #${selectedBatch?.batchNumber}`}
        eyebrow="Sterility Release Protocol"
      >
        <form onSubmit={handleUpdateSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-extrabold uppercase text-slate-500">Batch Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as BatchStatus })}
              className={selectClass}
            >
              <option value="RELEASED">Released to Operating Rooms</option>
              <option value="STERILIZED">Sterilized (Awaiting BI Verification)</option>
              <option value="IN_PROCESS">In Process</option>
              <option value="QUEUED">Queued</option>
              <option value="FAILED">Failed (Quarantine / Re-sterilize)</option>
            </select>
          </div>

          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200">
            <div>
              <p className="text-xs font-bold text-slate-800">Biological Indicator Test</p>
              <p className="text-[10px] text-slate-400">Spore vial verification pass / fail</p>
            </div>
            <button
              type="button"
              onClick={() => setForm({ ...form, biologicalIndicatorPassed: !form.biologicalIndicatorPassed })}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${
                form.biologicalIndicatorPassed ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
              }`}
            >
              {form.biologicalIndicatorPassed ? 'PASSED' : 'FAILED'}
            </button>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase text-slate-500">Quality &amp; Release Notes</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Record chemical indicator strip result, sterility release stamp..."
              className={textareaClass}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModal(null)}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#1b7b68] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-[#1b7b68]/20 hover:bg-[#166657] transition disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Save Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
