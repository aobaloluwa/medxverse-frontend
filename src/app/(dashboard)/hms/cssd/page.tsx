'use client';

import React, { useEffect, useState, useMemo } from 'react';
import {
  Flame,
  ShieldCheck,
  Plus,
  RefreshCw,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  X,
  Edit3,
  Thermometer,
  Clock,
  Check,
  Ban,
  Boxes,
} from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://medxverse-backend.onrender.com/api/v1';

export default function CssdPage() {
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');

  // Modal States
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<any>(null);

  // Form State for New Sterilization Batch
  const [createForm, setCreateForm] = useState({
    batchNumber: 'B-2026-0902',
    sterilizerId: 'AUTOCLAVE-01 (Getinge)',
    sterilizationType: 'AUTOCLAVE',
    temperatureC: '134',
    cycleDurationMin: '18',
    notes: 'Standard surgical tray set sterilization.',
  });

  // Update Batch Form State
  const [updateForm, setUpdateForm] = useState({
    status: 'RELEASED',
    biologicalIndicatorPassed: true,
    notes: '',
  });

  const fetchBatches = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE}/cssd`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setBatches(json.data || []);
      } else {
        setError(json.message || 'Failed to fetch CSSD batches.');
      }
    } catch (err: any) {
      setError('Unable to connect to CSSD sterile service.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  // Filtered Batches
  const filteredBatches = useMemo(() => {
    return batches.filter((b) => {
      const batchNo = (b.batchNumber || '').toLowerCase();
      const sterilizer = (b.sterilizerId || '').toLowerCase();
      const search = searchQuery.toLowerCase();

      const matchesSearch = !search || batchNo.includes(search) || sterilizer.includes(search);
      const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
      const matchesType = typeFilter === 'ALL' || b.sterilizationType === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [batches, searchQuery, statusFilter, typeFilter]);

  // KPI Calculations
  const kpis = useMemo(() => {
    const total = batches.length;
    const queued = batches.filter((b) => b.status === 'QUEUED' || b.status === 'IN_PROCESS').length;
    const released = batches.filter((b) => b.status === 'RELEASED' || b.status === 'STERILIZED').length;
    const passedBI = batches.filter((b) => b.biologicalIndicatorPassed).length;
    const passRate = total > 0 ? Math.round((passedBI / total) * 100) : 100;

    return { total, queued, released, passedBI, passRate };
  }, [batches]);

  // Create Batch Submit
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE}/cssd`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...createForm,
          temperatureC: parseFloat(createForm.temperatureC),
          cycleDurationMin: parseInt(createForm.cycleDurationMin, 10),
          status: 'QUEUED',
          biologicalIndicatorPassed: true,
        }),
      });

      const json = await res.json();
      if (json.success) {
        setIsCreateOpen(false);
        fetchBatches();
      } else {
        setError(json.message || 'Failed to create sterilization batch.');
      }
    } catch (err: any) {
      setError(err.message || 'Error creating sterilization batch.');
    } finally {
      setLoading(false);
    }
  };

  // Update Batch Submit
  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBatch) return;
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE}/cssd/${selectedBatch._id}`, {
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

      const json = await res.json();
      if (json.success) {
        setIsUpdateOpen(false);
        setSelectedBatch(null);
        fetchBatches();
      } else {
        setError(json.message || 'Failed to update sterilization batch.');
      }
    } catch (err: any) {
      setError(err.message || 'Error updating batch.');
    } finally {
      setLoading(false);
    }
  };

  const openUpdateModal = (batch: any) => {
    setSelectedBatch(batch);
    setUpdateForm({
      status: batch.status || 'RELEASED',
      biologicalIndicatorPassed: batch.biologicalIndicatorPassed ?? true,
      notes: batch.notes || '',
    });
    setIsUpdateOpen(true);
  };

  return (
    <div className="space-y-6 font-sans antialiased text-slate-800 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-5">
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
            className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-200 transition"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Sync Batches
          </button>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1b7b68] text-white text-xs font-bold rounded-xl hover:bg-[#166657] transition shadow-md shadow-[#1b7b68]/20"
          >
            <Plus className="h-4 w-4" /> Start Sterilization Batch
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

      {/* KPI Banner */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-5">
        <div className="p-4 rounded-2xl bg-white border border-slate-100 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Batches</p>
          <p className="text-2xl font-black text-slate-900">{kpis.total}</p>
        </div>
        <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-100 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">In Process / Queued</p>
          <p className="text-2xl font-black text-amber-900">{kpis.queued}</p>
        </div>
        <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-100 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Sterilized &amp; Released</p>
          <p className="text-2xl font-black text-emerald-900">{kpis.released}</p>
        </div>
        <div className="p-4 rounded-2xl bg-purple-50/80 border border-purple-100 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-purple-800">BI Indicator Passed</p>
          <p className="text-2xl font-black text-purple-900">{kpis.passedBI}</p>
        </div>
        <div className="p-4 rounded-2xl bg-sky-50/80 border border-sky-100 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-sky-800">Sterile Pass Rate</p>
          <p className="text-2xl font-black text-sky-900">{kpis.passRate}%</p>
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
            placeholder="Search batch number or sterilizer ID..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 outline-none focus:border-[#1b7b68] focus:bg-white transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold">
            <Filter className="h-3.5 w-3.5 text-[#1b7b68]" /> Method:
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 rounded-xl px-3 py-2 outline-none focus:border-[#1b7b68]"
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
            className="bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 rounded-xl px-3 py-2 outline-none focus:border-[#1b7b68]"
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

      {/* Main Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-16 bg-white rounded-3xl border border-slate-100 shadow-sm space-y-3">
          <Loader2 className="h-8 w-8 animate-spin text-[#1b7b68]" />
          <p className="text-xs font-bold text-slate-500">Loading autoclave cycles &amp; CSSD telemetry...</p>
        </div>
      ) : filteredBatches.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-slate-100 shadow-sm space-y-3">
          <ShieldCheck className="h-12 w-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No Sterilization Batches Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Click below to queue a new sterilization batch for operating room surgical sets.
          </p>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#1b7b68] text-white text-xs font-bold rounded-xl hover:bg-[#166657] transition mt-2"
          >
            <Plus className="h-3.5 w-3.5" /> Start New Batch
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBatches.map((batch) => (
            <div
              key={batch._id}
              className="group relative flex flex-col justify-between p-5 bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition space-y-3"
            >
              <div className="space-y-3">
                {/* Batch Number & Status */}
                <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#e8f5f3] text-[#1b7b68] font-black text-xs">
                      <Boxes className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-slate-900">Batch #{batch.batchNumber}</p>
                      <p className="text-[10px] text-slate-400 font-medium">{batch.sterilizerId}</p>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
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
                </div>

                {/* Sterilization Method & Telemetry */}
                <div className="grid grid-cols-2 gap-2 bg-slate-50/80 p-3 rounded-2xl text-xs font-medium">
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Method</p>
                    <p className="font-bold text-slate-800">{batch.sterilizationType}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Temperature</p>
                    <p className="font-bold text-slate-800 flex items-center gap-1">
                      <Thermometer className="h-3 w-3 text-rose-500" /> {batch.temperatureC}°C
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Cycle Time</p>
                    <p className="font-bold text-slate-800 flex items-center gap-1">
                      <Clock className="h-3 w-3 text-sky-500" /> {batch.cycleDurationMin} mins
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Biological Indicator</p>
                    <p className={`font-black ${batch.biologicalIndicatorPassed ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {batch.biologicalIndicatorPassed ? 'PASSED' : 'FAILED'}
                    </p>
                  </div>
                </div>

                {batch.notes && (
                  <p className="text-[11px] text-slate-500 italic bg-slate-50 p-2.5 rounded-xl">
                    &ldquo;{batch.notes}&rdquo;
                  </p>
                )}
              </div>

              {/* Action Controls */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  onClick={() => openUpdateModal(batch)}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-[#1b7b68] hover:text-white text-xs font-bold text-slate-700 transition"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Verify Indicator &amp; Release Batch
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Start Sterilization Batch Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Flame className="h-5 w-5 text-[#1b7b68]" /> Start Sterilization Batch
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Configure autoclave sterilizer, method, temperature, and cycle duration.</p>
              </div>
              <button onClick={() => setIsCreateOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Batch Number</label>
                  <input
                    type="text"
                    required
                    value={createForm.batchNumber}
                    onChange={(e) => setCreateForm({ ...createForm, batchNumber: e.target.value })}
                    placeholder="B-2026-0902"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Sterilizer Equipment ID</label>
                  <input
                    type="text"
                    required
                    value={createForm.sterilizerId}
                    onChange={(e) => setCreateForm({ ...createForm, sterilizerId: e.target.value })}
                    placeholder="AUTOCLAVE-01"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Method</label>
                  <select
                    value={createForm.sterilizationType}
                    onChange={(e) => setCreateForm({ ...createForm, sterilizationType: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#1b7b68]"
                  >
                    <option value="AUTOCLAVE">Autoclave</option>
                    <option value="ETHYLENE_OXIDE">Ethylene Oxide</option>
                    <option value="PLASMA_GAS">Plasma Gas</option>
                    <option value="DRY_HEAT">Dry Heat</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Temp (°C)</label>
                  <input
                    type="number"
                    required
                    value={createForm.temperatureC}
                    onChange={(e) => setCreateForm({ ...createForm, temperatureC: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Duration (Min)</label>
                  <input
                    type="number"
                    required
                    value={createForm.cycleDurationMin}
                    onChange={(e) => setCreateForm({ ...createForm, cycleDurationMin: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Batch Notes &amp; Instrument Tray Sets</label>
                <textarea
                  rows={2}
                  value={createForm.notes}
                  onChange={(e) => setCreateForm({ ...createForm, notes: e.target.value })}
                  placeholder="e.g. Major surgery trays, orthopedics kit..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs outline-none focus:border-[#1b7b68]"
                />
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
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Queue Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Verify & Release Batch Modal */}
      {isUpdateOpen && selectedBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-black text-slate-900">Verify &amp; Release Batch #{selectedBatch.batchNumber}</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {selectedBatch.sterilizerId} — {selectedBatch.sterilizationType}
                </p>
              </div>
              <button onClick={() => setIsUpdateOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Batch Status</label>
                <select
                  value={updateForm.status}
                  onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#1b7b68]"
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
                  <p className="text-[10px] text-slate-400">Biological spore vial pass / fail verification</p>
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
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Quality &amp; Release Notes</label>
                <textarea
                  rows={3}
                  value={updateForm.notes}
                  onChange={(e) => setUpdateForm({ ...updateForm, notes: e.target.value })}
                  placeholder="Record chemical indicator strip result, sterility release stamp, or notes..."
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
