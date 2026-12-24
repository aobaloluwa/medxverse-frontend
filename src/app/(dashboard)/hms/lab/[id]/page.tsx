'use client';

import { useEffect, useMemo, useState, type ElementType } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  Beaker,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  FileText,
  FlaskConical,
  Loader2,
  MapPin,
  PackageCheck,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  ScanLine,
  ShieldCheck,
  Stethoscope,
  TestTube2,
  Trash2,
  User,
  UserRound,
  X,
  XCircle,
} from 'lucide-react';

/* =========================================================
   CONFIG
========================================================= */

const DEFAULT_HOST = 'https://medxverse-backend.onrender.com';
const RAW_API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  DEFAULT_HOST
).trim().replace(/\/+$/, '');

const API_V1_URL = RAW_API_BASE_URL.endsWith('/api/v1')
  ? RAW_API_BASE_URL
  : `${RAW_API_BASE_URL}/api/v1`;

const MAIN_COLOR = '#7fc453';
const SECONDARY_COLOR = '#0a1a30';

const LAB_API = `${API_V1_URL}/lab`;

/* =========================================================
   TYPES
========================================================= */

type LabOrderStatus =
  | 'PENDING'
  | 'SAMPLE_SCHEDULED'
  | 'SAMPLE_COLLECTED'
  | 'SPECIMEN_RECEIVED'
  | 'SAMPLE_REJECTED'
  | 'RECOLLECTION_REQUIRED'
  | 'IN_PROGRESS'
  | 'RESULTS_RECORDED'
  | 'VERIFIED'
  | 'COMPLETED'
  | 'CANCELLED'
  | string;

type ActiveTab = 'overview' | 'results' | 'workflow';

interface PopulatedPerson {
  _id?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  mrn?: string;
  gender?: string;
  dateOfBirth?: string;
}

interface LabResult {
  parameterName: string;
  value: string;
  unit?: string;
  referenceRange?: string;
  ageSexSpecificRange?: string;
  flag?: string;
  previousValue?: string;
  deltaPercentage?: number;
  entryMethod?: string;
  analyzerName?: string;
  analyzerResultId?: string;
  isRepeat?: boolean;
  repeatReason?: string;
  dilutionFactor?: number;
}

interface ChainOfCustody {
  timestamp?: string;
  action: string;
  performedBy?: PopulatedPerson | string;
  location?: string;
  notes?: string;
}

interface Authorization {
  level?: string;
  authorizedBy?: PopulatedPerson | string;
  authorizedAt?: string;
  notes?: string;
}

interface RejectionInfo {
  reason?: string;
  quality?: string;
  rejectionDate?: string;
  recollectionRequested?: boolean;
  recollectionScheduledAt?: string;
}

interface SampleRouting {
  department?: string;
  routedAt?: string;
  receivedAt?: string;
  location?: string;
  status?: string;
}

interface LabOrder {
  _id: string;
  accessionNumber: string;

  patientId?: PopulatedPerson;
  doctorId?: PopulatedPerson | string;
  phlebotomistId?: PopulatedPerson;
  labTechnicianId?: PopulatedPerson;
  verifierId?: PopulatedPerson;

  testName: string;
  testCategory: string;
  panelName?: string;
  sampleType: string;

  priority: string;
  isStat: boolean;
  status: LabOrderStatus;

  barcodeUrl?: string;
  qrCodeUrl?: string;

  sampleCollectionScheduledAt?: string;
  sampleCollectedAt?: string;
  specimenReceivedAt?: string;
  verifiedAt?: string;
  authorizedAt?: string;
  completedAt?: string;

  specimenQuality?: string;

  sampleRouting?: SampleRouting;
  rejectionInfo?: RejectionInfo;

  results: LabResult[];
  specimen?: {
    _id?: string;
    barcode?: string;
    specimenType?: string;
    status?: string;
    collectedAt?: string;
    inTransitAt?: string;
    receivedAt?: string;
    processedAt?: string;
    rejectionReason?: string;
  } | null;
  billingStatus?: string;
  chainOfCustody: ChainOfCustody[];
  authorizationHistory: Authorization[];

  version?: number;
  aiPatternAlerts?: string[];

  criticalResultNotified?: boolean;
  duplicateTestDetected?: boolean;
  duplicateTestMessage?: string;

  predictedTatMinutes?: number;

  notes?: string;

  createdAt?: string;
  updatedAt?: string;
}

/* =========================================================
   HELPERS
========================================================= */

const formatDate = (date?: string) => {
  if (!date) return '—';
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return '—';
  return parsedDate.toLocaleString('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const formatStatus = (status?: string) => {
  if (!status) return 'Unknown';
  return status
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const getPersonName = (person?: PopulatedPerson | string) => {
  if (!person) return '—';
  if (typeof person === 'string') return person;
  if (person.name) return person.name;
  const fullName = `${person.firstName || ''} ${person.lastName || ''}`.trim();
  return fullName || person.email || person.mrn || '—';
};

const getStatusStyle = (status: string) => {
  switch (status) {
    case 'COMPLETED':
      return 'border-emerald-200/60 bg-emerald-50 text-emerald-700 font-extrabold';
    case 'VERIFIED':
      return 'border-teal-200/60 bg-teal-50 text-teal-700 font-extrabold';
    case 'RESULTS_RECORDED':
      return 'border-purple-200/60 bg-purple-50 text-purple-700 font-extrabold';
    case 'IN_PROGRESS':
      return 'border-amber-200/60 bg-amber-50 text-amber-700 font-extrabold';
    case 'SAMPLE_COLLECTED':
    case 'SPECIMEN_RECEIVED':
      return 'border-cyan-200/60 bg-cyan-50 text-cyan-700 font-extrabold';
    case 'SAMPLE_REJECTED':
    case 'RECOLLECTION_REQUIRED':
      return 'border-rose-200/60 bg-rose-50 text-rose-700 font-extrabold';
    case 'CANCELLED':
      return 'border-slate-200/60 bg-slate-100 text-slate-600 font-extrabold';
    default:
      return 'border-slate-200/60 bg-slate-50 text-slate-700 font-extrabold';
  }
};

const getPriorityStyle = (priority: string) => {
  const normalized = priority?.toUpperCase();
  if (normalized === 'STAT') return 'bg-rose-600 text-white font-black';
  if (normalized === 'URGENT') return 'bg-orange-500 text-white font-black';
  return 'bg-slate-100 text-slate-700 font-bold';
};

const createEmptyResult = (): LabResult => ({
  parameterName: '',
  value: '',
  unit: '',
  referenceRange: '',
  flag: 'NORMAL',
  entryMethod: 'MANUAL',
});

const inputClass =
  'w-full px-4 py-3 text-xs rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm';

/* =========================================================
   COMPONENT
========================================================= */

export default function LabOrderDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const rawOrderId = params?.id;
  const orderId = Array.isArray(rawOrderId) ? rawOrderId[0] : rawOrderId;

  const [order, setOrder] = useState<LabOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');

  const [showResultForm, setShowResultForm] = useState(false);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [showRepeatForm, setShowRepeatForm] = useState(false);

  const [newResults, setNewResults] = useState<LabResult[]>([createEmptyResult()]);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectQuality, setRejectQuality] = useState('HEMOLYZED');
  const [requestRecollection, setRequestRecollection] = useState(true);

  const [repeatReason, setRepeatReason] = useState('');
  const [repeatParameters, setRepeatParameters] = useState('');

  const getToken = () => {
    if (typeof window === 'undefined') return null;
    return (
      localStorage.getItem('token') ||
      localStorage.getItem('accessToken') ||
      localStorage.getItem('authToken')
    );
  };

  const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
    const token = getToken();
    const response = await fetch(`${LAB_API}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(data?.message || data?.error || 'Something went wrong. Please try again.');
    }
    return data;
  };

  const fetchOrder = async (showRefresh = false) => {
    try {
      setError('');
      if (showRefresh) setRefreshing(true);
      else setLoading(true);

      const data = await apiRequest(`/${orderId}`);
      const labOrder = data?.order || data?.labOrder || data?.data?.order || data?.data?.labOrder || data?.data || data;
      setOrder(labOrder);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load laboratory order.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      setError('No laboratory order ID was provided.');
      return;
    }
    fetchOrder();
  }, [orderId]);

  const runAction = async (
    endpoint: string,
    method: 'POST' | 'PATCH' | 'PUT' = 'POST',
    body?: Record<string, unknown>
  ) => {
    try {
      setActionLoading(true);
      setError('');

      const data = await apiRequest(endpoint, {
        method,
        body: body ? JSON.stringify(body) : undefined,
      });

      const updatedOrder = data?.data || data?.order || null;
      if (updatedOrder && updatedOrder._id) {
        setOrder(updatedOrder);
      } else {
        await fetchOrder(true);
      }
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete this action.');
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  const handleCollectSample = async () => {
    await runAction(`/${orderId}/collect-sample`, 'PATCH');
  };

  const handleAccession = async () => {
    await runAction(`/${orderId}/accession`, 'PATCH', {
      location: 'Central Laboratory',
    });
  };

  const handleVerify = async () => {
    await runAction(`/${orderId}/verify`, 'PATCH');
  };

  const handleAuthorize = async () => {
    await runAction(`/${orderId}/authorize`, 'PATCH');
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      setError('Please provide a reason for rejecting the sample.');
      return;
    }

    const success = await runAction(`/${orderId}/reject-sample`, 'PATCH', {
      reason: rejectReason,
      quality: rejectQuality,
      requestRecollection,
    });

    if (success) {
      setShowRejectForm(false);
      setRejectReason('');
    }
  };

  const handleRecordResults = async () => {
    const validResults = newResults.filter(
      (result) => result.parameterName.trim() && result.value.trim()
    );

    if (!validResults.length) {
      setError('Please add at least one complete laboratory result.');
      return;
    }

    const success = await runAction(`/${orderId}/results`, 'PATCH', {
      results: validResults,
      specimenQuality: order?.specimenQuality || 'SATISFACTORY',
    });

    if (success) {
      setShowResultForm(false);
      setNewResults([createEmptyResult()]);
      setActiveTab('results');
    }
  };

  const patientName = useMemo(() => getPersonName(order?.patientId), [order]);

  const workflowSteps = useMemo(() => {
    if (!order) return [];

    return [
      {
        title: 'Order Created',
        description: 'Laboratory requisition created.',
        complete: true,
        active: false,
        icon: FileText,
      },
      {
        title: 'Sample Collection',
        description: order.sampleCollectedAt
          ? `Collected ${formatDate(order.sampleCollectedAt)}`
          : 'Awaiting specimen collection',
        complete: Boolean(order.sampleCollectedAt),
        active: ['PENDING', 'SAMPLE_SCHEDULED', 'RECOLLECTION_REQUIRED'].includes(order.status),
        icon: TestTube2,
      },
      {
        title: 'Specimen Received',
        description: order.specimenReceivedAt
          ? `Received ${formatDate(order.specimenReceivedAt)}`
          : 'Awaiting laboratory accessioning',
        complete: Boolean(order.specimenReceivedAt),
        active: order.status === 'SAMPLE_COLLECTED',
        icon: PackageCheck,
      },
      {
        title: 'Results Recorded',
        description: order.results?.length
          ? `${order.results.length} parameter(s) recorded`
          : 'Awaiting test results',
        complete: Boolean(order.results?.length),
        active: ['SPECIMEN_RECEIVED', 'IN_PROGRESS'].includes(order.status),
        icon: ClipboardCheck,
      },
      {
        title: 'Results Verified',
        description: order.verifiedAt
          ? `Verified ${formatDate(order.verifiedAt)}`
          : 'Awaiting verification',
        complete: Boolean(order.verifiedAt),
        active: order.status === 'RESULTS_RECORDED',
        icon: ShieldCheck,
      },
      {
        title: 'Results Released',
        description: order.completedAt
          ? `Released ${formatDate(order.completedAt)}`
          : 'Awaiting authorization',
        complete: order.status === 'COMPLETED',
        active: order.status === 'VERIFIED',
        icon: CheckCircle2,
      },
    ];
  }, [order]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-[#7fc453] animate-spin" />
          <p className="text-xs font-bold text-slate-500">
            Loading laboratory requisition order...
          </p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 font-sans">
        <div className="max-w-2xl mx-auto space-y-4">
          <button
            onClick={() => router.push('/hms/lab')}
            className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-[#0a1a30]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Laboratory Hub
          </button>

          <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-10 text-center">
            <AlertCircle className="w-10 h-10 text-rose-400 mx-auto mb-3" />
            <h2 className="text-lg font-black text-[#0a1a30]">Order Not Found</h2>
            <p className="text-xs text-slate-400 mt-1 font-medium">{error || 'The requested order could not be loaded.'}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
          <button onClick={() => setError('')} className="p-1 rounded-lg hover:bg-rose-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Header Breadcrumb */}
      <div className="flex items-center gap-3 px-1">
        <button
          onClick={() => router.push('/hms/lab')}
          className="w-10 h-10 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-600 hover:text-white hover:bg-[#7fc453] transition"
          title="Back to Laboratory Hub"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
          <span>Home</span>
          <span className="text-slate-300">❯</span>
          <span className="hover:underline cursor-pointer" onClick={() => router.push('/hms/lab')}>Laboratory Diagnostics</span>
          <span className="text-slate-300">❯</span>
          <span className="text-slate-800 font-extrabold">Requisition {order.accessionNumber}</span>
        </div>
      </div>

      {/* Main Order Card */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-black text-[#0a1a30]">
                {order.testName}
              </h1>
              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${getPriorityStyle(order.priority)}`}>
                {order.priority}
              </span>
              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${getStatusStyle(order.status)}`}>
                {formatStatus(order.status)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-slate-400 font-medium">
              <span className="font-extrabold text-slate-700">Patient: {patientName}</span>
              <span>MRN: <span className="font-mono text-slate-600 font-bold">{order.patientId?.mrn || 'N/A'}</span></span>
              <span>Accession #: <span className="font-mono text-slate-600 font-bold">{order.accessionNumber}</span></span>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {order.status === 'PENDING' && (
              <button
                onClick={handleCollectSample}
                disabled={actionLoading}
                className="px-6 py-3 text-white text-xs font-black rounded-full shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
                style={{ backgroundColor: MAIN_COLOR }}
              >
                {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <TestTube2 className="w-4 h-4" />}
                Collect Sample
              </button>
            )}

            {order.status === 'SAMPLE_COLLECTED' && (
              <button
                onClick={handleAccession}
                disabled={actionLoading}
                className="px-6 py-3 bg-cyan-600 text-white text-xs font-black rounded-full shadow-lg shadow-cyan-600/30 transition active:scale-95 flex items-center gap-2"
              >
                {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <PackageCheck className="w-4 h-4" />}
                Accession Specimen
              </button>
            )}

            {['SPECIMEN_RECEIVED', 'IN_PROGRESS'].includes(order.status) && (
              <button
                onClick={() => setShowResultForm(true)}
                disabled={actionLoading}
                className="px-6 py-3 text-white text-xs font-black rounded-full shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
                style={{ backgroundColor: MAIN_COLOR }}
              >
                <ClipboardCheck className="w-4 h-4" />
                Record Test Results
              </button>
            )}

            {order.status === 'RESULTS_RECORDED' && (
              <button
                onClick={handleVerify}
                disabled={actionLoading}
                className="px-6 py-3 bg-teal-600 text-white text-xs font-black rounded-full shadow-lg shadow-teal-600/30 transition active:scale-95 flex items-center gap-2"
              >
                {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                Verify Results
              </button>
            )}

            {order.status === 'VERIFIED' && (
              <button
                onClick={handleAuthorize}
                disabled={actionLoading}
                className="px-6 py-3 text-white text-xs font-black rounded-full shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
                style={{ backgroundColor: MAIN_COLOR }}
              >
                {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                Authorize & Release
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tab Navigation & Content */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50/40 p-2 flex gap-2">
          {(
            [
              ['overview', 'Requisition Overview', ClipboardList],
              ['results', 'Test Results Parameters', Beaker],
              ['workflow', 'Chain of Custody', Clock3],
            ] as const
          ).map(([tabId, label, Icon]) => (
            <button
              key={tabId}
              onClick={() => setActiveTab(tabId)}
              className={`px-5 py-3 rounded-full text-xs font-extrabold flex items-center gap-2 transition-all ${
                activeTab === tabId
                  ? 'bg-[#7fc453] text-white shadow-md shadow-[#7fc453]/25'
                  : 'text-slate-500 hover:text-[#0a1a30] hover:bg-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl border border-slate-100 bg-slate-50/50 space-y-2">
                  <p className="text-[10px] font-extrabold text-slate-400 uppercase">Patient Name</p>
                  <p className="text-sm font-black text-[#0a1a30]">{patientName}</p>
                  <p className="text-xs text-slate-400">MRN: {order.patientId?.mrn || 'N/A'}</p>
                </div>

                <div className="p-5 rounded-2xl border border-slate-100 bg-slate-50/50 space-y-2">
                  <p className="text-[10px] font-extrabold text-slate-400 uppercase">Requesting Doctor</p>
                  <p className="text-sm font-black text-[#0a1a30]">{getPersonName(order.doctorId)}</p>
                  <p className="text-xs text-slate-400">Specimen Type: {order.sampleType || 'Standard Specimen'}</p>
                </div>
              </div>

              {/* Workflow Stepper */}
              <div className="p-5 rounded-2xl border border-slate-100 bg-slate-50/50 space-y-4">
                <h3 className="text-xs font-black uppercase text-[#0a1a30]">Diagnostic Pipeline Workflow</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {workflowSteps.map((step, idx) => {
                    const StepIcon = step.icon;
                    return (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-2xl border transition text-center ${
                          step.complete
                            ? 'bg-emerald-50/60 border-emerald-200/60'
                            : step.active
                            ? 'bg-purple-50/60 border-purple-200/60 ring-2 ring-purple-500/20'
                            : 'bg-slate-50 border-slate-100'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-xl mx-auto flex items-center justify-center mb-2 ${
                            step.complete
                              ? 'bg-emerald-100 text-emerald-700'
                              : step.active
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-slate-200 text-slate-400'
                          }`}
                        >
                          <StepIcon className="w-4 h-4" />
                        </div>
                        <p className="text-xs font-bold text-[#0a1a30] truncate">{step.title}</p>
                        <p className="text-[9px] text-slate-400 font-medium mt-0.5 line-clamp-2">{step.description}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'results' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-black text-[#0a1a30]">Recorded Parameter Results</h3>
                <button
                  onClick={() => setShowResultForm(true)}
                  className="px-4 py-2 bg-[#7fc453] text-white rounded-full text-xs font-black hover:bg-[#72b347] transition shadow-sm"
                >
                  Record / Edit Results
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-[10px] font-black uppercase text-slate-400 bg-slate-50">
                      <th className="p-3">Parameter Name</th>
                      <th className="p-3">Result Value</th>
                      <th className="p-3">Unit</th>
                      <th className="p-3">Reference Range</th>
                      <th className="p-3">Flag</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                    {order.results && order.results.length > 0 ? (
                      order.results.map((res: any, idx: number) => (
                        <tr key={idx}>
                          <td className="p-3 font-bold text-[#0a1a30]">{res.parameterName}</td>
                          <td className="p-3 font-black text-[#7fc453] text-sm">{res.value}</td>
                          <td className="p-3 text-slate-500 font-mono">{res.unit || '—'}</td>
                          <td className="p-3 text-slate-500 font-mono">{res.referenceRange || '—'}</td>
                          <td className="p-3 font-bold">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] ${
                                res.flag === 'HIGH' || res.flag === 'CRITICAL'
                                  ? 'bg-rose-100 text-rose-800'
                                  : res.flag === 'LOW'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {res.flag || 'NORMAL'}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-slate-400">
                          No laboratory parameter results recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'workflow' && (
            <div className="space-y-4">
              <h3 className="text-sm font-black text-[#0a1a30]">Chain of Custody Timeline</h3>
              <div className="space-y-2">
                {order.chainOfCustody && order.chainOfCustody.length > 0 ? (
                  order.chainOfCustody.map((item: any, idx: number) => (
                    <div key={idx} className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-[#0a1a30]">{item.action}</p>
                        <p className="text-[10px] text-slate-400 font-medium">By: {getPersonName(item.performedBy)}</p>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">{formatDate(item.timestamp)}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 p-4 text-center">No custody events recorded.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* RECORD RESULTS MODAL */}
      {showResultForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[32px] max-w-xl w-full p-6 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-black text-[#0a1a30] text-sm flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-[#7fc453]" /> Record Test Parameter Results
              </h3>
              <button onClick={() => setShowResultForm(false)} className="p-1 rounded-full bg-slate-100 text-slate-500">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {newResults.map((result, idx) => (
                <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      placeholder="Parameter (e.g. Haemoglobin)"
                      value={result.parameterName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewResults((prev) => prev.map((item, i) => (i === idx ? { ...item, parameterName: val } : item)));
                      }}
                      className={inputClass}
                    />
                    <input
                      placeholder="Measured Value (e.g. 14.2)"
                      value={result.value}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewResults((prev) => prev.map((item, i) => (i === idx ? { ...item, value: val } : item)));
                      }}
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <input
                      placeholder="Unit (e.g. g/dL)"
                      value={result.unit}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewResults((prev) => prev.map((item, i) => (i === idx ? { ...item, unit: val } : item)));
                      }}
                      className={inputClass}
                    />
                    <input
                      placeholder="Ref Range (e.g. 12-16)"
                      value={result.referenceRange}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewResults((prev) => prev.map((item, i) => (i === idx ? { ...item, referenceRange: val } : item)));
                      }}
                      className={inputClass}
                    />
                    <select
                      value={result.flag}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewResults((prev) => prev.map((item, i) => (i === idx ? { ...item, flag: val } : item)));
                      }}
                      className={inputClass}
                    >
                      <option value="NORMAL">Normal</option>
                      <option value="HIGH">High</option>
                      <option value="LOW">Low</option>
                      <option value="CRITICAL">Critical</option>
                    </select>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() => setNewResults((prev) => [...prev, createEmptyResult()])}
                className="flex items-center gap-1.5 text-xs font-black text-[#7fc453] hover:underline"
              >
                <Plus className="w-4 h-4" /> Add Parameter Row
              </button>
            </div>

            <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
              <button
                onClick={() => setShowResultForm(false)}
                className="px-5 py-2.5 rounded-full border border-slate-200 text-slate-600 font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleRecordResults}
                disabled={actionLoading}
                className="px-6 py-2.5 bg-[#7fc453] text-white text-xs font-black rounded-full shadow-lg shadow-[#7fc453]/35"
              >
                {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Test Results'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
