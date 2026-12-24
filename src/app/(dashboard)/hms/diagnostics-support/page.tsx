'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Pill,
  Droplet,
  Microscope,
  HeartPulse,
  Flame,
  ShieldAlert,
  Building,
  Plus,
  Search,
  X,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Loader2,
  Clock,
  User,
  Activity,
  FileText,
  BadgeAlert,
  ChevronRight,
  Shield,
  Sparkles,
  Check,
  Upload,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Sliders,
  Grid,
  Image as ImageIcon,
  Trash2,
  Eye,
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
import { DiagnosticsSupportService } from '@/services/diagnosticsSupport.service';
import { PatientApiService } from '@/services/patient.service';
import SearchablePatientSelect from '@/components/common/SearchablePatientSelect';

const MAIN_COLOR = '#7fc453';
const SECONDARY_COLOR = '#0a1a30';

const inputClass =
  'w-full px-4 py-3 text-xs rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm';
const textareaClass =
  'w-full px-4 py-3 text-xs rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm min-h-24';

export default function DiagnosticsSupportPage() {
  const [activeTab, setActiveTab] = useState<
    'pharmacy' | 'blood' | 'pathology' | 'cardiac' | 'cssd' | 'ipc' | 'mortuary'
  >('cardiac');

  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [patients, setPatients] = useState<any[]>([]);
  const [stats, setStats] = useState({
    pathologyPendingCount: 0,
    cardiacReportsCount: 0,
    cssdActiveBatchesCount: 0,
    mortuaryOccupiedCount: 0,
  });

  // Tab Data Collections
  const [pathologyList, setPathologyList] = useState<any[]>([]);
  const [cardiacList, setCardiacList] = useState<any[]>([]);
  const [cssdList, setCssdList] = useState<any[]>([]);
  const [ipcList, setIpcList] = useState<any[]>([]);
  const [mortuaryList, setMortuaryList] = useState<any[]>([]);

  // Modals
  const [showPathologyModal, setShowPathologyModal] = useState(false);
  const [showCardiacModal, setShowCardiacModal] = useState(false);
  const [showCssdModal, setShowCssdModal] = useState(false);
  const [showIpcModal, setShowIpcModal] = useState(false);
  const [showMortuaryModal, setShowMortuaryModal] = useState(false);
  const [showReleaseModal, setShowReleaseModal] = useState(false);
  const [selectedMortuaryId, setSelectedMortuaryId] = useState<string>('');
  const [releasedToName, setReleasedToName] = useState('Next-of-Kin');

  // Interactive Lightbox Zoom Analyzer State
  const [lightboxImageUrl, setLightboxImageUrl] = useState<string | null>(null);
  const [lightboxTitle, setLightboxTitle] = useState<string>('Diagnostic Scan Inspection');
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [invertGrayscale, setInvertGrayscale] = useState<boolean>(false);
  const [showGridOverlay, setShowGridOverlay] = useState<boolean>(false);

  // Form states
  const [pathologyForm, setPathologyForm] = useState({
    patientId: '',
    specimenType: 'Tissue Biopsy',
    organOrSite: 'Liver Left Lobe',
    clinicalDiagnosis: 'Suspected hepatic lesion',
    grossDescription: 'Specimen in formalin weighing 12g',
    microscopicDescription: 'H&E stain shows well-differentiated hepatocytes',
    pathologistImpression: 'Benign liver tissue with mild fatty changes',
    histologySlideUrls: [] as string[],
  });

  const [cardiacForm, setCardiacForm] = useState({
    patientId: '',
    type: 'ECHOCARDIOGRAM',
    ejectionFractionPercent: 62,
    rhythm: 'Normal Sinus Rhythm',
    valvularStatus: 'Trace mitral regurgitation, no stenosis',
    wallMotionSummary: 'Normal LVK wall motion',
    impression: 'Preserved left ventricular systolic function (EF 62%).',
    resultImageUrls: [] as string[],
  });

  const [cssdForm, setCssdForm] = useState({
    batchCode: 'AUT-2025-084',
    autoclaveMachineId: 'Autoclave #2 (Steam Sterilizer)',
    trayDescription: 'Major Laparotomy Surgical Tray #4',
    cycleTemperatureCelsius: 134,
    cyclePressureBar: 2.1,
    validDays: 30,
  });

  const [ipcForm, setIpcForm] = useState({
    patientId: '',
    wardId: 'ICU Ward A',
    pathogenIsolated: 'Methicillin-Resistant Staphylococcus Aureus (MRSA)',
    infectionSite: 'Wound / Surgical Site',
    surveillanceType: 'NOSOCOMIAL',
    isolationPrecautionsRequired: true,
    notes: 'Contact isolation initiated. Dedicated nursing staff assigned.',
  });

  const [mortuaryForm, setMortuaryForm] = useState({
    deceasedName: '',
    gender: 'MALE',
    dateOfDeath: new Date().toISOString().slice(0, 10),
    causeOfDeath: 'Cardiorespiratory arrest secondary to severe sepsis',
    chamberBayNumber: 'Cold Bay #06',
    nextOfKinName: '',
    nextOfKinPhone: '',
  });

  useEffect(() => {
    fetchInitialData();
  }, [activeTab]);

  const fetchInitialData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, pathRes, cardRes, cssdRes, ipcRes, morRes, ptsRes] = await Promise.all([
        DiagnosticsSupportService.getStats().catch(() => ({ data: {} })),
        DiagnosticsSupportService.getPathology().catch(() => ({ data: [] })),
        DiagnosticsSupportService.getCardiac().catch(() => ({ data: [] })),
        DiagnosticsSupportService.getCssd().catch(() => ({ data: [] })),
        DiagnosticsSupportService.getIpc().catch(() => ({ data: [] })),
        DiagnosticsSupportService.getMortuary().catch(() => ({ data: [] })),
        PatientApiService.getPatients({ limit: 50 }).catch(() => ({ patients: [] })),
      ]);

      setStats({
        pathologyPendingCount: statsRes.data?.pathologyPendingCount || 0,
        cardiacReportsCount: statsRes.data?.cardiacReportsCount || 0,
        cssdActiveBatchesCount: statsRes.data?.cssdActiveBatchesCount || 0,
        mortuaryOccupiedCount: statsRes.data?.mortuaryOccupiedCount || 0,
      });

      setPathologyList(pathRes.data || []);
      setCardiacList(cardRes.data || []);
      setCssdList(cssdRes.data || []);
      setIpcList(ipcRes.data || []);
      setMortuaryList(morRes.data || []);
      setPatients(ptsRes.patients || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load diagnostics records');
    } finally {
      setLoading(false);
    }
  };

  // Real sparkline trends computed from actual timestamps of diagnostics records
  const sparklineTrend = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const counts: Record<string, number> = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };

    pathologyList.forEach((item) => {
      if (item.receivedAt || item.createdAt) {
        const dayName = days[new Date(item.receivedAt || item.createdAt).getDay()];
        counts[dayName] = (counts[dayName] || 0) + 1;
      }
    });

    cardiacList.forEach((item) => {
      if (item.createdAt) {
        const dayName = days[new Date(item.createdAt).getDay()];
        counts[dayName] = (counts[dayName] || 0) + 1;
      }
    });

    return days.map((day) => ({ name: day, val: counts[day] }));
  }, [pathologyList, cardiacList]);

  // Real Bar Chart data for Diagnostics Workload
  const unitWorkloadChartData = useMemo(() => {
    return [
      { name: 'Pathology', count: pathologyList.length, color: '#a855f7' },
      { name: 'Cardiac', count: cardiacList.length, color: MAIN_COLOR },
      { name: 'CSSD Sterile', count: cssdList.length, color: '#f59e0b' },
      { name: 'IPC Alerts', count: ipcList.length, color: '#f87171' },
      { name: 'Mortuary', count: mortuaryList.length, color: '#0ea5e9' },
    ];
  }, [pathologyList, cardiacList, cssdList, ipcList, mortuaryList]);

  // Real Donut data for Diagnostic Report Types
  const diagnosticDonutData = useMemo(() => {
    const echo = cardiacList.filter((c) => c.type === 'ECHOCARDIOGRAM').length;
    const ecg = cardiacList.filter((c) => c.type === 'ECG').length;
    const pathology = pathologyList.length;
    const ipc = ipcList.length;

    return [
      { name: 'Echo Scan', value: echo, color: MAIN_COLOR },
      { name: 'ECG Tracing', value: ecg, color: '#3b82f6' },
      { name: 'Biopsy Specimen', value: pathology, color: '#a855f7' },
      { name: 'IPC Alerts', value: ipc, color: '#f87171' },
    ];
  }, [cardiacList, pathologyList, ipcList]);

  // Image Upload Handlers via Cloudinary
  const handleUploadCardiacImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setError(null);
    try {
      const uploadRes = await DiagnosticsSupportService.uploadImage(file);
      const imageUrl = uploadRes.data.url;
      setCardiacForm((prev) => ({
        ...prev,
        resultImageUrls: [...prev.resultImageUrls, imageUrl],
      }));
      setSuccessMsg('Diagnostic scan uploaded to Cloudinary successfully!');
    } catch (err: any) {
      setError(err.message || 'Failed to upload diagnostic image');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleUploadPathologyImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setError(null);
    try {
      const uploadRes = await DiagnosticsSupportService.uploadImage(file);
      const imageUrl = uploadRes.data.url;
      setPathologyForm((prev) => ({
        ...prev,
        histologySlideUrls: [...prev.histologySlideUrls, imageUrl],
      }));
      setSuccessMsg('Histology slide uploaded to Cloudinary successfully!');
    } catch (err: any) {
      setError(err.message || 'Failed to upload histology slide');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCreatePathology = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      await DiagnosticsSupportService.createPathology(pathologyForm);
      setSuccessMsg('Pathology specimen report created!');
      setShowPathologyModal(false);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Failed to log pathology specimen');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateCardiac = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      await DiagnosticsSupportService.createCardiac(cardiacForm);
      setSuccessMsg('Cardiac diagnostic report saved!');
      setShowCardiacModal(false);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Failed to save cardiac report');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateCssd = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      await DiagnosticsSupportService.createCssd(cssdForm);
      setSuccessMsg('CSSD Autoclave batch logged & sterile cleared!');
      setShowCssdModal(false);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Failed to record CSSD batch');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateIpc = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      await DiagnosticsSupportService.createIpc(ipcForm);
      setSuccessMsg('IPC Surveillance log saved!');
      setShowIpcModal(false);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Failed to record IPC log');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateMortuary = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      await DiagnosticsSupportService.createMortuary(mortuaryForm);
      setSuccessMsg('Mortuary record created & Body Tag generated!');
      setShowMortuaryModal(false);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Failed to create mortuary record');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReleaseBody = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMortuaryId) return;
    setActionLoading(true);
    setError(null);
    try {
      await DiagnosticsSupportService.releaseMortuaryBody(selectedMortuaryId, releasedToName);
      setSuccessMsg('Mortuary body release cleared to Next-of-Kin!');
      setShowReleaseModal(false);
      setSelectedMortuaryId('');
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Failed to clear body release');
    } finally {
      setActionLoading(false);
    }
  };

  const openLightbox = (url: string, title: string) => {
    setLightboxImageUrl(url);
    setLightboxTitle(title);
    setZoomLevel(100);
    setInvertGrayscale(false);
    setShowGridOverlay(false);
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
        <span className="text-slate-800 font-extrabold">Diagnostics & Clinical Support Hub</span>
      </div>

      {/* Title & Top Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-1">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black tracking-tight text-[#0a1a30]">
              Diagnostics & Clinical Support Hub
            </h1>
            <span
              className="text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider text-white shadow-sm"
              style={{ backgroundColor: MAIN_COLOR }}
            >
              Diagnostic Suite
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Pathology biopsies, Cardiac Echo/ECG, CSSD Sterilization, Infection Control, and Mortuary management.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchInitialData}
            className="p-3 bg-white rounded-full border border-slate-200/80 text-slate-600 hover:text-[#0a1a30] hover:shadow-sm transition active:scale-95"
            title="Refresh Diagnostic Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => {
              if (activeTab === 'pathology') setShowPathologyModal(true);
              else if (activeTab === 'cardiac') setShowCardiacModal(true);
              else if (activeTab === 'cssd') setShowCssdModal(true);
              else if (activeTab === 'ipc') setShowIpcModal(true);
              else if (activeTab === 'mortuary') setShowMortuaryModal(true);
              else setShowCardiacModal(true);
            }}
            className="px-7 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
            style={{ backgroundColor: MAIN_COLOR }}
          >
            <Plus className="w-4 h-4" />
            <span>Log Diagnostic Record</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metric Cards (Overview Style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Pathology Biopsies */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-rose-50 text-rose-500 shadow-sm">
              <Microscope className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Pathology Biopsies
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : pathologyList.length}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorPathology" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorPathology)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 2: Cardiac Diagnostic Reports */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-emerald-50 text-[#7fc453] shadow-sm">
              <HeartPulse className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Cardiac Reports (ECG/Echo)
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : cardiacList.length || stats.cardiacReportsCount}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorCardiac" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorCardiac)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 3: CSSD Sterile Batches */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-amber-50 text-amber-500 shadow-sm">
              <Flame className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              CSSD Sterile Batches
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : cssdList.length || stats.cssdActiveBatchesCount}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorCssd" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorCssd)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 4: Mortuary Occupancy */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-cyan-50 text-cyan-500 shadow-sm">
              <Building className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Mortuary Occupancy
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : mortuaryList.length || stats.mortuaryOccupiedCount}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorMortuary" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorMortuary)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Unit Workload Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Diagnostic Unit Workload
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Total records across Pathology, Cardiac, CSSD, IPC & Mortuary
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#7fc453]" />
              <span className="text-xs font-bold text-slate-600">Active Records</span>
            </div>
          </div>

          <div className="h-64 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={unitWorkloadChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                  {unitWorkloadChartData.map((entry, index) => (
                    <Cell key={`workload-bar-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 1 Col: Report Type Breakdown Donut Chart */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Diagnostic Test Distribution
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Ratio of Cardiac Scans, Pathology & IPC Alerts
              </p>
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer" />
          </div>

          <div className="h-52 w-full relative my-3 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={diagnosticDonutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {diagnosticDonutData.map((entry, index) => (
                    <Cell key={`diag-donut-${index}`} fill={entry.color} />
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
                {cardiacList.length + pathologyList.length + ipcList.length}
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Reports
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            {diagnosticDonutData.map((item) => (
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
          { id: 'pharmacy', label: 'Pharmacy & Dispensary', icon: Pill },
          { id: 'blood', label: 'Blood Bank', icon: Droplet },
          { id: 'pathology', label: 'Pathology & Histology', icon: Microscope },
          { id: 'cardiac', label: 'Cardiac Diagnostics (ECG/Echo)', icon: HeartPulse },
          { id: 'cssd', label: 'CSSD Sterilization', icon: Flame },
          { id: 'ipc', label: 'Infection Control (IPC)', icon: ShieldAlert },
          { id: 'mortuary', label: 'Mortuary Management', icon: Building },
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

      {/* TAB CONTENT 1: PHARMACY & DISPENSARY */}
      {activeTab === 'pharmacy' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-8 text-center space-y-4">
          <Pill className="w-12 h-12 text-[#7fc453] mx-auto" />
          <h2 className="text-lg font-black text-[#0a1a30]">
            Hospital Pharmacy & Dispensary Integration
          </h2>
          <p className="text-xs text-slate-400 font-medium max-w-md mx-auto">
            Integrated with Pharmacy module (`/hms/pharmacy`) for e-prescribing queue, drug interaction checks, and stock dispensing.
          </p>
        </div>
      )}

      {/* TAB CONTENT 2: BLOOD BANK */}
      {activeTab === 'blood' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-8 text-center space-y-4">
          <Droplet className="w-12 h-12 text-rose-600 mx-auto" />
          <h2 className="text-lg font-black text-[#0a1a30]">
            Blood Bank & Transfusion Safety Hub
          </h2>
          <p className="text-xs text-slate-400 font-medium max-w-md mx-auto">
            Blood group unit inventory (A+, B+, O-, etc.), crossmatch verification, and transfusion safety release clearance.
          </p>
        </div>
      )}

      {/* TAB CONTENT 3: PATHOLOGY & HISTOLOGY */}
      {activeTab === 'pathology' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Pathology & Histology Specimen Registry
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Tissue biopsy processing (Grossing &rarr; Sectioning &rarr; Staining &rarr; Microscopy) with Cloudinary slide attachments
              </p>
            </div>
            <button
              onClick={() => setShowPathologyModal(true)}
              className="px-6 py-3 text-white text-xs font-black rounded-full shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
              style={{ backgroundColor: MAIN_COLOR }}
            >
              <Plus className="w-4 h-4" /> Log Biopsy Specimen
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-4 px-6">Patient</th>
                  <th className="py-4 px-6">Specimen & Site</th>
                  <th className="py-4 px-6">Clinical Diagnosis</th>
                  <th className="py-4 px-6">Histology Slides</th>
                  <th className="py-4 px-6">Received At</th>
                  <th className="py-4 px-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {pathologyList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      No pathology specimen records found.
                    </td>
                  </tr>
                ) : (
                  pathologyList.map((p: any) => (
                    <tr key={p._id} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 px-6 font-bold text-[#0a1a30]">
                        {p.patientId?.firstName ? `${p.patientId.firstName} ${p.patientId.lastName}` : 'Patient'}
                      </td>
                      <td className="py-4 px-6 font-black text-[#7fc453]">{p.specimenType} ({p.organOrSite})</td>
                      <td className="py-4 px-6 text-slate-600 font-bold">{p.clinicalDiagnosis || 'Under Evaluation'}</td>
                      <td className="py-4 px-6">
                        {p.histologySlideUrls && p.histologySlideUrls.length > 0 ? (
                          <div className="flex items-center gap-1.5">
                            {p.histologySlideUrls.map((url: string, idx: number) => (
                              <button
                                key={idx}
                                onClick={() => openLightbox(url, `Histology Slide #${idx + 1} - ${p.organOrSite}`)}
                                className="w-9 h-9 rounded-xl border border-purple-200 overflow-hidden relative group shrink-0 shadow-sm"
                                title="Click to open zoom analyzer"
                              >
                                <img src={url} alt="Slide" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                                <div className="absolute inset-0 bg-purple-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                  <ZoomIn className="w-3.5 h-3.5 text-white" />
                                </div>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">No image attached</span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-slate-500">{new Date(p.receivedAt).toLocaleDateString()}</td>
                      <td className="py-4 px-6 text-right">
                        <span className="px-3 py-1 bg-purple-50 text-purple-700 border border-purple-200/60 rounded-full font-extrabold text-[10px] uppercase">
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT 4: CARDIAC DIAGNOSTICS */}
      {activeTab === 'cardiac' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Cardiac Diagnostics (ECG, Echocardiogram, Holter)
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Echocardiogram Ejection Fraction %, Valvular status, and ECG wave tracing images with Interactive Lightbox Zoom Analyzer
              </p>
            </div>
            <button
              onClick={() => setShowCardiacModal(true)}
              className="px-6 py-3 text-white text-xs font-black rounded-full shadow-lg shadow-rose-500/30 bg-rose-600 hover:bg-rose-700 transition active:scale-95 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Save Cardiac Report
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[950px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-4 px-6">Patient</th>
                  <th className="py-4 px-6">Test Type</th>
                  <th className="py-4 px-6">Diagnostic Image / Scan</th>
                  <th className="py-4 px-6">Ejection Fraction (EF)</th>
                  <th className="py-4 px-6">Rhythm & Valves</th>
                  <th className="py-4 px-6 text-right">Cardiologist Impression</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {cardiacList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      No cardiac diagnostic reports found. Click "Save Cardiac Report" to upload scans.
                    </td>
                  </tr>
                ) : (
                  cardiacList.map((c: any) => (
                    <tr key={c._id} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 px-6 font-bold text-[#0a1a30]">
                        {c.patientId?.firstName ? `${c.patientId.firstName} ${c.patientId.lastName}` : 'Patient'}
                      </td>
                      <td className="py-4 px-6 font-black text-rose-600">{c.type}</td>
                      <td className="py-4 px-6">
                        {c.resultImageUrls && c.resultImageUrls.length > 0 ? (
                          <div className="flex items-center gap-2">
                            {c.resultImageUrls.map((url: string, idx: number) => (
                              <button
                                key={idx}
                                onClick={() => openLightbox(url, `Cardiac Diagnostic Scan #${idx + 1} (${c.type})`)}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 border border-rose-200/60 text-rose-700 rounded-full hover:bg-rose-100 transition text-[11px] font-bold shrink-0 shadow-sm"
                              >
                                <ImageIcon className="w-3.5 h-3.5" />
                                <span>Scan #{idx + 1}</span>
                                <Eye className="w-3 h-3 text-rose-500 ml-0.5" />
                              </button>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">No scan attached</span>
                        )}
                      </td>
                      <td className="py-4 px-6 font-black text-slate-800">
                        {c.ejectionFractionPercent ? `${c.ejectionFractionPercent}%` : 'N/A'}
                      </td>
                      <td className="py-4 px-6 text-slate-600 font-bold">{c.rhythm || c.valvularStatus || 'Normal'}</td>
                      <td className="py-4 px-6 text-right max-w-xs truncate font-medium text-slate-700">{c.impression}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT 5: CSSD STERILIZATION */}
      {activeTab === 'cssd' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Central Sterile Supply Department (CSSD)
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Autoclave sterilization batch logs, indicator tape verification, and sterile expiry dates
              </p>
            </div>
            <button
              onClick={() => setShowCssdModal(true)}
              className="px-6 py-3 text-white text-xs font-black rounded-full shadow-lg shadow-emerald-600/30 bg-emerald-600 hover:bg-emerald-700 transition active:scale-95 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Log Autoclave Batch
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-4 px-6">Batch Code</th>
                  <th className="py-4 px-6">Tray Description</th>
                  <th className="py-4 px-6">Sterilization Parameters</th>
                  <th className="py-4 px-6">Indicator Tape</th>
                  <th className="py-4 px-6">Expires At</th>
                  <th className="py-4 px-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {cssdList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      No CSSD batch sterilization records found.
                    </td>
                  </tr>
                ) : (
                  cssdList.map((cs: any) => (
                    <tr key={cs._id} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 px-6 font-black text-[#7fc453]">{cs.batchCode}</td>
                      <td className="py-4 px-6 font-bold text-slate-800">{cs.trayDescription}</td>
                      <td className="py-4 px-6 text-slate-600 font-bold">{cs.cycleTemperatureCelsius}°C | {cs.cyclePressureBar} bar</td>
                      <td className="py-4 px-6 font-extrabold text-emerald-600">
                        {cs.indicatorTapePassed ? 'PASSED (PASSED)' : 'FAILED'}
                      </td>
                      <td className="py-4 px-6 text-slate-500">{new Date(cs.expiresAt).toLocaleDateString()}</td>
                      <td className="py-4 px-6 text-right">
                        <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200/60 rounded-full font-extrabold text-[10px] uppercase">
                          {cs.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT 6: INFECTION CONTROL (IPC) */}
      {activeTab === 'ipc' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Infection Prevention & Control (IPC) Surveillance
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Nosocomial infection surveillance, pathogen culture alerts (MRSA, ESBL), and isolation precautions
              </p>
            </div>
            <button
              onClick={() => setShowIpcModal(true)}
              className="px-6 py-3 bg-rose-600 text-white text-xs font-black rounded-full shadow-lg shadow-rose-600/30 hover:bg-rose-700 transition active:scale-95 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Log IPC Alert
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-4 px-6">Ward / Location</th>
                  <th className="py-4 px-6">Pathogen Isolated</th>
                  <th className="py-4 px-6">Infection Site</th>
                  <th className="py-4 px-6">Isolation Precautions</th>
                  <th className="py-4 px-6 text-right">Surveillance Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {ipcList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400">
                      No IPC surveillance flags active.
                    </td>
                  </tr>
                ) : (
                  ipcList.map((ipc: any) => (
                    <tr key={ipc._id} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 px-6 font-bold text-[#0a1a30]">{ipc.wardId || 'Hospital Wide'}</td>
                      <td className="py-4 px-6 font-black text-rose-600">{ipc.pathogenIsolated || 'MRSA'}</td>
                      <td className="py-4 px-6 text-slate-600 font-bold">{ipc.infectionSite || 'Surgical Site'}</td>
                      <td className="py-4 px-6">
                        {ipc.isolationPrecautionsRequired ? (
                          <span className="px-3 py-1 bg-rose-50 text-rose-700 border border-rose-200/60 rounded-full font-extrabold text-[10px] uppercase">
                            CONTACT ISOLATION
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full font-extrabold text-[10px] uppercase">
                            STANDARD
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right max-w-xs truncate text-slate-600 font-medium">{ipc.notes}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT 7: MORTUARY MANAGEMENT */}
      {activeTab === 'mortuary' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Mortuary Management & Cold Chamber Registry
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Deceased body reception, cold chamber bay allocation, death certificates, and body release
              </p>
            </div>
            <button
              onClick={() => setShowMortuaryModal(true)}
              className="px-6 py-3 bg-slate-800 text-white rounded-full text-xs font-black shadow-lg shadow-slate-800/30 hover:bg-slate-900 transition active:scale-95 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Mortuary Reception
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[950px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-4 px-6">Body Tag Code</th>
                  <th className="py-4 px-6">Deceased Name</th>
                  <th className="py-4 px-6">Cold Chamber Bay</th>
                  <th className="py-4 px-6">Date of Death & Cause</th>
                  <th className="py-4 px-6">Next-of-Kin Contact</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {mortuaryList.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      No mortuary records found.
                    </td>
                  </tr>
                ) : (
                  mortuaryList.map((m: any) => (
                    <tr key={m._id} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 px-6 font-black text-[#7fc453]">{m.bodyTagCode}</td>
                      <td className="py-4 px-6 font-bold text-[#0a1a30]">{m.deceasedName}</td>
                      <td className="py-4 px-6 font-extrabold text-slate-800">{m.chamberBayNumber}</td>
                      <td className="py-4 px-6 text-slate-600">
                        {new Date(m.dateOfDeath).toLocaleDateString()} - {m.causeOfDeath}
                      </td>
                      <td className="py-4 px-6 text-slate-600 font-bold">
                        {m.nextOfKinName} ({m.nextOfKinPhone})
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-3 py-1 rounded-full font-extrabold text-[10px] uppercase border ${
                            m.status === 'RELEASED'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-800 border-slate-200'
                          }`}
                        >
                          {m.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        {m.status !== 'RELEASED' && (
                          <button
                            onClick={() => {
                              setSelectedMortuaryId(m._id);
                              setShowReleaseModal(true);
                            }}
                            className="px-4 py-2 bg-slate-800 text-white rounded-full font-extrabold text-[11px] hover:bg-slate-900 transition shadow-sm"
                          >
                            Clear Body Release
                          </button>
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

      {/* MODAL: CARDIAC DIAGNOSTICS WITH CLOUDINARY UPLOAD */}
      {showCardiacModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[32px] max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-100 max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-black text-[#0a1a30] text-lg flex items-center gap-2">
                  <HeartPulse className="w-5 h-5 text-rose-600" /> Save Cardiac Diagnostic Report
                </h3>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Attach ECG tracings & Echocardiogram scan images.</p>
              </div>
              <button onClick={() => setShowCardiacModal(false)} className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateCardiac} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Select Patient *</label>
                <SearchablePatientSelect
                  patients={patients}
                  selectedPatientId={cardiacForm.patientId}
                  onSelectPatient={(id) => setCardiacForm({ ...cardiacForm, patientId: id })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Test Type</label>
                  <select
                    value={cardiacForm.type}
                    onChange={(e) => setCardiacForm({ ...cardiacForm, type: e.target.value as any })}
                    className={inputClass}
                  >
                    <option value="ECHOCARDIOGRAM">Echocardiogram (Echo)</option>
                    <option value="ECG">ECG (Electrocardiogram)</option>
                    <option value="HOLTER_MONITOR">Holter Monitoring</option>
                    <option value="STRESS_TEST">Treadmill Stress Test</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Ejection Fraction (EF %)</label>
                  <input
                    type="number"
                    min="10"
                    max="90"
                    value={cardiacForm.ejectionFractionPercent}
                    onChange={(e) => setCardiacForm({ ...cardiacForm, ejectionFractionPercent: parseInt(e.target.value) || 60 })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Rhythm Summary</label>
                <input
                  type="text"
                  value={cardiacForm.rhythm}
                  onChange={(e) => setCardiacForm({ ...cardiacForm, rhythm: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Cardiologist Impression *</label>
                <textarea
                  required
                  rows={2}
                  value={cardiacForm.impression}
                  onChange={(e) => setCardiacForm({ ...cardiacForm, impression: e.target.value })}
                  className={textareaClass}
                />
              </div>

              {/* Cloudinary Diagnostic Image Upload Section */}
              <div className="p-4 bg-rose-50/60 border border-rose-200/80 rounded-2xl space-y-3">
                <label className="block font-black text-rose-900 text-xs flex items-center justify-between">
                  <span className="flex items-center gap-1.5"><Upload className="w-4 h-4 text-rose-600" /> Upload Diagnostic Scan / ECG Image</span>
                  <span className="text-[10px] text-rose-600 font-extrabold uppercase">Cloudinary Powered</span>
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadCardiacImage}
                  disabled={uploadingImage}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-black file:bg-rose-600 file:text-white hover:file:bg-rose-700 cursor-pointer"
                />

                {uploadingImage && (
                  <div className="flex items-center gap-2 text-xs text-rose-700 font-bold pt-1">
                    <Loader2 className="w-4 h-4 animate-spin text-rose-600" />
                    <span>Uploading diagnostic image to Cloudinary...</span>
                  </div>
                )}

                {cardiacForm.resultImageUrls.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {cardiacForm.resultImageUrls.map((url, i) => (
                      <div key={i} className="relative group w-14 h-14 rounded-xl overflow-hidden border border-rose-200 shadow-sm">
                        <img src={url} alt="Scan preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setCardiacForm((prev) => ({ ...prev, resultImageUrls: prev.resultImageUrls.filter((_, idx) => idx !== i) }))}
                          className="absolute inset-0 bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCardiacModal(false)}
                  className="px-6 py-3 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading || uploadingImage}
                  className="px-8 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-full font-black text-xs shadow-lg shadow-rose-600/30 transition active:scale-95"
                >
                  {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Cardiac Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PATHOLOGY WITH CLOUDINARY UPLOAD */}
      {showPathologyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[32px] max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-100 max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-black text-[#0a1a30] text-lg flex items-center gap-2">
                  <Microscope className="w-5 h-5 text-purple-600" /> Log Pathology Biopsy Specimen
                </h3>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Record histology slide analysis & tissue biopsy results.</p>
              </div>
              <button onClick={() => setShowPathologyModal(false)} className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreatePathology} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Select Patient *</label>
                <SearchablePatientSelect
                  patients={patients}
                  selectedPatientId={pathologyForm.patientId}
                  onSelectPatient={(id) => setPathologyForm({ ...pathologyForm, patientId: id })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Specimen Type</label>
                  <input
                    type="text"
                    required
                    value={pathologyForm.specimenType}
                    onChange={(e) => setPathologyForm({ ...pathologyForm, specimenType: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Organ or Site</label>
                  <input
                    type="text"
                    required
                    value={pathologyForm.organOrSite}
                    onChange={(e) => setPathologyForm({ ...pathologyForm, organOrSite: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Pathologist Impression *</label>
                <textarea
                  required
                  rows={2}
                  value={pathologyForm.pathologistImpression}
                  onChange={(e) => setPathologyForm({ ...pathologyForm, pathologistImpression: e.target.value })}
                  className={textareaClass}
                />
              </div>

              {/* Cloudinary Histology Slide Upload Section */}
              <div className="p-4 bg-purple-50/60 border border-purple-200/80 rounded-2xl space-y-3">
                <label className="block font-black text-purple-900 text-xs flex items-center justify-between">
                  <span className="flex items-center gap-1.5"><Upload className="w-4 h-4 text-purple-600" /> Upload Histology Slide Micrograph</span>
                  <span className="text-[10px] text-purple-600 font-extrabold uppercase">Cloudinary Powered</span>
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadPathologyImage}
                  disabled={uploadingImage}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-black file:bg-purple-600 file:text-white hover:file:bg-purple-700 cursor-pointer"
                />

                {uploadingImage && (
                  <div className="flex items-center gap-2 text-xs text-purple-700 font-bold pt-1">
                    <Loader2 className="w-4 h-4 animate-spin text-purple-600" />
                    <span>Uploading histology micrograph to Cloudinary...</span>
                  </div>
                )}

                {pathologyForm.histologySlideUrls.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {pathologyForm.histologySlideUrls.map((url, i) => (
                      <div key={i} className="relative group w-14 h-14 rounded-xl overflow-hidden border border-purple-200 shadow-sm">
                        <img src={url} alt="Slide preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setPathologyForm((prev) => ({ ...prev, histologySlideUrls: prev.histologySlideUrls.filter((_, idx) => idx !== i) }))}
                          className="absolute inset-0 bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowPathologyModal(false)}
                  className="px-6 py-3 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading || uploadingImage}
                  className="px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-full font-black text-xs shadow-lg shadow-purple-600/30 transition active:scale-95"
                >
                  {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Log Biopsy Specimen'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: INTERACTIVE MEDICAL LIGHTBOX ZOOM ANALYZER */}
      {lightboxImageUrl && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-between p-6 font-sans select-none">
          {/* Lightbox Header Bar */}
          <div className="w-full max-w-5xl flex items-center justify-between text-white border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-[#7fc453] rounded-2xl text-white shadow-md">
                <Maximize2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-base tracking-wide text-white">{lightboxTitle}</h3>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Interactive High-Resolution Diagnostic Image Analyzer</p>
              </div>
            </div>

            {/* Lightbox Controls */}
            <div className="flex items-center gap-3">
              <div className="flex items-center bg-slate-800 border border-slate-700 rounded-full p-1 text-xs shadow-sm">
                <button
                  onClick={() => setZoomLevel((z) => Math.max(50, z - 25))}
                  className="p-2 hover:bg-slate-700 rounded-full text-slate-300 hover:text-white transition"
                  title="Zoom Out (-25%)"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="px-4 font-mono font-black text-[#7fc453] text-xs">{zoomLevel}%</span>
                <button
                  onClick={() => setZoomLevel((z) => Math.min(400, z + 25))}
                  className="p-2 hover:bg-slate-700 rounded-full text-slate-300 hover:text-white transition"
                  title="Zoom In (+25%)"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setZoomLevel(100)}
                  className="px-3 py-1.5 hover:bg-slate-700 rounded-full text-[10px] font-bold text-slate-400 hover:text-white transition"
                >
                  Reset
                </button>
              </div>

              {/* Filter Toggles */}
              <button
                onClick={() => setInvertGrayscale((prev) => !prev)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-full border text-xs font-bold transition ${
                  invertGrayscale
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
                title="Invert Grayscale for ECG Tracing Contrast"
              >
                <Sliders className="w-4 h-4" />
                <span>Invert Grayscale</span>
              </button>

              <button
                onClick={() => setShowGridOverlay((prev) => !prev)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-full border text-xs font-bold transition ${
                  showGridOverlay
                    ? 'bg-blue-600 text-white border-blue-500 shadow-md'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
                title="Toggle 1mm Diagnostic Measurement Grid Overlay"
              >
                <Grid className="w-4 h-4" />
                <span>ECG Grid</span>
              </button>

              <button
                onClick={() => setLightboxImageUrl(null)}
                className="p-2.5 bg-rose-600/80 hover:bg-rose-600 text-white rounded-full transition shadow-md"
                title="Close Lightbox"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Lightbox Viewer Canvas */}
          <div className="flex-1 w-full max-w-5xl my-4 relative flex items-center justify-center overflow-hidden rounded-[32px] bg-slate-900 border border-slate-800">
            {/* Optional ECG Grid Overlay */}
            {showGridOverlay && (
              <div
                className="absolute inset-0 pointer-events-none z-10 opacity-30"
                style={{
                  backgroundImage: `
                    linear-gradient(to right, rgba(239, 68, 68, 0.4) 1px, transparent 1px),
                    linear-gradient(to bottom, rgba(239, 68, 68, 0.4) 1px, transparent 1px)
                  `,
                  backgroundSize: '20px 20px',
                }}
              />
            )}

            {/* Image Stage */}
            <div className="w-full h-full flex items-center justify-center overflow-auto p-6">
              <img
                src={lightboxImageUrl}
                alt="Diagnostic Scan High-Res"
                style={{
                  transform: `scale(${zoomLevel / 100})`,
                  filter: invertGrayscale ? 'invert(1) contrast(1.2)' : 'none',
                  transition: 'transform 0.2s ease-out, filter 0.2s ease-out',
                }}
                className="max-w-full max-h-full object-contain cursor-grab active:cursor-grabbing shadow-2xl rounded-2xl"
              />
            </div>
          </div>

          {/* Lightbox Footer Bar */}
          <div className="w-full max-w-5xl flex items-center justify-between text-xs text-slate-400 border-t border-slate-800 pt-4">
            <span className="flex items-center gap-2 font-mono font-bold text-[#7fc453]">
              <CheckCircle2 className="w-4 h-4" /> Cloudinary Diagnostic Media Asset
            </span>
            <span className="font-medium">Use controls to inspect waveform intervals and cellular tissue boundaries.</span>
          </div>
        </div>
      )}
    </div>
  );
}
