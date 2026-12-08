'use client';

import React, { useEffect, useState, useMemo } from 'react';
import {
  Activity,
  Dumbbell,
  Plus,
  RefreshCw,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  X,
  Edit3,
  User,
  HeartPulse,
  TrendingDown,
  Clock,
} from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://medxverse-backend.onrender.com/api/v1';

export default function PhysiotherapyPage() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Modal States
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState<any>(null);

  // Form State for New Session
  const [createForm, setCreateForm] = useState({
    patientName: '',
    mrn: '',
    therapistName: 'Dr. Sarah Jenkins (PT)',
    category: 'MUSCULOSKELETON',
    treatmentPlan: 'Post-ACL Reconstruction Knee Mobilization & Quad Strengthening',
    painScalePre: '7',
    notes: '',
  });

  // Update Session Form State
  const [updateForm, setUpdateForm] = useState({
    painScalePost: '',
    status: 'COMPLETED',
    notes: '',
  });

  const fetchSessions = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE}/physiotherapy`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setSessions(json.data || []);
      } else {
        setError(json.message || 'Failed to fetch physiotherapy sessions.');
      }
    } catch (err: any) {
      setError('Unable to connect to physiotherapy service.');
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
      const plan = (s.treatmentPlan || '').toLowerCase();
      const search = searchQuery.toLowerCase();

      const matchesSearch = !search || patientName.includes(search) || mrn.includes(search) || plan.includes(search);
      const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
      const matchesCategory = categoryFilter === 'ALL' || s.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [sessions, searchQuery, statusFilter, categoryFilter]);

  // KPI Calculations
  const kpis = useMemo(() => {
    const total = sessions.length;
    const scheduled = sessions.filter((s) => s.status === 'SCHEDULED').length;
    const completed = sessions.filter((s) => s.status === 'COMPLETED').length;
    const postSurgery = sessions.filter((s) => s.category === 'POST_SURGERY').length;
    const avgPainReduction =
      completed > 0
        ? Math.round(
            sessions
              .filter((s) => s.status === 'COMPLETED' && s.painScalePost !== undefined)
              .reduce((acc, s) => acc + (s.painScalePre - (s.painScalePost || 0)), 0) / completed
          )
        : 0;

    return { total, scheduled, completed, postSurgery, avgPainReduction };
  }, [sessions]);

  // Create Session Submit
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE}/physiotherapy`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...createForm,
          painScalePre: parseInt(createForm.painScalePre, 10),
          patientId: '650000000000000000000001',
          status: 'SCHEDULED',
        }),
      });

      const json = await res.json();
      if (json.success) {
        setIsCreateOpen(false);
        fetchSessions();
      } else {
        setError(json.message || 'Failed to schedule rehab session.');
      }
    } catch (err: any) {
      setError(err.message || 'Error creating rehab session.');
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
      const res = await fetch(`${API_BASE}/physiotherapy/${selectedSession._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: updateForm.status,
          painScalePost: updateForm.painScalePost ? parseInt(updateForm.painScalePost, 10) : undefined,
          notes: updateForm.notes,
        }),
      });

      const json = await res.json();
      if (json.success) {
        setIsUpdateOpen(false);
        setSelectedSession(null);
        fetchSessions();
      } else {
        setError(json.message || 'Failed to update rehab session.');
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
      painScalePost: session.painScalePost?.toString() || '',
      status: session.status || 'COMPLETED',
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
            <Dumbbell className="h-7 w-7 text-[#1b7b68]" /> Physiotherapy &amp; Rehabilitation Workstation
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Musculoskeletal, neurological, pediatric, and post-operative physical therapy &amp; pain tracking.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchSessions}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-200 transition"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Telemetry
          </button>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1b7b68] text-white text-xs font-bold rounded-xl hover:bg-[#166657] transition shadow-md shadow-[#1b7b68]/20"
          >
            <Plus className="h-4 w-4" /> Schedule Rehab Session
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
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Sessions</p>
          <p className="text-2xl font-black text-slate-900">{kpis.total}</p>
        </div>
        <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-100 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Scheduled</p>
          <p className="text-2xl font-black text-amber-900">{kpis.scheduled}</p>
        </div>
        <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-100 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Completed</p>
          <p className="text-2xl font-black text-emerald-900">{kpis.completed}</p>
        </div>
        <div className="p-4 rounded-2xl bg-purple-50/80 border border-purple-100 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-purple-800">Post-Surgery</p>
          <p className="text-2xl font-black text-purple-900">{kpis.postSurgery}</p>
        </div>
        <div className="p-4 rounded-2xl bg-sky-50/80 border border-sky-100 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-sky-800">Avg Pain Reduction</p>
          <p className="text-2xl font-black text-sky-900 flex items-center gap-1">
            <TrendingDown className="h-5 w-5 text-emerald-600" /> -{kpis.avgPainReduction} <span className="text-xs font-semibold">pts</span>
          </p>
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
            placeholder="Search patient name, MRN, or treatment plan..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 outline-none focus:border-[#1b7b68] focus:bg-white transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold">
            <Filter className="h-3.5 w-3.5 text-[#1b7b68]" /> Category:
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 rounded-xl px-3 py-2 outline-none focus:border-[#1b7b68]"
          >
            <option value="ALL">All Categories</option>
            <option value="MUSCULOSKELETON">Musculoskeletal</option>
            <option value="NEUROLOGICAL">Neurological</option>
            <option value="PEDIATRIC">Pediatric</option>
            <option value="SPORTS_REHAB">Sports Rehab</option>
            <option value="POST_SURGERY">Post-Surgery</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 rounded-xl px-3 py-2 outline-none focus:border-[#1b7b68]"
          >
            <option value="ALL">All Statuses</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Main Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-16 bg-white rounded-3xl border border-slate-100 shadow-sm space-y-3">
          <Loader2 className="h-8 w-8 animate-spin text-[#1b7b68]" />
          <p className="text-xs font-bold text-slate-500">Loading therapy sessions &amp; rehab plans...</p>
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-slate-100 shadow-sm space-y-3">
          <Dumbbell className="h-12 w-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No Physical Therapy Sessions Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Click below to schedule a new physical therapy session and record treatment telemetry.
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
              className="group relative flex flex-col justify-between p-5 bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition space-y-3"
            >
              <div className="space-y-3">
                {/* Category & Status */}
                <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                  <span className="text-xs font-black text-[#1b7b68] uppercase tracking-wider bg-[#e8f5f3] px-2.5 py-1 rounded-lg">
                    {session.category?.replace('_', ' ')}
                  </span>
                  <span
                    className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                      session.status === 'COMPLETED'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : session.status === 'SCHEDULED'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {session.status}
                  </span>
                </div>

                {/* Patient Info */}
                <div>
                  <h4 className="text-sm font-black text-slate-900 leading-tight">
                    {session.patientId?.firstName
                      ? `${session.patientId.firstName} ${session.patientId.lastName || ''}`
                      : session.patientName || 'Rehab Patient'}
                  </h4>
                  <p className="text-xs font-semibold text-slate-400 mt-0.5">
                    MRN: {session.patientId?.mrn || session.mrn || 'HMS-PT-8801'}
                  </p>
                </div>

                {/* Treatment Plan Description */}
                <div className="p-3 bg-slate-50/80 rounded-2xl border border-slate-100/80 text-xs">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Treatment Plan</p>
                  <p className="font-semibold text-slate-800 mt-0.5 line-clamp-2">{session.treatmentPlan}</p>
                </div>

                {/* Pain Scale Bar */}
                <div className="grid grid-cols-2 gap-2 bg-slate-50/80 p-3 rounded-2xl text-xs font-medium">
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Pre-Pain Scale</p>
                    <p className="font-black text-rose-600 text-sm">{session.painScalePre}/10</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Post-Pain Scale</p>
                    <p className="font-black text-emerald-600 text-sm">
                      {session.painScalePost !== undefined ? `${session.painScalePost}/10` : 'Pending'}
                    </p>
                  </div>
                </div>

                {session.notes && (
                  <p className="text-[11px] text-slate-500 italic bg-slate-50 p-2.5 rounded-xl">
                    &ldquo;{session.notes}&rdquo;
                  </p>
                )}
              </div>

              {/* Action Controls */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  onClick={() => openUpdateModal(session)}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-[#1b7b68] hover:text-white text-xs font-bold text-slate-700 transition"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Update Pain Scale &amp; Status
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Schedule Rehab Session Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Dumbbell className="h-5 w-5 text-[#1b7b68]" /> Schedule Physical Therapy Session
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Assign category, treatment plan, and initial pain score.</p>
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
                    placeholder="e.g. Michael Vance"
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
                    placeholder="e.g. HMS-PT-8801"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Therapist</label>
                  <input
                    type="text"
                    required
                    value={createForm.therapistName}
                    onChange={(e) => setCreateForm({ ...createForm, therapistName: e.target.value })}
                    placeholder="Dr. Sarah Jenkins"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#1b7b68]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Rehab Category</label>
                  <select
                    value={createForm.category}
                    onChange={(e) => setCreateForm({ ...createForm, category: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#1b7b68]"
                  >
                    <option value="MUSCULOSKELETON">Musculoskeletal</option>
                    <option value="NEUROLOGICAL">Neurological</option>
                    <option value="PEDIATRIC">Pediatric</option>
                    <option value="SPORTS_REHAB">Sports Rehab</option>
                    <option value="POST_SURGERY">Post-Surgery</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Treatment Plan Details</label>
                <textarea
                  rows={2}
                  required
                  value={createForm.treatmentPlan}
                  onChange={(e) => setCreateForm({ ...createForm, treatmentPlan: e.target.value })}
                  placeholder="e.g. Gait retraining, joint mobilization, electrical stimulation..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs outline-none focus:border-[#1b7b68]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Pre-Treatment Pain Scale (0-10)</label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  required
                  value={createForm.painScalePre}
                  onChange={(e) => setCreateForm({ ...createForm, painScalePre: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#1b7b68]"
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
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Schedule Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Progress Modal */}
      {isUpdateOpen && selectedSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-black text-slate-900">Update Pain Scale &amp; Progress</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {selectedSession.patientId?.firstName || 'Patient'} — Pre-Pain: {selectedSession.painScalePre}/10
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
                  <option value="COMPLETED">Completed</option>
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Post-Treatment Pain Scale (0-10)</label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  value={updateForm.painScalePost}
                  onChange={(e) => setUpdateForm({ ...updateForm, painScalePost: e.target.value })}
                  placeholder="e.g. 3"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#1b7b68]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Therapist Notes &amp; Observations</label>
                <textarea
                  rows={3}
                  value={updateForm.notes}
                  onChange={(e) => setUpdateForm({ ...updateForm, notes: e.target.value })}
                  placeholder="Record range of motion, muscle response, or post-exercise notes..."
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
