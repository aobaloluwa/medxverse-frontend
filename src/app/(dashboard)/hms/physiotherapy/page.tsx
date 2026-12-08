'use client';

import React, { useEffect, useState, useMemo, useCallback, FormEvent } from 'react';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Dumbbell,
  Edit3,
  Filter,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Stethoscope,
  TrendingDown,
  UserRound,
  Users,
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

type SessionStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
type PhysioCategory = 'MUSCULOSKELETON' | 'NEUROLOGICAL' | 'PEDIATRIC' | 'SPORTS_REHAB' | 'POST_SURGERY';

interface PhysioSession {
  _id: string;
  category: PhysioCategory;
  treatmentPlan: string;
  painScalePre: number;
  painScalePost?: number;
  status: SessionStatus;
  notes?: string;
  patientId?: {
    _id?: string;
    firstName?: string;
    lastName?: string;
    mrn?: string;
  };
  therapistId?: {
    _id?: string;
    firstName?: string;
    lastName?: string;
    role?: string;
  };
  patientName?: string;
  mrn?: string;
  therapistName?: string;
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

export default function PhysiotherapyPage() {
  const [sessions, setSessions] = useState<PhysioSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  // Modals
  const [modal, setModal] = useState<'create' | 'update' | null>(null);
  const [selectedSession, setSelectedSession] = useState<PhysioSession | null>(null);

  // Form State
  const [form, setForm] = useState({
    patientName: '',
    mrn: '',
    therapistName: 'Dr. Sarah Jenkins (PT)',
    category: 'MUSCULOSKELETON' as PhysioCategory,
    treatmentPlan: 'Post-ACL Reconstruction Knee Mobilization & Quad Strengthening',
    painScalePre: '7',
    painScalePost: '',
    status: 'SCHEDULED' as SessionStatus,
    notes: '',
  });

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/physiotherapy`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setSessions(json.data || []);
      } else {
        const errJson = await res.json().catch(() => ({}));
        setError(errJson.message || 'Failed to fetch physiotherapy telemetry.');
      }
    } catch (err: any) {
      setError('Unable to connect to physiotherapy service.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      const pName = `${s.patientId?.firstName || ''} ${s.patientId?.lastName || ''} ${s.patientName || ''}`.toLowerCase();
      const mrn = (s.patientId?.mrn || s.mrn || '').toLowerCase();
      const plan = (s.treatmentPlan || '').toLowerCase();
      const query = searchQuery.toLowerCase();

      const matchesSearch = !query || pName.includes(query) || mrn.includes(query) || plan.includes(query);
      const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
      const matchesCategory = categoryFilter === 'ALL' || s.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [sessions, searchQuery, statusFilter, categoryFilter]);

  const stats = useMemo(() => {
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

  const handleCreateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/physiotherapy`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          patientName: form.patientName,
          mrn: form.mrn,
          therapistName: form.therapistName,
          category: form.category,
          treatmentPlan: form.treatmentPlan,
          painScalePre: parseInt(form.painScalePre, 10),
          status: 'SCHEDULED',
          notes: form.notes,
        }),
      });

      if (res.ok) {
        setModal(null);
        fetchSessions();
      } else {
        const errJson = await res.json().catch(() => ({}));
        setError(errJson.message || 'Failed to schedule rehab session.');
      }
    } catch (err: any) {
      setError(err.message || 'Error connecting to server.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedSession) return;
    setSaving(true);
    setError(null);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/physiotherapy/${selectedSession._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: form.status,
          painScalePost: form.painScalePost ? parseInt(form.painScalePost, 10) : undefined,
          notes: form.notes,
        }),
      });

      if (res.ok) {
        setModal(null);
        setSelectedSession(null);
        fetchSessions();
      } else {
        const errJson = await res.json().catch(() => ({}));
        setError(errJson.message || 'Failed to update session.');
      }
    } catch (err: any) {
      setError(err.message || 'Error updating session.');
    } finally {
      setSaving(false);
    }
  };

  const openUpdateModal = (session: PhysioSession) => {
    setSelectedSession(session);
    setForm({
      patientName: session.patientId?.firstName
        ? `${session.patientId.firstName} ${session.patientId.lastName || ''}`
        : session.patientName || '',
      mrn: session.patientId?.mrn || session.mrn || '',
      therapistName: session.therapistId?.firstName
        ? `${session.therapistId.firstName} ${session.therapistId.lastName || ''}`
        : session.therapistName || 'Dr. Sarah Jenkins',
      category: session.category,
      treatmentPlan: session.treatmentPlan,
      painScalePre: session.painScalePre.toString(),
      painScalePost: session.painScalePost?.toString() || '',
      status: session.status,
      notes: session.notes || '',
    });
    setModal('update');
  };

  return (
    <div className="space-y-6 font-sans antialiased text-slate-800 pb-12">
      {/* Eyebrow Header */}
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#1b7b68]">
          MHMS CLINICAL CARE
        </p>
        <div className="mt-1 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 flex items-center gap-2.5">
              <Dumbbell className="h-7 w-7 text-[#1b7b68]" /> Physiotherapy &amp; Rehabilitation
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Musculoskeletal, neurological, sports rehab, and post-operative physical therapy &amp; pain tracking.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={fetchSessions}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm hover:border-slate-300 hover:bg-slate-50 transition active:scale-98"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#1b7b68] ${loading ? 'animate-spin' : ''}`} /> Refresh Telemetry
            </button>
            <button
              onClick={() => {
                setForm({
                  patientName: '',
                  mrn: '',
                  therapistName: 'Dr. Sarah Jenkins (PT)',
                  category: 'MUSCULOSKELETON',
                  treatmentPlan: 'Post-ACL Reconstruction Knee Mobilization & Quad Strengthening',
                  painScalePre: '7',
                  painScalePost: '',
                  status: 'SCHEDULED',
                  notes: '',
                });
                setModal('create');
              }}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#1b7b68] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-[#1b7b68]/20 hover:bg-[#166657] transition active:scale-98"
            >
              <Plus className="h-4 w-4" /> Schedule Rehab Session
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

      {/* KPI Banner */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Sessions</p>
          <p className="text-2xl font-black text-slate-900">{stats.total}</p>
        </div>
        <div className="rounded-3xl border border-amber-100 bg-amber-50/60 p-5 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Scheduled</p>
          <p className="text-2xl font-black text-amber-900">{stats.scheduled}</p>
        </div>
        <div className="rounded-3xl border border-emerald-100 bg-emerald-50/60 p-5 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Completed</p>
          <p className="text-2xl font-black text-emerald-900">{stats.completed}</p>
        </div>
        <div className="rounded-3xl border border-purple-100 bg-purple-50/60 p-5 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-purple-800">Post-Surgery</p>
          <p className="text-2xl font-black text-purple-900">{stats.postSurgery}</p>
        </div>
        <div className="rounded-3xl border border-sky-100 bg-sky-50/60 p-5 shadow-sm space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-sky-800">Avg Pain Reduction</p>
          <p className="text-2xl font-black text-sky-900 flex items-center gap-1">
            <TrendingDown className="h-5 w-5 text-emerald-600" /> -{stats.avgPainReduction} <span className="text-xs font-semibold">pts</span>
          </p>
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
              placeholder="Search patient name, MRN, or treatment plan..."
              className={inputClass.replace('mt-2', '')}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className={selectClass.replace('mt-2', '')}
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
              className={selectClass.replace('mt-2', '')}
            >
              <option value="ALL">All Statuses</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Sessions Table */}
        {loading ? (
          <div className="flex flex-col items-center justify-center p-12 text-slate-400 space-y-2">
            <Loader2 className="h-7 w-7 animate-spin text-[#1b7b68]" />
            <p className="text-xs font-bold">Loading therapy sessions &amp; plans...</p>
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <Dumbbell className="h-10 w-10 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">No Physical Therapy Sessions Found</p>
            <p className="text-xs">No active sessions match your search criteria. Click &quot;Schedule Rehab Session&quot; to add one.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-medium text-slate-700">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-black uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Patient</th>
                  <th className="py-3 px-3">Treatment Plan</th>
                  <th className="py-3 px-3">Therapist</th>
                  <th className="py-3 px-3">Pre / Post Pain</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredSessions.map((session) => (
                  <tr key={session._id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-3">
                      <span className="inline-flex rounded-lg bg-[#e8f5f3] px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-[#1b7b68]">
                        {session.category?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-bold text-slate-900">
                        {session.patientId?.firstName
                          ? `${session.patientId.firstName} ${session.patientId.lastName || ''}`
                          : session.patientName || 'Rehab Patient'}
                      </p>
                      <p className="text-[10px] text-slate-400">MRN: {session.patientId?.mrn || session.mrn || 'HMS-PT-8801'}</p>
                    </td>
                    <td className="py-3.5 px-3 max-w-xs">
                      <p className="font-semibold text-slate-800 truncate">{session.treatmentPlan}</p>
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-bold text-slate-800">
                        {session.therapistId?.firstName
                          ? `${session.therapistId.firstName} ${session.therapistId.lastName || ''}`
                          : session.therapistName || 'Dr. Sarah Jenkins'}
                      </p>
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-bold text-rose-600">Pre: {session.painScalePre}/10</p>
                      <p className="text-[10px] text-emerald-600 font-bold">
                        Post: {session.painScalePost !== undefined ? `${session.painScalePost}/10` : 'Pending'}
                      </p>
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase border ${
                          session.status === 'COMPLETED'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : session.status === 'SCHEDULED'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {session.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <button
                        onClick={() => openUpdateModal(session)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-[#1b7b68] hover:text-white hover:border-[#1b7b68] transition"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Schedule Rehab Session Modal */}
      <Modal
        open={modal === 'create'}
        onClose={() => setModal(null)}
        title="Schedule Physical Therapy Session"
        eyebrow="Rehabilitation Treatment Setup"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-extrabold uppercase text-slate-500">Patient Name</label>
              <input
                type="text"
                required
                value={form.patientName}
                onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                placeholder="e.g. Michael Vance"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-[11px] font-extrabold uppercase text-slate-500">MRN Number</label>
              <input
                type="text"
                required
                value={form.mrn}
                onChange={(e) => setForm({ ...form, mrn: e.target.value })}
                placeholder="e.g. HMS-PT-8801"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-extrabold uppercase text-slate-500">Therapist</label>
              <input
                type="text"
                required
                value={form.therapistName}
                onChange={(e) => setForm({ ...form, therapistName: e.target.value })}
                placeholder="Dr. Sarah Jenkins"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-[11px] font-extrabold uppercase text-slate-500">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as PhysioCategory })}
                className={selectClass}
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
            <label className="block text-[11px] font-extrabold uppercase text-slate-500">Treatment Plan Details</label>
            <textarea
              rows={2}
              required
              value={form.treatmentPlan}
              onChange={(e) => setForm({ ...form, treatmentPlan: e.target.value })}
              placeholder="e.g. Gait retraining, joint mobilization..."
              className={textareaClass}
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase text-slate-500">Pre-Treatment Pain Scale (0-10)</label>
            <input
              type="number"
              min="0"
              max="10"
              required
              value={form.painScalePre}
              onChange={(e) => setForm({ ...form, painScalePre: e.target.value })}
              className={inputClass}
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
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Schedule Session
            </button>
          </div>
        </form>
      </Modal>

      {/* Update Progress Modal */}
      <Modal
        open={modal === 'update'}
        onClose={() => setModal(null)}
        title="Update Pain Scale &amp; Progress"
        eyebrow="Clinical Therapy Evaluation"
      >
        <form onSubmit={handleUpdateSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-extrabold uppercase text-slate-500">Session Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as SessionStatus })}
              className={selectClass}
            >
              <option value="COMPLETED">Completed</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase text-slate-500">Post-Treatment Pain Scale (0-10)</label>
            <input
              type="number"
              min="0"
              max="10"
              value={form.painScalePost}
              onChange={(e) => setForm({ ...form, painScalePost: e.target.value })}
              placeholder="e.g. 3"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase text-slate-500">Therapist Notes &amp; Observations</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Record range of motion, muscle response..."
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
