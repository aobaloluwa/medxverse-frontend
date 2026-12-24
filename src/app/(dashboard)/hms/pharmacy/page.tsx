'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Barcode,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CreditCard,
  DollarSign,
  FileCheck2,
  Filter,
  History,
  Loader2,
  MoreVertical,
  PackageCheck,
  Pill,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Stethoscope,
  TrendingUp,
  UserRound,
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

import {
  DrugCategory,
  DispenseStatus,
  IInventoryItem,
  IDispenseRecord,
  CreateInventoryItemDTO,
  PrescriptionStatus,
  ScreeningStatus,
  FormularyStatus,
} from '@/types/pharmacy';

const DEFAULT_HOST = 'https://medxverse-backend.onrender.com';
const RAW_API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  DEFAULT_HOST
).trim().replace(/\/+$/, '');

const API_BASE_URL = RAW_API_BASE_URL.endsWith('/api/v1')
  ? RAW_API_BASE_URL
  : `${RAW_API_BASE_URL}/api/v1`;

const MAIN_COLOR = '#7fc453';
const SECONDARY_COLOR = '#0a1a30';

type Tab = 'prescriptions' | 'inventory' | 'dispenses' | 'formulary';

interface PharmacyInventoryItem extends IInventoryItem {
  itemName?: string;
  sku?: string;
  unitSellingPrice?: number;
}

interface PharmacyDispenseItemDTO {
  prescriptionMedicationIndex: number;
  inventoryItemId: string;
  quantity: number;
  barcodeScanned: string;
}

interface PharmacyCreateDispenseRecordDTO {
  prescriptionId: string;
  items: PharmacyDispenseItemDTO[];
  secondVerifierId?: string;
  emarReferenceId?: string;
  notes?: string;
}

interface IPatient {
  _id: string;
  firstName: string;
  lastName: string;
  mrn?: string;
  phone?: string;
  allergies?: unknown[];
}

interface Staff {
  _id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: string;
  department?: string;
  isActive?: boolean;
}

interface IPrescriptionMedication {
  medicationName: string;
  genericName?: string;
  dosage?: string;
  dose?: string;
  route?: string;
  frequency?: string;
  duration?: string;
  quantity?: number;
  unitOfMeasure?: string;
  barcode?: string;
  inventoryItemId?: string;
  instructions?: string;
}

interface IPrescription {
  _id: string;
  patientId: IPatient | string;
  prescriberId:
    | {
        _id?: string;
        firstName?: string;
        lastName?: string;
        email?: string;
      }
    | string;
  prescriberName?: string;
  department?: string;
  source?: string;
  sourceSystem?: string;
  encounterId?: string;
  medications: IPrescriptionMedication[];
  status: PrescriptionStatus;
  screeningStatus: ScreeningStatus;
  screeningSummary?: string;
  requestedAt?: string;
  reviewedAt?: string;
  approvedAt?: string;
  createdAt?: string;
  notes?: string;
}

interface IFormularyEntry {
  _id: string;
  medicationName: string;
  genericName?: string;
  department?: string;
  status: FormularyStatus | string;
  effectiveFrom?: string;
  effectiveTo?: string;
  inventoryItemId?: string;
}

const inputClass =
  'w-full px-4 py-3 text-xs rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm';
const textareaClass =
  'w-full px-4 py-3 text-xs rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm min-h-24';

function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      payload?.message ||
        payload?.error ||
        `Request failed with status ${response.status}`,
    );
  }

  if (
    payload &&
    typeof payload === 'object' &&
    'data' in payload &&
    payload.data !== undefined
  ) {
    return payload.data as T;
  }

  return payload as T;
}

function formatMoney(value: number | undefined | null) {
  return `₦${Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value?: string) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatDateTime(value?: string) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getPatientName(patient: unknown) {
  if (!patient) return 'Unknown patient';
  if (typeof patient === 'string') return patient;
  if (typeof patient === 'object') {
    const value = patient as Partial<IPatient>;
    return `${value.firstName || ''} ${value.lastName || ''}`.trim() || 'Unknown patient';
  }
  return 'Unknown patient';
}

function getPatientMrn(patient: unknown) {
  if (!patient || typeof patient !== 'object') return 'N/A';
  return (patient as Partial<IPatient>).mrn || 'N/A';
}

function getPrescriberName(
  prescriber:
    | {
        firstName?: string;
        lastName?: string;
        email?: string;
      }
    | string
    | undefined,
  prescriberName?: string,
) {
  if (prescriberName?.trim()) return prescriberName.trim();
  if (!prescriber) return 'Unknown prescriber';
  if (typeof prescriber === 'string') return prescriber;
  const name = `${prescriber.firstName || ''} ${prescriber.lastName || ''}`.trim();
  return name || prescriber.email || 'Unknown prescriber';
}

function getStatusClasses(status?: string) {
  switch (status) {
    case PrescriptionStatus.APPROVED:
    case DispenseStatus.DISPENSED:
    case 'APPROVED':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/60 font-extrabold';

    case ScreeningStatus.BLOCKED:
    case PrescriptionStatus.REJECTED:
      return 'bg-rose-50 text-rose-700 border-rose-200/60 font-extrabold';

    case ScreeningStatus.WARNING:
    case PrescriptionStatus.UNDER_REVIEW:
    case PrescriptionStatus.RECEIVED:
    case PrescriptionStatus.PARTIALLY_DISPENSED:
      return 'bg-amber-50 text-amber-700 border-amber-200/60 font-extrabold';

    default:
      return 'bg-slate-100 text-slate-600 border-slate-200/60 font-bold';
  }
}

function StatusBadge({ status }: { status?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide ${getStatusClasses(
        status,
      )}`}
    >
      {status?.replaceAll('_', ' ') || 'UNKNOWN'}
    </span>
  );
}

function PrescriptionDetails({
  prescription,
  onClose,
  onScreen,
  onApprove,
  onDispense,
  screening,
  approving,
}: {
  prescription: IPrescription;
  onClose: () => void;
  onScreen: () => Promise<void>;
  onApprove: () => Promise<void>;
  onDispense: () => void;
  screening: boolean;
  approving: boolean;
}) {
  const blocked = prescription.screeningStatus === ScreeningStatus.BLOCKED;
  const isPostReview =
    prescription.status === PrescriptionStatus.APPROVED ||
    prescription.status === PrescriptionStatus.PARTIALLY_DISPENSED ||
    prescription.status === PrescriptionStatus.DISPENSED ||
    prescription.status === PrescriptionStatus.REJECTED;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[32px] border border-slate-100 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black text-[#0a1a30]">
                Prescription Review & Screening
              </h2>
              <StatusBadge status={prescription.status} />
            </div>
            <p className="font-mono text-[10px] text-slate-400 mt-0.5">
              ID: {prescription._id}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-5">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl bg-slate-50/70 p-4 border border-slate-100">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Patient
              </p>
              <p className="mt-1 text-sm font-black text-[#0a1a30]">
                {getPatientName(prescription.patientId)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400 font-mono">
                MRN: {getPatientMrn(prescription.patientId)}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50/70 p-4 border border-slate-100">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Prescriber
              </p>
              <p className="mt-1 text-sm font-black text-[#0a1a30]">
                {getPrescriberName(prescription.prescriberId, prescription.prescriberName)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400 font-medium">
                {prescription.department || 'General Ward'}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50/70 p-4 border border-slate-100">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Screening Status
              </p>
              <div className="mt-2">
                <StatusBadge status={prescription.screeningStatus} />
              </div>
            </div>
          </div>

          {prescription.screeningSummary && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 text-xs text-emerald-800 font-medium">
              {prescription.screeningSummary}
            </div>
          )}

          <div className="space-y-3">
            <p className="text-xs font-black uppercase text-slate-400">Prescribed Medications</p>
            <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl overflow-hidden">
              {prescription.medications.map((med, idx) => (
                <div key={idx} className="p-4 flex items-center justify-between bg-slate-50/40">
                  <div>
                    <p className="font-extrabold text-sm text-[#0a1a30]">{med.medicationName}</p>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      {med.dosage || med.dose || ''} {med.route ? `• ${med.route}` : ''} {med.frequency ? `• ${med.frequency}` : ''} {med.duration ? `• ${med.duration}` : ''}
                    </p>
                    {med.instructions && (
                      <p className="text-[11px] text-slate-400 italic mt-1">{med.instructions}</p>
                    )}
                  </div>
                  {med.quantity && (
                    <span className="font-black text-xs text-[#7fc453] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                      Qty: {med.quantity}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
          >
            Close
          </button>

          {!isPostReview && (
            <>
              <button
                type="button"
                disabled={screening || isPostReview}
                onClick={onScreen}
                className="px-6 py-2.5 rounded-full bg-amber-500 text-white text-xs font-black hover:bg-amber-600 transition"
              >
                {screening ? 'Screening...' : 'Run Clinical Screening'}
              </button>

              <button
                type="button"
                disabled={approving || blocked}
                onClick={onApprove}
                className="px-6 py-2.5 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95"
                style={{ backgroundColor: MAIN_COLOR }}
              >
                {approving ? 'Approving...' : 'Approve Prescription'}
              </button>
            </>
          )}

          {(prescription.status === PrescriptionStatus.APPROVED || prescription.status === PrescriptionStatus.PARTIALLY_DISPENSED) && (
            <button
              type="button"
              onClick={onDispense}
              className="px-6 py-2.5 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95"
              style={{ backgroundColor: MAIN_COLOR }}
            >
              Dispense Medications
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PharmacyPage() {
  const [activeTab, setActiveTab] = useState<Tab>('prescriptions');

  /* Prescriptions State */
  const [prescriptions, setPrescriptions] = useState<IPrescription[]>([]);
  const [prescriptionsLoading, setPrescriptionsLoading] = useState(true);
  const [prescriptionSearch, setPrescriptionSearch] = useState('');
  const [prescriptionStatusFilter, setPrescriptionStatusFilter] = useState<string>('ALL');
  const [selectedPrescription, setSelectedPrescription] = useState<IPrescription | null>(null);

  /* Inventory State */
  const [inventory, setInventory] = useState<PharmacyInventoryItem[]>([]);
  const [inventoryLoading, setInventoryLoading] = useState(true);
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryCategoryFilter, setInventoryCategoryFilter] = useState<string>('ALL');

  /* Dispenses State */
  const [dispenses, setDispenses] = useState<IDispenseRecord[]>([]);
  const [dispensesLoading, setDispensesLoading] = useState(true);

  /* Formulary State */
  const [formulary, setFormulary] = useState<IFormularyEntry[]>([]);
  const [formularyLoading, setFormularyLoading] = useState(true);

  /* Error and Global State */
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  /* Modal States */
  const [showAddInventoryModal, setShowAddInventoryModal] = useState(false);
  const [showDispenseModal, setShowDispenseModal] = useState(false);
  const [dispensePrescription, setDispensePrescription] = useState<IPrescription | null>(null);

  function extractArray<T>(res: any): T[] {
    if (!res) return [];
    if (Array.isArray(res)) return res;
    if (Array.isArray(res.data)) return res.data;
    if (Array.isArray(res.prescriptions)) return res.prescriptions;
    if (Array.isArray(res.inventory)) return res.inventory;
    if (Array.isArray(res.items)) return res.items;
    if (Array.isArray(res.records)) return res.records;
    if (Array.isArray(res.dispenses)) return res.dispenses;
    if (Array.isArray(res.formulary)) return res.formulary;
    if (Array.isArray(res.data?.prescriptions)) return res.data.prescriptions;
    if (Array.isArray(res.data?.inventory)) return res.data.inventory;
    if (Array.isArray(res.data?.items)) return res.data.items;
    if (Array.isArray(res.data?.records)) return res.data.records;
    if (Array.isArray(res.data?.dispenses)) return res.data.dispenses;
    if (Array.isArray(res.data?.formulary)) return res.data.formulary;
    return [];
  }

  /* FETCH ALL DATA */
  const fetchPrescriptions = useCallback(async () => {
    setPrescriptionsLoading(true);
    try {
      const data = await apiRequest<any>('/pharmacy/prescriptions');
      setPrescriptions(extractArray<IPrescription>(data));
    } catch (err: any) {
      setGlobalError(err.message || 'Failed to load prescriptions');
      setPrescriptions([]);
    } finally {
      setPrescriptionsLoading(false);
    }
  }, []);

  const fetchInventory = useCallback(async () => {
    setInventoryLoading(true);
    try {
      const data = await apiRequest<any>('/pharmacy/inventory');
      setInventory(extractArray<PharmacyInventoryItem>(data));
    } catch (err: any) {
      setGlobalError(err.message || 'Failed to load inventory');
      setInventory([]);
    } finally {
      setInventoryLoading(false);
    }
  }, []);

  const fetchDispenses = useCallback(async () => {
    setDispensesLoading(true);
    try {
      let data: any;
      try {
        data = await apiRequest<any>('/pharmacy/dispenses');
      } catch {
        data = await apiRequest<any>('/pharmacy/dispense');
      }
      setDispenses(extractArray<IDispenseRecord>(data));
    } catch (err: any) {
      setGlobalError(err.message || 'Failed to load dispense records');
      setDispenses([]);
    } finally {
      setDispensesLoading(false);
    }
  }, []);

  const fetchFormulary = useCallback(async () => {
    setFormularyLoading(true);
    try {
      const data = await apiRequest<any>('/pharmacy/formulary');
      setFormulary(extractArray<IFormularyEntry>(data));
    } catch (err: any) {
      setGlobalError(err.message || 'Failed to load formulary');
      setFormulary([]);
    } finally {
      setFormularyLoading(false);
    }
  }, []);

  const fetchAll = useCallback(() => {
    fetchPrescriptions();
    fetchInventory();
    fetchDispenses();
    fetchFormulary();
  }, [fetchPrescriptions, fetchInventory, fetchDispenses, fetchFormulary]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  /* FILTERED PRESCRIPTIONS */
  const safePrescriptions = useMemo(
    () => (Array.isArray(prescriptions) ? prescriptions : []),
    [prescriptions]
  );
  const safeInventory = useMemo(
    () => (Array.isArray(inventory) ? inventory : []),
    [inventory]
  );
  const safeDispenses = useMemo(
    () => (Array.isArray(dispenses) ? dispenses : []),
    [dispenses]
  );
  const safeFormulary = useMemo(
    () => (Array.isArray(formulary) ? formulary : []),
    [formulary]
  );

  const filteredPrescriptions = useMemo(() => {
    return safePrescriptions.filter((p) => {
      const pName = getPatientName(p.patientId).toLowerCase();
      const pMrn = getPatientMrn(p.patientId).toLowerCase();
      const docName = getPrescriberName(p.prescriberId, p.prescriberName).toLowerCase();
      const query = prescriptionSearch.trim().toLowerCase();

      const matchesSearch =
        !query || pName.includes(query) || pMrn.includes(query) || docName.includes(query) || (p._id && p._id.toLowerCase().includes(query));
      const matchesStatus =
        prescriptionStatusFilter === 'ALL' || p.status === prescriptionStatusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [safePrescriptions, prescriptionSearch, prescriptionStatusFilter]);

  /* FILTERED INVENTORY */
  const filteredInventory = useMemo(() => {
    return safeInventory.filter((item) => {
      const name = (item.name || item.itemName || '').toLowerCase();
      const generic = (item.genericName || '').toLowerCase();
      const sku = (item.batchNumber || item.gtin || item.sku || '').toLowerCase();
      const query = inventorySearch.trim().toLowerCase();

      const matchesSearch = !query || name.includes(query) || generic.includes(query) || sku.includes(query);
      const matchesCategory =
        inventoryCategoryFilter === 'ALL' || item.category === inventoryCategoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [safeInventory, inventorySearch, inventoryCategoryFilter]);

  /* DYNAMIC METRICS FROM REAL DATA */
  const stats = useMemo(() => {
    const totalPrescriptions = safePrescriptions.length;
    const approvedCount = safePrescriptions.filter(
      (p) => p.status === PrescriptionStatus.APPROVED
    ).length;
    const dispensesCount = safeDispenses.length;
    const lowStockCount = safeInventory.filter(
      (item) => (item.quantityInStock || 0) <= (item.reorderLevel || 10)
    ).length;

    return {
      totalPrescriptions,
      approvedCount,
      dispensesCount,
      lowStockCount,
    };
  }, [safePrescriptions, safeDispenses, safeInventory]);

  /* REAL SPARKLINE TRENDS FROM TIMESTAMPS */
  const sparklineTrend = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const counts: Record<string, number> = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };
    safePrescriptions.forEach((p) => {
      const ts = p.createdAt || p.requestedAt;
      if (ts) {
        const dayName = days[new Date(ts).getDay()];
        counts[dayName] = (counts[dayName] || 0) + 1;
      }
    });
    return days.map((day) => ({ name: day, val: counts[day] }));
  }, [safePrescriptions]);

  /* REAL BAR CHART DATA FOR PRESCRIPTIONS WORKLOAD */
  const statusChartData = useMemo(() => {
    const received = safePrescriptions.filter((p) => p.status === PrescriptionStatus.RECEIVED).length;
    const review = safePrescriptions.filter((p) => p.status === PrescriptionStatus.UNDER_REVIEW).length;
    const approved = safePrescriptions.filter((p) => p.status === PrescriptionStatus.APPROVED).length;
    const dispensed = safePrescriptions.filter((p) => p.status === PrescriptionStatus.DISPENSED).length;
    const rejected = safePrescriptions.filter((p) => p.status === PrescriptionStatus.REJECTED).length;

    return [
      { name: 'Received', count: received, color: '#3b82f6' },
      { name: 'Under Review', count: review, color: '#f59e0b' },
      { name: 'Approved', count: approved, color: MAIN_COLOR },
      { name: 'Dispensed', count: dispensed, color: '#0ea5e9' },
      { name: 'Rejected', count: rejected, color: '#f87171' },
    ];
  }, [safePrescriptions]);

  /* REAL DONUT DATA FOR DRUG CATEGORIES */
  const categoryDonutData = useMemo(() => {
    const counts: Record<string, number> = {};
    safeInventory.forEach((item) => {
      const cat = item.category ? item.category.replaceAll('_', ' ') : 'General';
      counts[cat] = (counts[cat] || 0) + 1;
    });

    const colors = [MAIN_COLOR, '#3b82f6', '#f59e0b', '#a855f7', '#0ea5e9', '#f87171'];
    return Object.entries(counts).map(([name, value], idx) => ({
      name,
      value,
      color: colors[idx % colors.length],
    }));
  }, [safeInventory]);

  return (
    <div className="space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      {/* Global Alerts */}
      {globalError && (
        <div className="p-4 rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="font-medium">{globalError}</span>
          </div>
          <button onClick={() => setGlobalError(null)} className="p-1 rounded-lg hover:bg-rose-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {actionSuccess && (
        <div className="p-4 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-bold">{actionSuccess}</span>
          </div>
          <button onClick={() => setActionSuccess(null)} className="p-1 rounded-lg hover:bg-emerald-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Header Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 px-1">
        <span>Home</span>
        <span className="text-slate-300">❯</span>
        <span className="text-slate-800 font-extrabold">Pharmacy & Dispensary Hub</span>
      </div>

      {/* Title & Top Control Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-1">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black tracking-tight text-[#0a1a30]">
              Pharmacy & Dispensary Hub
            </h1>
            <span
              className="text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider text-white shadow-sm"
              style={{ backgroundColor: MAIN_COLOR }}
            >
              Dispensary Suite
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Manage electronic prescriptions, drug inventory stock, eMAR sign-offs, and hospital formulary.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchAll}
            className="p-3 bg-white rounded-full border border-slate-200/80 text-slate-600 hover:text-[#0a1a30] hover:shadow-sm transition active:scale-95"
            title="Refresh Pharmacy Data"
          >
            <RefreshCw className={`w-4 h-4 ${prescriptionsLoading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setShowAddInventoryModal(true)}
            className="px-6 py-3 bg-white border border-slate-200 rounded-full text-slate-700 text-xs font-bold hover:bg-slate-50 shadow-sm transition active:scale-95 flex items-center gap-2"
          >
            <Plus className="w-4 h-4 text-[#7fc453]" />
            <span>Add Stock Item</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metric Cards (Overview Style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Prescriptions Queue */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-rose-50 text-rose-500 shadow-sm">
              <Pill className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Prescriptions Queue
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {prescriptionsLoading ? '...' : stats.totalPrescriptions}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorRx" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorRx)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 2: Approved Prescriptions */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-emerald-50 text-[#7fc453] shadow-sm">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Approved & Ready
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {prescriptionsLoading ? '...' : stats.approvedCount}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorApprRx" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorApprRx)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 3: Dispensed Audit Records */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-blue-50 text-blue-500 shadow-sm">
              <PackageCheck className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Dispensed Records
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {dispensesLoading ? '...' : stats.dispensesCount}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorDisp" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorDisp)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 4: Low Stock Inventory Alerts */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-amber-50 text-amber-500 shadow-sm">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Low Stock Alerts
            </p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">
              {inventoryLoading ? '...' : stats.lowStockCount}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorLowStock" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorLowStock)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Prescription Workload Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Pharmacy Prescription Workload
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Prescription status progression from intake to dispensing
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#7fc453]" />
              <span className="text-xs font-bold text-slate-600">Active Queue</span>
            </div>
          </div>

          <div className="h-64 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                  {statusChartData.map((entry, index) => (
                    <Cell key={`pharmacy-bar-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 1 Col: Drug Category Distribution Donut */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Drug Category Stock
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Antibiotics, Analgesics, Cardiac & Respiratory
              </p>
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer" />
          </div>

          <div className="h-52 w-full relative my-3 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDonutData.length ? categoryDonutData : [{ name: 'Analgesics', value: 1, color: MAIN_COLOR }]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryDonutData.map((entry, index) => (
                    <Cell key={`pharm-cat-${index}`} fill={entry.color} />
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
                {inventory.length}
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Drugs
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            {categoryDonutData.slice(0, 4).map((item) => (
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
          { id: 'prescriptions', label: 'Prescriptions Queue', icon: Pill },
          { id: 'inventory', label: 'Drug Inventory & Stock', icon: Barcode },
          { id: 'dispenses', label: 'Dispense Audit Records', icon: PackageCheck },
          { id: 'formulary', label: 'Hospital Formulary', icon: FileCheck2 },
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

      {/* TAB 1: PRESCRIPTIONS QUEUE */}
      {activeTab === 'prescriptions' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
          {/* Table Header Controls */}
          <div className="p-6 border-b border-slate-100 flex flex-col xl:flex-row items-center justify-between gap-4 bg-slate-50/40">
            <div className="relative w-full xl:w-96">
              <Search className="w-4 h-4 absolute left-4 top-3.5 text-slate-400" />
              <input
                type="text"
                value={prescriptionSearch}
                onChange={(e) => setPrescriptionSearch(e.target.value)}
                placeholder="Search patient, MRN, prescriber, prescription ID..."
                className="w-full pl-11 pr-4 py-3 text-xs rounded-full border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
              <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 shadow-sm">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <span>Status:</span>
                <select
                  value={prescriptionStatusFilter}
                  onChange={(e) => setPrescriptionStatusFilter(e.target.value)}
                  className="bg-transparent focus:outline-none cursor-pointer font-bold text-[#0a1a30]"
                >
                  <option value="ALL">All Statuses</option>
                  <option value={PrescriptionStatus.RECEIVED}>Received</option>
                  <option value={PrescriptionStatus.UNDER_REVIEW}>Under Review</option>
                  <option value={PrescriptionStatus.APPROVED}>Approved</option>
                  <option value={PrescriptionStatus.DISPENSED}>Dispensed</option>
                  <option value={PrescriptionStatus.REJECTED}>Rejected</option>
                </select>
              </div>
            </div>
          </div>

          {/* Prescriptions Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-4 px-6">Patient</th>
                  <th className="py-4 px-6">Medications</th>
                  <th className="py-4 px-6">Prescriber</th>
                  <th className="py-4 px-6">Requested Date</th>
                  <th className="py-4 px-6">Screening</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {prescriptionsLoading ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center">
                      <Loader2 className="w-8 h-8 text-[#7fc453] animate-spin mx-auto mb-2" />
                      <p className="text-xs font-bold text-slate-400">Loading prescription queue...</p>
                    </td>
                  </tr>
                ) : filteredPrescriptions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center">
                      <Pill className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-sm font-bold text-slate-700">No prescriptions found</p>
                      <p className="text-xs text-slate-400 mt-0.5 font-medium">Try adjusting your filters or search query.</p>
                    </td>
                  </tr>
                ) : (
                  filteredPrescriptions.map((p) => {
                    const pName = getPatientName(p.patientId);
                    const mrn = getPatientMrn(p.patientId);
                    const prescriber = getPrescriberName(p.prescriberId, p.prescriberName);

                    return (
                      <tr key={p._id} className="hover:bg-slate-50/70 transition-all duration-150">
                        <td className="py-4 px-6 font-bold text-[#0a1a30]">
                          <p className="font-extrabold text-sm">{pName}</p>
                          <p className="text-[11px] font-mono text-slate-400 mt-0.5">MRN: {mrn}</p>
                        </td>

                        <td className="py-4 px-6 max-w-[240px]">
                          <p className="font-extrabold text-[#7fc453]">
                            {p.medications?.[0]?.medicationName || 'Medication'}
                            {p.medications.length > 1 ? ` (+${p.medications.length - 1} more)` : ''}
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                            {p.medications?.[0]?.dosage || ''} {p.medications?.[0]?.frequency || ''}
                          </p>
                        </td>

                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#7fc453] flex items-center justify-center">
                              <Stethoscope className="w-4 h-4" />
                            </div>
                            <span className="font-bold text-slate-800">{prescriber}</span>
                          </div>
                        </td>

                        <td className="py-4 px-6 text-slate-500 font-medium">
                          {formatDateTime(p.requestedAt || p.createdAt)}
                        </td>

                        <td className="py-4 px-6">
                          <StatusBadge status={p.screeningStatus} />
                        </td>

                        <td className="py-4 px-6">
                          <StatusBadge status={p.status} />
                        </td>

                        <td className="py-4 px-6 text-right space-x-2">
                          <button
                            onClick={() => setSelectedPrescription(p)}
                            className="px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
                          >
                            Review
                          </button>

                          {(p.status === PrescriptionStatus.APPROVED || p.status === PrescriptionStatus.PARTIALLY_DISPENSED) && (
                            <button
                              onClick={() => {
                                setDispensePrescription(p);
                                setShowDispenseModal(true);
                              }}
                              className="px-4 py-2 rounded-full bg-[#7fc453] text-white text-xs font-black shadow-md shadow-[#7fc453]/25 hover:bg-[#72b347] transition"
                            >
                              Dispense
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: DRUG INVENTORY & STOCK */}
      {activeTab === 'inventory' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Pharmacy Drug Stock & Inventory Management
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Track unit costs, quantities in stock, reorder thresholds, and barcodes
              </p>
            </div>
            <button
              onClick={() => setShowAddInventoryModal(true)}
              className="px-6 py-3 bg-[#7fc453] text-white text-xs font-black rounded-full shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Stock Item
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-96">
              <Search className="w-4 h-4 absolute left-4 top-3.5 text-slate-400" />
              <input
                type="text"
                value={inventorySearch}
                onChange={(e) => setInventorySearch(e.target.value)}
                placeholder="Search drug name, generic, SKU, barcode..."
                className="w-full pl-11 pr-4 py-3 text-xs rounded-full border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm"
              />
            </div>

            <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 shadow-sm">
              <span>Category:</span>
              <select
                value={inventoryCategoryFilter}
                onChange={(e) => setInventoryCategoryFilter(e.target.value)}
                className="bg-transparent focus:outline-none cursor-pointer font-bold text-[#0a1a30]"
              >
                <option value="ALL">All Categories</option>
                {Object.values(DrugCategory).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.replaceAll('_', ' ')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[950px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-4 px-6">Drug Name</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Quantity in Stock</th>
                  <th className="py-4 px-6">Selling Price</th>
                  <th className="py-4 px-6">Reorder Threshold</th>
                  <th className="py-4 px-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {inventoryLoading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      Loading drug inventory stock...
                    </td>
                  </tr>
                ) : filteredInventory.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      No drug inventory items found.
                    </td>
                  </tr>
                ) : (
                  filteredInventory.map((item) => {
                    const isLow = (item.quantityInStock || 0) <= (item.reorderLevel || 10);

                    return (
                      <tr key={item._id} className="hover:bg-slate-50/70 transition">
                        <td className="py-4 px-6 font-bold text-[#0a1a30]">
                          <p className="font-extrabold text-sm">{item.name || item.itemName}</p>
                          <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                            Batch: {item.batchNumber || item.gtin || item.sku || 'N/A'} {item.genericName ? `• ${item.genericName}` : ''}
                          </p>
                        </td>

                        <td className="py-4 px-6 font-extrabold text-[#7fc453]">
                          {item.category?.replaceAll('_', ' ') || 'General'}
                        </td>

                        <td className="py-4 px-6 font-black text-[#0a1a30]">
                          {item.quantityInStock} {item.unitOfMeasure || 'Units'}
                        </td>

                        <td className="py-4 px-6 font-black text-emerald-700">
                          {formatMoney(item.unitPrice || item.unitSellingPrice)}
                        </td>

                        <td className="py-4 px-6 text-slate-500 font-bold">
                          {item.reorderLevel || 10} units
                        </td>

                        <td className="py-4 px-6 text-right">
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase border ${
                              isLow
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}
                          >
                            {isLow ? 'Low Stock' : 'In Stock'}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: DISPENSE AUDIT RECORDS */}
      {activeTab === 'dispenses' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Dispense Audit Log & Verification Records
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Pharmacist dispense logs, barcode scan verifications, and eMAR references
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[950px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-4 px-6">Dispense Record ID</th>
                  <th className="py-4 px-6">Patient</th>
                  <th className="py-4 px-6">Dispensed Items</th>
                  <th className="py-4 px-6">Dispensed At</th>
                  <th className="py-4 px-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {dispensesLoading ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400">
                      Loading dispense records...
                    </td>
                  </tr>
                ) : dispenses.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400">
                      No pharmacy dispense records logged yet.
                    </td>
                  </tr>
                ) : (
                  dispenses.map((d) => (
                    <tr key={d._id} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 px-6 font-mono font-extrabold text-[#7fc453]">
                        {d._id}
                      </td>
                      <td className="py-4 px-6 font-bold text-[#0a1a30]">
                        {getPatientName(d.patientId)}
                      </td>
                      <td className="py-4 px-6 text-slate-600 font-bold">
                        {d.items?.length || 0} item(s) dispensed
                      </td>
                      <td className="py-4 px-6 text-slate-500">
                        {formatDateTime(d.createdAt || d.updatedAt)}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <StatusBadge status={d.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: HOSPITAL FORMULARY */}
      {activeTab === 'formulary' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Hospital Approved Drug Formulary
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Approved therapeutic medication list and clinical department guidelines
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-4 px-6">Medication Name</th>
                  <th className="py-4 px-6">Generic Name</th>
                  <th className="py-4 px-6">Department</th>
                  <th className="py-4 px-6 text-right">Formulary Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {formularyLoading ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-slate-400">
                      Loading hospital formulary...
                    </td>
                  </tr>
                ) : formulary.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-slate-400">
                      No formulary entries configured.
                    </td>
                  </tr>
                ) : (
                  formulary.map((f) => (
                    <tr key={f._id} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 px-6 font-bold text-[#0a1a30]">{f.medicationName}</td>
                      <td className="py-4 px-6 text-slate-500 font-medium">{f.genericName || '—'}</td>
                      <td className="py-4 px-6 text-slate-600 font-bold">{f.department || 'General'}</td>
                      <td className="py-4 px-6 text-right">
                        <StatusBadge status={f.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PRESCRIPTION REVIEW DRAWER */}
      {selectedPrescription && (
        <PrescriptionDetails
          prescription={selectedPrescription}
          onClose={() => setSelectedPrescription(null)}
          onScreen={async () => {
            try {
              const updated = await apiRequest<IPrescription>(
                `/pharmacy/prescriptions/${selectedPrescription._id}/screen`,
                { method: 'POST' }
              );
              setSelectedPrescription(updated);
              fetchPrescriptions();
            } catch (err: any) {
              setGlobalError(err.message);
            }
          }}
          onApprove={async () => {
            try {
              const updated = await apiRequest<IPrescription>(
                `/pharmacy/prescriptions/${selectedPrescription._id}/approve`,
                { method: 'POST' }
              );
              setSelectedPrescription(updated);
              fetchPrescriptions();
            } catch (err: any) {
              setGlobalError(err.message);
            }
          }}
          onDispense={() => {
            setDispensePrescription(selectedPrescription);
            setSelectedPrescription(null);
            setShowDispenseModal(true);
          }}
          screening={false}
          approving={false}
        />
      )}
    </div>
  );
}
