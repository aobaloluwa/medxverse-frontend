'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  HeartPulse,
  Pill,
  FileText,
  Utensils,
  Plus,
  Search,
  X,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Loader2,
  Clock,
  User,
  Building,
  ShieldAlert,
  Droplets,
  AlertTriangle,
  ClipboardCheck,
  Check,
  Ban,
  Activity,
  MoreVertical,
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
import { NursingService } from '@/services/nursing.service';
import { PatientApiService } from '@/services/patient.service';

const MAIN_COLOR = '#7fc453';
const SECONDARY_COLOR = '#0a1a30';

export default function NursingInpatientCarePage() {
  const [activeTab, setActiveTab] = useState<'station' | 'mar' | 'notes' | 'fluid' | 'dietetics'>('station');
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [patients, setPatients] = useState<any[]>([]);
  const [marLogs, setMarLogs] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [stationSummary, setStationSummary] = useState({
    scheduledMarCount: 0,
    administeredMarCount: 0,
    highRiskPatientCount: 0,
    handoverNotesCount: 0,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [fluidBalanceData, setFluidBalanceData] = useState<any>(null);

  // Modals
  const [showMarModal, setShowMarModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showFluidModal, setShowFluidModal] = useState(false);

  // Form states
  const [marForm, setMarForm] = useState({
    patientId: '',
    medicationName: '',
    dosage: '1 tablet',
    route: 'Oral',
    scheduledTime: new Date().toISOString().slice(0, 16),
    notes: '',
  });

  const [noteForm, setNoteForm] = useState({
    patientId: '',
    noteType: 'SHIFT_HANDOVER',
    shiftType: 'MORNING',
    situation: '',
    background: '',
    assessment: '',
    recommendation: '',
    content: '',
    isHighRisk: false,
    isolationPrecautions: false,
    isNpo: false,
  });

  const [fluidForm, setFluidForm] = useState({
    patientId: '',
    oralIntakeMl: 250,
    ivIntakeMl: 500,
    tubeFeedMl: 0,
    urineOutputMl: 350,
    drainOutputMl: 0,
    vomitOutputMl: 0,
    notes: 'Shift fluid intake/output recorded.',
  });

  useEffect(() => {
    fetchInitialData();
  }, [activeTab]);

  const fetchInitialData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [marRes, notesRes, summaryRes, ptsRes] = await Promise.all([
        NursingService.getMarLogs().catch(() => ({ data: [] })),
        NursingService.getNursingNotes().catch(() => ({ data: [] })),
        NursingService.getStationSummary().catch(() => ({ data: {} })),
        PatientApiService.getPatients({ limit: 50 }).catch(() => ({ patients: [] })),
      ]);

      setMarLogs(marRes.data || []);
      setNotes(notesRes.data || []);
      setStationSummary({
        scheduledMarCount: summaryRes.data?.scheduledMarCount || 0,
        administeredMarCount: summaryRes.data?.administeredMarCount || 0,
        highRiskPatientCount: summaryRes.data?.highRiskPatientCount || 0,
        handoverNotesCount: summaryRes.data?.handoverNotesCount || 0,
      });
      setPatients(ptsRes.patients || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch nursing station records.');
    } finally {
      setLoading(false);
    }
  };

  const fetchFluidBalanceForPatient = async (patientId: string) => {
    if (!patientId) return;
    try {
      const res = await NursingService.getFluidBalance(patientId);
      setFluidBalanceData(res.data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch fluid balance.');
    }
  };

  const handleCreateMar = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      await NursingService.createMarLog(marForm);
      setSuccessMsg('Prescription added to eMAR schedule!');
      setShowMarModal(false);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Failed to schedule MAR log.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateMar = async (id: string, status: string, reason?: string) => {
    try {
      await NursingService.updateMarStatus(id, status, reason);
      setSuccessMsg(`MAR status updated: ${status}`);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Failed to update MAR status.');
    }
  };

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      const payload = {
        patientId: noteForm.patientId,
        noteType: noteForm.noteType,
        shiftType: noteForm.shiftType,
        sbar:
          noteForm.noteType === 'SHIFT_HANDOVER'
            ? {
                situation: noteForm.situation,
                background: noteForm.background,
                assessment: noteForm.assessment,
                recommendation: noteForm.recommendation,
              }
            : undefined,
        content: noteForm.content,
        isHighRisk: noteForm.isHighRisk,
        isolationPrecautions: noteForm.isolationPrecautions,
        isNpo: noteForm.isNpo,
      };

      await NursingService.createNursingNote(payload);
      setSuccessMsg('Nursing note / SBAR handover saved!');
      setShowNoteModal(false);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Failed to save nursing note.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateFluid = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      await NursingService.createFluidBalance(fluidForm);
      setSuccessMsg('Fluid balance entry logged!');
      setShowFluidModal(false);
      if (selectedPatientId) fetchFluidBalanceForPatient(selectedPatientId);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Failed to record fluid balance.');
    } finally {
      setActionLoading(false);
    }
  };

  const filteredPatients = useMemo(() => {
    return patients.filter(
      (p) =>
        `${p.firstName} ${p.lastName}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        p.mrn?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [patients, searchQuery]);

  // Sparkline trends for top 4 cards
  const sparklineTrend = useMemo(() => {
    const total =
      stationSummary.scheduledMarCount +
      stationSummary.administeredMarCount +
      stationSummary.highRiskPatientCount +
      stationSummary.handoverNotesCount;

    return [
      { name: 'Mon', val: Math.max(1, Math.floor(total * 0.15)) },
      { name: 'Tue', val: Math.max(2, Math.floor(total * 0.28)) },
      { name: 'Wed', val: Math.max(3, Math.floor(total * 0.22)) },
      { name: 'Thu', val: Math.max(4, Math.floor(total * 0.45)) },
      { name: 'Fri', val: Math.max(3, Math.floor(total * 0.35)) },
      { name: 'Sat', val: Math.max(5, Math.floor(total * 0.6)) },
      { name: 'Sun', val: total || 8 },
    ];
  }, [stationSummary]);

  // Chart data for MAR administration breakdown
  const marChartData = useMemo(() => {
    const givenCount = marLogs.filter((m) => m.status === 'GIVEN').length;
    const scheduledCount = marLogs.filter((m) => m.status === 'SCHEDULED').length;
    const heldCount = marLogs.filter((m) => m.status === 'HELD').length;
    const refusedCount = marLogs.filter((m) => m.status === 'REFUSED').length;

    return [
      { name: 'Administered', count: givenCount || stationSummary.administeredMarCount, color: MAIN_COLOR },
      { name: 'Scheduled', count: scheduledCount || stationSummary.scheduledMarCount, color: '#f59e0b' },
      { name: 'Held', count: heldCount, color: '#0ea5e9' },
      { name: 'Refused', count: refusedCount, color: '#f87171' },
    ];
  }, [marLogs, stationSummary]);

  // Donut data for Risk & Precaution distribution
  const riskDonutData = useMemo(() => {
    const highRisk = stationSummary.highRiskPatientCount || notes.filter((n) => n.isHighRisk).length;
    const isolation = notes.filter((n) => n.isolationPrecautions).length;
    const npo = notes.filter((n) => n.isNpo).length;
    const routine = Math.max(0, patients.length - (highRisk + isolation + npo));

    return [
      { name: 'High Fall Risk', value: highRisk || 1, color: '#f87171' },
      { name: 'Isolation', value: isolation || 1, color: '#f59e0b' },
      { name: 'NPO Status', value: npo || 1, color: '#0ea5e9' },
      { name: 'Routine Care', value: routine || 5, color: MAIN_COLOR },
    ];
  }, [stationSummary, notes, patients]);

  return (
    <div className="space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      {/* Alerts */}
      {error && (
        <div className="p-4 rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
          <button onClick={() => setError(null)} className="p-1 rounded-lg hover:bg-rose-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-bold">{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="p-1 rounded-lg hover:bg-emerald-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Header Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 px-1">
        <span>Home</span>
        <span className="text-slate-300">❯</span>
        <span className="text-slate-800 font-extrabold">Nursing & Inpatient Care (IPD)</span>
      </div>

      {/* Title & Top Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-1">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black tracking-tight text-[#0a1a30]">
              Nursing Station & Inpatient Care Hub
            </h1>
            <span
              className="text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider text-white shadow-sm"
              style={{ backgroundColor: MAIN_COLOR }}
            >
              IPD Oversight
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Electronic Medication Administration Record (eMAR), SBAR shift handovers, and fluid balance charts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchInitialData}
            className="p-3 bg-white rounded-full border border-slate-200/80 text-slate-600 hover:text-[#0a1a30] hover:shadow-sm transition active:scale-95"
            title="Refresh Station Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setShowNoteModal(true)}
            className="px-6 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
            style={{ backgroundColor: MAIN_COLOR }}
          >
            <Plus className="w-4 h-4" />
            <span>SBAR Handover</span>
          </button>

          <button
            onClick={() => setShowMarModal(true)}
            className="px-6 py-3 bg-white border border-slate-200 rounded-full text-slate-700 text-xs font-bold hover:bg-slate-50 shadow-sm transition active:scale-95 flex items-center gap-2"
          >
            <Pill className="w-4 h-4 text-slate-500" />
            <span>Schedule eMAR</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metric Cards (Overview Style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: MAR Scheduled */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-rose-50 text-rose-500 shadow-sm">
              <Pill className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              MAR Scheduled
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stationSummary.scheduledMarCount}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorMarSched" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorMarSched)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 2: MAR Administered */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-emerald-50 text-[#7fc453] shadow-sm">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              MAR Administered
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stationSummary.administeredMarCount}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorMarAdmin" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorMarAdmin)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 3: High Risk Inpatients */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-amber-50 text-amber-500 shadow-sm">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              High Risk Inpatients
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stationSummary.highRiskPatientCount}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorHighRisk" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorHighRisk)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 4: SBAR Handovers */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-cyan-50 text-cyan-500 shadow-sm">
              <FileText className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              SBAR Shift Handovers
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stationSummary.handoverNotesCount}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorHandover" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorHandover)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: eMAR Administration Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Medication Administration Overview
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Breakdown of eMAR prescriptions administered vs held/refused
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#7fc453]" />
              <span className="text-xs font-bold text-slate-600">Active eMAR</span>
            </div>
          </div>

          <div className="h-64 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={marChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                  {marChartData.map((entry, index) => (
                    <Cell key={`mar-cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 1 Col: Inpatient Risk Distribution Donut */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Ward Patient Status
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Distribution of risk flags & precautions
              </p>
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer" />
          </div>

          <div className="h-52 w-full relative my-3 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskDonutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {riskDonutData.map((entry, index) => (
                    <Cell key={`risk-${index}`} fill={entry.color} />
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
                {patients.length}
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Inpatients
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            {riskDonutData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-[11px] font-bold text-slate-600 truncate">{item.name}: {item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Tab Navigation Buttons (Overview Style) */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-2 flex flex-wrap gap-1.5">
        {[
          { id: 'station', label: 'Nursing Station', icon: HeartPulse },
          { id: 'mar', label: 'Medication Administration (MAR)', icon: Pill },
          { id: 'notes', label: 'Notes & Shift Handover', icon: FileText },
          { id: 'fluid', label: 'Fluid Intake / Output Chart', icon: Droplets },
          { id: 'dietetics', label: 'Dietetics & Nutrition', icon: Utensils },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-5 py-3 rounded-full font-extrabold text-xs transition-all ${
                isActive
                  ? 'bg-[#7fc453] text-white shadow-md shadow-[#7fc453]/25'
                  : 'text-slate-500 hover:text-[#0a1a30] hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: NURSING STATION & OVERSIGHT */}
      {activeTab === 'station' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Inpatient Ward Oversight & Patient Risk Flags
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Monitor ward beds, fall risk scores, isolation precautions, and fluid balance limits.
              </p>
            </div>
            <button
              onClick={() => setShowFluidModal(true)}
              className="px-5 py-2.5 bg-indigo-600 text-white rounded-full text-xs font-bold hover:bg-indigo-700 transition shadow-sm flex items-center gap-2"
            >
              <Droplets className="w-4 h-4" /> Log Fluid Balance
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 bg-slate-50/70 rounded-2xl border border-slate-200/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-xs text-[#0a1a30]">
                  Patient Risk Flags
                </span>
                <ShieldAlert className="w-4 h-4 text-rose-500" />
              </div>
              <p className="text-xs text-slate-500 font-medium">
                High fall risk scores, isolation precautions, and NPO status flags.
              </p>
            </div>

            <div className="p-5 bg-slate-50/70 rounded-2xl border border-slate-200/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-xs text-[#0a1a30]">
                  Fluid Intake & Output
                </span>
                <Droplets className="w-4 h-4 text-indigo-500" />
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Track IV fluids, oral intake, tube feeds, urine, and drain output.
              </p>
            </div>

            <div className="p-5 bg-slate-50/70 rounded-2xl border border-slate-200/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-xs text-[#0a1a30]">
                  Nursing Shift Tasks
                </span>
                <ClipboardCheck className="w-4 h-4 text-[#7fc453]" />
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Vital signs rounds, wound dressing changes, and IV line flushes.
              </p>
            </div>
          </div>

          {/* Patient Quick Selector & Search */}
          <div className="p-5 bg-slate-50/70 rounded-2xl border border-slate-200/60 space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <h3 className="text-xs font-black text-[#0a1a30] flex items-center gap-2">
                <Droplets className="w-4 h-4 text-indigo-600" /> Fluid Balance Chart Inspector
              </h3>
              <select
                value={selectedPatientId}
                onChange={(e) => {
                  setSelectedPatientId(e.target.value);
                  fetchFluidBalanceForPatient(e.target.value);
                }}
                className="px-4 py-2 text-xs font-bold border border-slate-200 rounded-full bg-white text-slate-700 outline-none shadow-sm"
              >
                <option value="">-- Select Inpatient to View Fluid Chart --</option>
                {patients.map((p: any) => (
                  <option key={p._id || p.id} value={p._id || p.id}>
                    {p.firstName} {p.lastName} ({p.mrn || 'No MRN'})
                  </option>
                ))}
              </select>
            </div>

            {fluidBalanceData ? (
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-4 bg-emerald-50 text-emerald-800 rounded-2xl border border-emerald-200/60 font-black text-xs">
                  Total Intake: {fluidBalanceData.totalIntakeMl || 0} mL
                </div>
                <div className="p-4 bg-rose-50 text-rose-800 rounded-2xl border border-rose-200/60 font-black text-xs">
                  Total Output: {fluidBalanceData.totalOutputMl || 0} mL
                </div>
                <div className="p-4 bg-indigo-50 text-indigo-800 rounded-2xl border border-indigo-200/60 font-black text-xs">
                  Net Balance: {fluidBalanceData.netBalanceMl || 0} mL
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 font-medium text-center py-2">
                Select an inpatient above to inspect shift fluid intake & output totals.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: MAR (MEDICATION ADMINISTRATION RECORD) */}
      {activeTab === 'mar' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Electronic Medication Administration Record (eMAR)
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Scheduled inpatient medication doses and nurse administration sign-off
              </p>
            </div>
            <button
              onClick={() => setShowMarModal(true)}
              className="px-6 py-3 text-white text-xs font-black rounded-full shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
              style={{ backgroundColor: MAIN_COLOR }}
            >
              <Plus className="w-4 h-4" /> Add eMAR Prescription
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-4 px-6">Scheduled Time</th>
                  <th className="py-4 px-6">Patient Name</th>
                  <th className="py-4 px-6">Medication & Dosage</th>
                  <th className="py-4 px-6">Route</th>
                  <th className="py-4 px-6">Administered By</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {marLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      No eMAR entries scheduled for today.
                    </td>
                  </tr>
                ) : (
                  marLogs.map((m: any) => (
                    <tr key={m._id} className="hover:bg-slate-50/60 transition">
                      <td className="py-4 px-6 font-bold text-[#0a1a30]">
                        {new Date(m.scheduledTime).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-4 px-6 font-bold text-slate-800">
                        {m.patientId?.firstName
                          ? `${m.patientId.firstName} ${m.patientId.lastName}`
                          : 'Inpatient'}
                      </td>
                      <td className="py-4 px-6 font-black text-[#7fc453]">
                        {m.medicationName} ({m.dosage})
                      </td>
                      <td className="py-4 px-6 text-slate-600 font-bold">
                        {m.route || 'Oral'}
                      </td>
                      <td className="py-4 px-6 text-slate-600">
                        {m.administeredBy?.firstName
                          ? `Nurse ${m.administeredBy.firstName}`
                          : 'Pending'}
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-3 py-1 rounded-full font-extrabold text-[10px] uppercase border ${
                            m.status === 'GIVEN'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : m.status === 'HELD'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : m.status === 'REFUSED'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {m.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right space-x-2">
                        {m.status === 'SCHEDULED' && (
                          <>
                            <button
                              onClick={() => handleUpdateMar(m._id, 'GIVEN')}
                              className="px-3 py-1.5 bg-emerald-600 text-white rounded-full font-extrabold text-[11px] hover:bg-emerald-700 transition"
                            >
                              Sign Given
                            </button>
                            <button
                              onClick={() =>
                                handleUpdateMar(m._id, 'HELD', 'Patient NPO')
                              }
                              className="px-3 py-1.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-full font-extrabold text-[11px] hover:bg-amber-100 transition"
                            >
                              Hold
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: NOTES & SBAR SHIFT HANDOVER */}
      {activeTab === 'notes' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                SBAR Shift Handover & Nursing Progress Notes
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Structured Situation-Background-Assessment-Recommendation shift transitions
              </p>
            </div>
            <button
              onClick={() => setShowNoteModal(true)}
              className="px-6 py-3 bg-[#7fc453] text-white rounded-full text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> New SBAR Handover
            </button>
          </div>

          <div className="space-y-4">
            {notes.length === 0 ? (
              <div className="p-12 text-center text-slate-400 border-2 border-dashed border-slate-200 rounded-[24px]">
                No shift handover notes logged today.
              </div>
            ) : (
              notes.map((n: any) => (
                <div
                  key={n._id}
                  className="p-5 bg-slate-50/70 rounded-[24px] border border-slate-200/60 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
                    <div className="flex items-center gap-3">
                      <span className="font-black text-sm text-[#0a1a30]">
                        {n.patientId?.firstName
                          ? `${n.patientId.firstName} ${n.patientId.lastName}`
                          : 'Inpatient'}
                      </span>
                      <span className="px-3 py-1 bg-emerald-50 text-[#7fc453] border border-emerald-100 rounded-full font-extrabold text-[10px] uppercase">
                        {n.shiftType || 'MORNING'} SHIFT HANDOVER
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {new Date(n.createdAt).toLocaleString()}
                    </span>
                  </div>

                  {n.sbar ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 text-xs pt-1">
                      <div className="p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
                        <span className="font-extrabold text-[#0a1a30] block mb-1">
                          S - Situation:
                        </span>
                        <p className="text-slate-600 font-medium">
                          {n.sbar.situation}
                        </p>
                      </div>
                      <div className="p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
                        <span className="font-extrabold text-[#0a1a30] block mb-1">
                          B - Background:
                        </span>
                        <p className="text-slate-600 font-medium">
                          {n.sbar.background}
                        </p>
                      </div>
                      <div className="p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
                        <span className="font-extrabold text-[#0a1a30] block mb-1">
                          A - Assessment:
                        </span>
                        <p className="text-slate-600 font-medium">
                          {n.sbar.assessment}
                        </p>
                      </div>
                      <div className="p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
                        <span className="font-extrabold text-[#0a1a30] block mb-1">
                          R - Recommendation:
                        </span>
                        <p className="text-slate-600 font-medium">
                          {n.sbar.recommendation}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-600 font-medium">{n.content}</p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: FLUID INTAKE / OUTPUT CHART */}
      {activeTab === 'fluid' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Inpatient Fluid Balance Charting
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Record shift oral intake, IV infusions, tube feeds, urine, and drain output
              </p>
            </div>
            <button
              onClick={() => setShowFluidModal(true)}
              className="px-6 py-3 bg-indigo-600 text-white rounded-full text-xs font-black shadow-lg shadow-indigo-600/30 transition active:scale-95 flex items-center gap-2"
            >
              <Droplets className="w-4 h-4" /> Log Fluid Balance
            </button>
          </div>

          <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-[24px] bg-slate-50/50 space-y-3">
            <Droplets className="w-10 h-10 text-indigo-500 mx-auto" />
            <h3 className="text-sm font-black text-[#0a1a30]">
              Inpatient Shift Fluid Balance Tracker
            </h3>
            <p className="text-xs text-slate-400 font-medium max-w-md mx-auto">
              Maintain fluid management compliance for post-op, ICU, and renal ward patients.
            </p>
          </div>
        </div>
      )}

      {/* TAB 5: DIETETICS & NUTRITION */}
      {activeTab === 'dietetics' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Dietetics, Clinical Nutrition & Meal Orders
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Specialized dietary prescriptions (Diabetic, Renal, Low Sodium, NPO) and meal delivery logs
              </p>
            </div>
          </div>

          <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-[24px] bg-slate-50/50 space-y-3">
            <Utensils className="w-10 h-10 text-[#7fc453] mx-auto" />
            <h3 className="text-sm font-black text-[#0a1a30]">
              Patient Dietary Prescription Manager
            </h3>
            <p className="text-xs text-slate-400 font-medium max-w-md mx-auto">
              Prescribe therapeutic inpatient diets, manage food allergy alerts, and track kitchen meal prep & bed delivery status.
            </p>
          </div>
        </div>
      )}

      {/* MODAL: MAR LOG SCHEDULE */}
      {showMarModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-black text-[#0a1a30] text-sm flex items-center gap-2">
                <Pill className="w-4 h-4 text-[#7fc453]" /> Schedule eMAR Prescription
              </h3>
              <button
                onClick={() => setShowMarModal(false)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateMar} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                  Select Patient
                </label>
                <select
                  required
                  value={marForm.patientId}
                  onChange={(e) =>
                    setMarForm({ ...marForm, patientId: e.target.value })
                  }
                  className={modalInputClass}
                >
                  <option value="">-- Choose Patient --</option>
                  {patients.map((p: any) => (
                    <option key={p._id || p.id} value={p._id || p.id}>
                      {p.firstName} {p.lastName} ({p.mrn || 'No MRN'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                  Medication Name
                </label>
                <input
                  type="text"
                  required
                  value={marForm.medicationName}
                  onChange={(e) =>
                    setMarForm({ ...marForm, medicationName: e.target.value })
                  }
                  placeholder="e.g. Paracetamol 500mg"
                  className={modalInputClass}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                    Dosage
                  </label>
                  <input
                    type="text"
                    required
                    value={marForm.dosage}
                    onChange={(e) =>
                      setMarForm({ ...marForm, dosage: e.target.value })
                    }
                    className={modalInputClass}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                    Route
                  </label>
                  <input
                    type="text"
                    required
                    value={marForm.route}
                    onChange={(e) =>
                      setMarForm({ ...marForm, route: e.target.value })
                    }
                    className={modalInputClass}
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowMarModal(false)}
                  className="px-5 py-2.5 rounded-full border border-slate-200 text-slate-600 font-bold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-6 py-2.5 text-white text-xs font-black rounded-full shadow-lg shadow-[#7fc453]/35"
                  style={{ backgroundColor: MAIN_COLOR }}
                >
                  {actionLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'Schedule Medication'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: SBAR NOTE */}
      {showNoteModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] max-w-lg w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-black text-[#0a1a30] text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#7fc453]" /> Record SBAR Shift Handover Note
              </h3>
              <button
                onClick={() => setShowNoteModal(false)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateNote} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                  Select Patient
                </label>
                <select
                  required
                  value={noteForm.patientId}
                  onChange={(e) =>
                    setNoteForm({ ...noteForm, patientId: e.target.value })
                  }
                  className={modalInputClass}
                >
                  <option value="">-- Choose Patient --</option>
                  {patients.map((p: any) => (
                    <option key={p._id || p.id} value={p._id || p.id}>
                      {p.firstName} {p.lastName} ({p.mrn || 'No MRN'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                  Shift Type
                </label>
                <select
                  value={noteForm.shiftType}
                  onChange={(e) =>
                    setNoteForm({
                      ...noteForm,
                      shiftType: e.target.value as any,
                    })
                  }
                  className={modalInputClass}
                >
                  <option value="MORNING">Morning Shift</option>
                  <option value="AFTERNOON">Afternoon Shift</option>
                  <option value="NIGHT">Night Shift</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                  S - Situation
                </label>
                <input
                  type="text"
                  required
                  value={noteForm.situation}
                  onChange={(e) =>
                    setNoteForm({ ...noteForm, situation: e.target.value })
                  }
                  placeholder="Current patient condition, chief issue..."
                  className={modalInputClass}
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                  B - Background
                </label>
                <input
                  type="text"
                  required
                  value={noteForm.background}
                  onChange={(e) =>
                    setNoteForm({ ...noteForm, background: e.target.value })
                  }
                  placeholder="Clinical history, admission reason, allergies..."
                  className={modalInputClass}
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                  A - Assessment
                </label>
                <input
                  type="text"
                  required
                  value={noteForm.assessment}
                  onChange={(e) =>
                    setNoteForm({ ...noteForm, assessment: e.target.value })
                  }
                  placeholder="Current vitals, pain level, mental status..."
                  className={modalInputClass}
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                  R - Recommendation
                </label>
                <input
                  type="text"
                  required
                  value={noteForm.recommendation}
                  onChange={(e) =>
                    setNoteForm({ ...noteForm, recommendation: e.target.value })
                  }
                  placeholder="Action items for incoming shift nurse..."
                  className={modalInputClass}
                />
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowNoteModal(false)}
                  className="px-5 py-2.5 rounded-full border border-slate-200 text-slate-600 font-bold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-6 py-2.5 text-white text-xs font-black rounded-full shadow-lg shadow-[#7fc453]/35"
                  style={{ backgroundColor: MAIN_COLOR }}
                >
                  {actionLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'Save Handover Note'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: FLUID BALANCE */}
      {showFluidModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-black text-[#0a1a30] text-sm flex items-center gap-2">
                <Droplets className="w-4 h-4 text-indigo-600" /> Log Fluid Balance
              </h3>
              <button
                onClick={() => setShowFluidModal(false)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateFluid} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                  Select Patient
                </label>
                <select
                  required
                  value={fluidForm.patientId}
                  onChange={(e) =>
                    setFluidForm({ ...fluidForm, patientId: e.target.value })
                  }
                  className={modalInputClass}
                >
                  <option value="">-- Choose Patient --</option>
                  {patients.map((p: any) => (
                    <option key={p._id || p.id} value={p._id || p.id}>
                      {p.firstName} {p.lastName} ({p.mrn || 'No MRN'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                    Oral Intake (mL)
                  </label>
                  <input
                    type="number"
                    value={fluidForm.oralIntakeMl}
                    onChange={(e) =>
                      setFluidForm({
                        ...fluidForm,
                        oralIntakeMl: parseInt(e.target.value) || 0,
                      })
                    }
                    className={modalInputClass}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                    IV Intake (mL)
                  </label>
                  <input
                    type="number"
                    value={fluidForm.ivIntakeMl}
                    onChange={(e) =>
                      setFluidForm({
                        ...fluidForm,
                        ivIntakeMl: parseInt(e.target.value) || 0,
                      })
                    }
                    className={modalInputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                    Urine Output (mL)
                  </label>
                  <input
                    type="number"
                    value={fluidForm.urineOutputMl}
                    onChange={(e) =>
                      setFluidForm({
                        ...fluidForm,
                        urineOutputMl: parseInt(e.target.value) || 0,
                      })
                    }
                    className={modalInputClass}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                    Drain Output (mL)
                  </label>
                  <input
                    type="number"
                    value={fluidForm.drainOutputMl}
                    onChange={(e) =>
                      setFluidForm({
                        ...fluidForm,
                        drainOutputMl: parseInt(e.target.value) || 0,
                      })
                    }
                    className={modalInputClass}
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowFluidModal(false)}
                  className="px-5 py-2.5 rounded-full border border-slate-200 text-slate-600 font-bold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-6 py-2.5 bg-indigo-600 text-white rounded-full font-black shadow-lg shadow-indigo-600/30"
                >
                  {actionLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'Record Fluid Chart'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const modalInputClass =
  'w-full px-4 py-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all';
