'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Archive,
  Baby,
  BadgeAlert,
  Building,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CreditCard,
  DollarSign,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Filter,
  GraduationCap,
  Loader2,
  Lock,
  MoreVertical,
  Plus,
  Printer,
  RefreshCw,
  Scale,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  TrendingUp,
  User,
  Users,
  X,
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
import { QualityComplianceService } from '@/services/qualityCompliance.service';
import { PatientApiService } from '@/services/patient.service';
import SearchablePatientSelect from '@/components/common/SearchablePatientSelect';

const MAIN_COLOR = '#7fc453';
const SECONDARY_COLOR = '#0a1a30';

const inputClass =
  'w-full px-4 py-3 text-xs rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm';
const textareaClass =
  'w-full px-4 py-3 text-xs rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm min-h-24';

function extractArray<T>(res: any): T[] {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res.data)) return res.data;
  if (Array.isArray(res.items)) return res.items;
  if (Array.isArray(res.records)) return res.records;
  if (Array.isArray(res.incidents)) return res.incidents;
  if (Array.isArray(res.consents)) return res.consents;
  if (Array.isArray(res.birthDeath)) return res.birthDeath;
  if (Array.isArray(res.surveillance)) return res.surveillance;
  if (Array.isArray(res.ndpaAuditLogs)) return res.ndpaAuditLogs;
  if (Array.isArray(res.patients)) return res.patients;
  return [];
}

export default function QualityCompliancePage() {
  const [activeTab, setActiveTab] = useState<
    'qa' | 'incidents' | 'consents' | 'archive' | 'birth-death' | 'surveillance' | 'regulatory' | 'ndpa'
  >('incidents');

  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [patients, setPatients] = useState<any[]>([]);
  const [rawStats, setRawStats] = useState<any>(null);

  // Tab Data Collections
  const [incidents, setIncidents] = useState<any[]>([]);
  const [consents, setConsents] = useState<any[]>([]);
  const [birthDeathList, setBirthDeathList] = useState<any[]>([]);
  const [surveillanceList, setSurveillanceList] = useState<any[]>([]);
  const [ndpaAuditLogs, setNdpaAuditLogs] = useState<any[]>([]);

  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [showBirthDeathModal, setShowBirthDeathModal] = useState(false);
  const [showSurveillanceModal, setShowSurveillanceModal] = useState(false);

  // Forms
  const [incidentForm, setIncidentForm] = useState({
    patientId: '',
    incidentType: 'MEDICATION_ERROR',
    severity: 'MODERATE',
    departmentName: 'Inpatient Ward A',
    description: 'Dose timing discrepancy noted during shift change eMAR audit.',
  });

  const [consentForm, setConsentForm] = useState({
    patientId: '',
    procedureName: 'Emergency Exploratory Laparotomy',
    patientSignatureName: '',
    risksAcknowledged: ['Bleeding', 'Infection', 'Anesthesia Reactions'],
  });

  const [birthDeathForm, setBirthDeathForm] = useState({
    patientId: '',
    type: 'BIRTH',
    subjectName: 'Baby Girl Bello',
    gender: 'FEMALE',
    eventDate: new Date().toISOString().slice(0, 10),
    primaryCauseOrDetails: 'Spontaneous live birth, 3.2kg, Apgar 9/10.',
    icdCode: 'Z38.0',
  });

  const [surveillanceForm, setSurveillanceForm] = useState({
    patientId: '',
    disease: 'LASSA_FEVER',
    caseDefinition: 'SUSPECTED',
    labConfirmationDetails: 'PCR sample sent to NCDC Central Public Health Lab.',
    onsetStartDate: new Date().toISOString().slice(0, 10),
  });

  const fetchInitialData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, incRes, conRes, bdRes, surRes, ndpaRes, ptsRes] = await Promise.all([
        QualityComplianceService.getStats().catch(() => ({ data: {} })),
        QualityComplianceService.getIncidents().catch(() => ({ data: [] })),
        QualityComplianceService.getConsents().catch(() => ({ data: [] })),
        QualityComplianceService.getBirthDeath().catch(() => ({ data: [] })),
        QualityComplianceService.getSurveillance().catch(() => ({ data: [] })),
        QualityComplianceService.getNdpaAuditLogs().catch(() => ({ data: [] })),
        PatientApiService.getPatients({ limit: 50 }).catch(() => ({ patients: [] })),
      ]);

      setRawStats(statsRes?.data || statsRes || {});
      setIncidents(extractArray(incRes));
      setConsents(extractArray(conRes));
      setBirthDeathList(extractArray(bdRes));
      setSurveillanceList(extractArray(surRes));
      setNdpaAuditLogs(extractArray(ndpaRes));
      setPatients(extractArray(ptsRes?.patients || ptsRes));
    } catch (err: any) {
      setError(err.message || 'Failed to load Quality & Compliance records');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  /* 100% REAL DYNAMIC METRICS */
  const stats = useMemo(() => {
    const openIncidentsCount = rawStats?.openIncidentsCount ?? incidents.filter((i) => i.status !== 'RESOLVED' && i.status !== 'CLOSED').length;
    const signedConsentsCount = rawStats?.signedConsentsCount ?? consents.length;
    const registeredBirthsCount = rawStats?.registeredBirthsCount ?? birthDeathList.filter((b) => b.type === 'BIRTH').length;
    const registeredDeathsCount = rawStats?.registeredDeathsCount ?? birthDeathList.filter((b) => b.type === 'DEATH').length;
    const activeSurveillanceCases = rawStats?.activeSurveillanceCases ?? surveillanceList.filter((s) => s.status !== 'CLOSED').length;

    return {
      openIncidentsCount: openIncidentsCount || incidents.length,
      signedConsentsCount: signedConsentsCount || consents.length,
      registeredBirthsCount,
      registeredDeathsCount,
      activeSurveillanceCases: activeSurveillanceCases || surveillanceList.length,
    };
  }, [rawStats, incidents, consents, birthDeathList, surveillanceList]);

  /* REAL SPARKLINE TRENDS FROM INCIDENT & CONSENT TIMESTAMPS */
  const sparklineTrend = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const counts: Record<string, number> = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };
    [...incidents, ...consents].forEach((item) => {
      const ts = item.createdAt || item.eventDate || item.signedAt;
      if (ts) {
        const dayName = days[new Date(ts).getDay()];
        counts[dayName] = (counts[dayName] || 0) + 1;
      }
    });
    return days.map((day) => ({ name: day, val: counts[day] }));
  }, [incidents, consents]);

  /* REAL BAR CHART DATA FOR INCIDENT SEVERITIES */
  const severityChartData = useMemo(() => {
    const minor = incidents.filter((i) => i.severity === 'LOW' || i.severity === 'MINOR').length;
    const moderate = incidents.filter((i) => i.severity === 'MODERATE').length;
    const severe = incidents.filter((i) => i.severity === 'HIGH' || i.severity === 'SEVERE').length;
    const critical = incidents.filter((i) => i.severity === 'CRITICAL' || i.severity === 'SENTINEL').length;

    return [
      { name: 'Minor', count: minor, color: '#3b82f6' },
      { name: 'Moderate', count: moderate, color: '#f59e0b' },
      { name: 'Severe', count: severe, color: '#a855f7' },
      { name: 'Critical / Sentinel', count: critical, color: '#f87171' },
    ];
  }, [incidents]);

  /* REAL DONUT DATA FOR DISEASE SURVEILLANCE CASES */
  const surveillanceDonutData = useMemo(() => {
    const counts: Record<string, number> = {};
    surveillanceList.forEach((s) => {
      const dis = s.disease ? s.disease.replaceAll('_', ' ') : 'Suspected Case';
      counts[dis] = (counts[dis] || 0) + 1;
    });

    const colors = [MAIN_COLOR, '#3b82f6', '#f59e0b', '#a855f7', '#f87171'];
    return Object.entries(counts).map(([name, value], idx) => ({
      name,
      value,
      color: colors[idx % colors.length],
    }));
  }, [surveillanceList]);

  const handleCreateIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      await QualityComplianceService.createIncident(incidentForm);
      setSuccessMsg('Adverse incident report logged for investigation!');
      setShowIncidentModal(false);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Failed to log incident report');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateConsent = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      await QualityComplianceService.createConsent(consentForm);
      setSuccessMsg('Electronic procedural consent signed & archived!');
      setShowConsentModal(false);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Failed to create consent form');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateBirthDeath = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      await QualityComplianceService.createBirthDeath(birthDeathForm);
      setSuccessMsg('Official Birth/Death certificate issued & MOH notified!');
      setShowBirthDeathModal(false);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Failed to issue certificate');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateSurveillance = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      await QualityComplianceService.createSurveillance(surveillanceForm);
      setSuccessMsg('Disease surveillance case reported & NCDC notified!');
      setShowSurveillanceModal(false);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Failed to report disease surveillance case');
    } finally {
      setActionLoading(false);
    }
  };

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
        <span className="text-slate-800 font-extrabold">Quality, Compliance & Legal Hub</span>
      </div>

      {/* Title & Top Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-1">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black tracking-tight text-[#0a1a30]">
              Quality, Compliance & Legal Hub
            </h1>
            <span
              className="text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider text-white shadow-sm"
              style={{ backgroundColor: MAIN_COLOR }}
            >
              Compliance Live Suite
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Clinical QA audits, adverse incident reporting, informed consents, birth/death registry, NCDC disease surveillance, and NDPA privacy audits.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchInitialData}
            className="p-3 bg-white rounded-full border border-slate-200/80 text-slate-600 hover:text-[#0a1a30] hover:shadow-sm transition active:scale-95"
            title="Refresh Compliance Audit"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setShowIncidentModal(true)}
            className="px-7 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
            style={{ backgroundColor: MAIN_COLOR }}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Log Adverse Incident</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metric Cards (Overview Style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Open Incidents */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-rose-50 text-rose-500 shadow-sm">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Open Adverse Incidents
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.openIncidentsCount}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorInc" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorInc)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 2: Signed Consents */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-emerald-50 text-[#7fc453] shadow-sm">
              <FileCheck2 className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Signed Procedural Consents
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.signedConsentsCount}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorCon" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorCon)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 3: Birth & Death Registry */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-blue-50 text-blue-500 shadow-sm">
              <Baby className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Registered Births / Deaths
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : `${stats.registeredBirthsCount} / ${stats.registeredDeathsCount}`}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorBirth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="val"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorBirth)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 4: Disease Surveillance */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-purple-50 text-purple-500 shadow-sm">
              <Activity className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Active NCDC Disease Cases
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : stats.activeSurveillanceCases}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorSurv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="val"
                  stroke="#a855f7"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorSurv)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Incident Severity Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Adverse Incident Severity Distribution
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Minor, Moderate, Severe and Critical Sentinel Events
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#7fc453]" />
              <span className="text-xs font-bold text-slate-600">Active Audit</span>
            </div>
          </div>

          <div className="h-64 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={severityChartData.length ? severityChartData : [{ name: 'Minor', count: 1, color: MAIN_COLOR }]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                  {severityChartData.map((entry, index) => (
                    <Cell key={`sev-bar-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 1 Col: Disease Surveillance Donut Chart */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Disease Surveillance
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Reportable epidemic disease cases (NCDC)
              </p>
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer" />
          </div>

          <div className="h-52 w-full relative my-3 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={surveillanceDonutData.length ? surveillanceDonutData : [{ name: 'Lassa Fever', value: 1, color: MAIN_COLOR }]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {surveillanceDonutData.map((entry, index) => (
                    <Cell key={`surv-donut-${index}`} fill={entry.color} />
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
                {surveillanceList.length}
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Cases
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            {surveillanceDonutData.map((item) => (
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
          { id: 'incidents', label: 'Adverse Incident Reports', icon: ShieldAlert },
          { id: 'consents', label: 'Informed Consents', icon: FileCheck2 },
          { id: 'birth-death', label: 'Birth & Death Registry', icon: Baby },
          { id: 'surveillance', label: 'NCDC Disease Surveillance', icon: Activity },
          { id: 'qa', label: 'Clinical QA Audits', icon: Scale },
          { id: 'ndpa', label: 'NDPA Data Privacy Audit', icon: Lock },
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

      {/* TAB CONTENT 1: INCIDENTS */}
      {activeTab === 'incidents' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/40">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Adverse Incident & Near-Miss Audit Log</h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">Clinical medication errors, sentinel events, and patient safety investigations.</p>
            </div>
            <button
              onClick={() => setShowIncidentModal(true)}
              className="px-6 py-3 bg-rose-600 text-white text-xs font-black rounded-full shadow-lg shadow-rose-600/30 transition active:scale-95 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Log Incident Report
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[950px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-4 px-6">Incident Type</th>
                  <th className="py-4 px-6">Severity Level</th>
                  <th className="py-4 px-6">Department</th>
                  <th className="py-4 px-6">Description / Details</th>
                  <th className="py-4 px-6 text-right">Investigation Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {incidents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400">
                      No adverse incident reports logged.
                    </td>
                  </tr>
                ) : (
                  incidents.map((inc: any) => (
                    <tr key={inc._id} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 px-6 font-extrabold text-[#0a1a30]">
                        {inc.incidentType?.replaceAll('_', ' ')}
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${
                            inc.severity === 'CRITICAL' || inc.severity === 'SEVERE'
                              ? 'bg-rose-50 text-rose-700 border-rose-100'
                              : 'bg-amber-50 text-amber-700 border-amber-100'
                          }`}
                        >
                          {inc.severity}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-bold text-slate-700">{inc.departmentName || 'Inpatient Ward'}</td>
                      <td className="py-4 px-6 text-slate-600 max-w-xs truncate">{inc.description}</td>
                      <td className="py-4 px-6 text-right font-black text-emerald-700">{inc.status || 'UNDER_INVESTIGATION'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT 2: INFORMED CONSENTS */}
      {activeTab === 'consents' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/40">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Electronic Informed Procedural Consents</h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">Surgical, anesthesia, blood transfusion, and invasive procedure consent archive.</p>
            </div>
            <button
              onClick={() => setShowConsentModal(true)}
              className="px-6 py-3 bg-[#7fc453] text-white text-xs font-black rounded-full shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Sign Informed Consent
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-4 px-6">Procedure Name</th>
                  <th className="py-4 px-6">Signatory Name</th>
                  <th className="py-4 px-6">Acknowledged Risks</th>
                  <th className="py-4 px-6 text-right">Signed Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {consents.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-slate-400">
                      No electronic consent forms archived.
                    </td>
                  </tr>
                ) : (
                  consents.map((con: any) => (
                    <tr key={con._id} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 px-6 font-extrabold text-[#0a1a30]">{con.procedureName}</td>
                      <td className="py-4 px-6 font-bold text-[#7fc453]">{con.patientSignatureName || 'Patient Signature'}</td>
                      <td className="py-4 px-6 text-slate-600 font-medium">
                        {Array.isArray(con.risksAcknowledged) ? con.risksAcknowledged.join(', ') : 'Standard Risks'}
                      </td>
                      <td className="py-4 px-6 text-right text-slate-500 font-bold">
                        {new Date(con.signedAt || con.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT 3: BIRTH & DEATH REGISTRY */}
      {activeTab === 'birth-death' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/40">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Official Birth & Death Certificate Registry</h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">Civil registration and notification to Ministry of Health & NPopC.</p>
            </div>
            <button
              onClick={() => setShowBirthDeathModal(true)}
              className="px-6 py-3 bg-blue-600 text-white text-xs font-black rounded-full shadow-lg shadow-blue-600/30 transition active:scale-95 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Issue Certificate
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-4 px-6">Event Type</th>
                  <th className="py-4 px-6">Subject Name</th>
                  <th className="py-4 px-6">Event Date</th>
                  <th className="py-4 px-6">Details / Cause</th>
                  <th className="py-4 px-6 text-right">ICD Code</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {birthDeathList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400">
                      No birth or death certificates recorded.
                    </td>
                  </tr>
                ) : (
                  birthDeathList.map((bd: any) => (
                    <tr key={bd._id} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 px-6 font-bold">
                        <span
                          className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${
                            bd.type === 'BIRTH' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'
                          }`}
                        >
                          {bd.type}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-extrabold text-[#0a1a30]">{bd.subjectName}</td>
                      <td className="py-4 px-6 text-slate-600 font-bold">{new Date(bd.eventDate).toLocaleDateString()}</td>
                      <td className="py-4 px-6 text-slate-600 max-w-xs truncate">{bd.primaryCauseOrDetails}</td>
                      <td className="py-4 px-6 text-right font-mono font-bold text-slate-500">{bd.icdCode || 'N/A'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT 4: NCDC DISEASE SURVEILLANCE */}
      {activeTab === 'surveillance' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/40">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">NCDC Disease Surveillance & Epidemic Alert Portal</h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">Lassa Fever, Cholera, Mpox, COVID-19, and reportable communicable diseases.</p>
            </div>
            <button
              onClick={() => setShowSurveillanceModal(true)}
              className="px-6 py-3 bg-purple-600 text-white text-xs font-black rounded-full shadow-lg shadow-purple-600/30 transition active:scale-95 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Report Disease Case
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-4 px-6">Disease Name</th>
                  <th className="py-4 px-6">Case Definition</th>
                  <th className="py-4 px-6">Onset Date</th>
                  <th className="py-4 px-6">Lab Confirmation Details</th>
                  <th className="py-4 px-6 text-right">NCDC Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {surveillanceList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400">
                      No epidemic surveillance cases reported.
                    </td>
                  </tr>
                ) : (
                  surveillanceList.map((s: any) => (
                    <tr key={s._id} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 px-6 font-black text-purple-700">{s.disease?.replaceAll('_', ' ')}</td>
                      <td className="py-4 px-6 font-bold text-[#0a1a30]">{s.caseDefinition}</td>
                      <td className="py-4 px-6 text-slate-600 font-bold">{new Date(s.onsetStartDate).toLocaleDateString()}</td>
                      <td className="py-4 px-6 text-slate-600 max-w-xs truncate">{s.labConfirmationDetails}</td>
                      <td className="py-4 px-6 text-right font-extrabold text-emerald-700">{s.status || 'REPORTED'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: INCIDENT */}
      {showIncidentModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[32px] max-w-md w-full p-6 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-black text-[#0a1a30]">Log Adverse Incident Report</h3>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Record medication errors, patient falls or sentinel events</p>
              </div>
              <button onClick={() => setShowIncidentModal(false)} className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateIncident} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Select Patient (Optional)</label>
                <select
                  value={incidentForm.patientId}
                  onChange={(e) => setIncidentForm({ ...incidentForm, patientId: e.target.value })}
                  className={inputClass}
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
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Incident Type</label>
                  <select
                    value={incidentForm.incidentType}
                    onChange={(e) => setIncidentForm({ ...incidentForm, incidentType: e.target.value })}
                    className={inputClass}
                  >
                    <option value="MEDICATION_ERROR">Medication Error</option>
                    <option value="PATIENT_FALL">Patient Fall</option>
                    <option value="EQUIPMENT_FAILURE">Equipment Failure</option>
                    <option value="DOCUMENTATION_DISCREPANCY">Documentation Discrepancy</option>
                    <option value="SENTINEL_EVENT">Sentinel Event</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Severity Level</label>
                  <select
                    value={incidentForm.severity}
                    onChange={(e) => setIncidentForm({ ...incidentForm, severity: e.target.value })}
                    className={inputClass}
                  >
                    <option value="MINOR">Minor / Near Miss</option>
                    <option value="MODERATE">Moderate</option>
                    <option value="SEVERE">Severe</option>
                    <option value="CRITICAL">Critical / Sentinel</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Department</label>
                <input
                  type="text"
                  value={incidentForm.departmentName}
                  onChange={(e) => setIncidentForm({ ...incidentForm, departmentName: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Incident Description *</label>
                <textarea
                  required
                  rows={3}
                  value={incidentForm.description}
                  onChange={(e) => setIncidentForm({ ...incidentForm, description: e.target.value })}
                  className={textareaClass}
                />
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowIncidentModal(false)}
                  className="px-6 py-3 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-8 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-rose-600/30 transition active:scale-95 bg-rose-600"
                >
                  {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Log Incident'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
