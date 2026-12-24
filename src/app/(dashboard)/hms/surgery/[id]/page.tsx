'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { StaffApiService } from '@/services/staff.service';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileCheck2,
  Hospital,
  Loader2,
  Plus,
  ShieldAlert,
  Stethoscope,
  UserRound,
  Users,
  X,
  Check,
  Zap,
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

const MAIN_COLOR = '#7fc453';
const SECONDARY_COLOR = '#0a1a30';

enum SurgeryStatus {
  SCHEDULED = 'SCHEDULED',
  PRE_OP_PREPARATION = 'PRE_OP_PREPARATION',
  IN_PROGRESS = 'IN_PROGRESS',
  RECOVERY = 'RECOVERY',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  POSTPONED = 'POSTPONED',
}

enum UrgencyLevel {
  ELECTIVE = 'ELECTIVE',
  URGENT = 'URGENT',
  EMERGENCY = 'EMERGENCY',
}

enum AnesthesiaType {
  GENERAL = 'GENERAL',
  REGIONAL = 'REGIONAL',
  LOCAL = 'LOCAL',
  SPINAL = 'SPINAL',
  EPIDURAL = 'EPIDURAL',
  SEDATION = 'SEDATION',
  COMBINED = 'COMBINED',
}

enum SurgicalRole {
  PRIMARY_SURGEON = 'PRIMARY_SURGEON',
  ASSISTING_SURGEON = 'ASSISTING_SURGEON',
  ANAESTHETIST = 'ANAESTHETIST',
  SCRUB_NURSE = 'SCRUB_NURSE',
  CIRCULATING_NURSE = 'CIRCULATING_NURSE',
  THEATRE_TECHNICIAN = 'THEATRE_TECHNICIAN',
}

interface Patient {
  _id?: string;
  firstName?: string;
  lastName?: string;
  mrn?: string;
  gender?: string;
  dateOfBirth?: string;
}

interface Staff {
  _id?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  department?: string;
  isActive?: boolean;
}

type IdRef =
  | string
  | {
      $oid?: string;
      _id?: string | { $oid?: string };
      id?: string | { $oid?: string };
    };

type StaffRef = Staff | IdRef;

interface SurgicalTeamMember {
  userId: StaffRef;
  role: SurgicalRole | string;
  credentialVerified?: boolean;
  notes?: string;
}

interface PreOpAssessment {
  asaClassification?: string;
  mallampatiScore?: string;
  vteRiskScore?: string;
  infectionScreeningNotes?: string;
  pregnancyStatus?: string;
  preOpVitals?: {
    bpSystolic?: number;
    bpDiastolic?: number;
    heartRate?: number;
    tempCelsius?: number;
    spO2?: number;
  };
  clearedForSurgery?: boolean;
  clearedAt?: string;
  clearedBy?: Staff | string;
}

interface Consent {
  procedureConsent?: boolean;
  anesthesiaConsent?: boolean;
  bloodTransfusionConsent?: boolean;
  highRiskConsent?: boolean;
  signedByPatient?: boolean;
  witnessName?: string;
  digitalSignatureUrl?: string;
  signedAt?: string;
}

interface EquipmentItem {
  itemName: string;
  sterileStatus: string;
  maintenanceOk: boolean;
  notes?: string;
}

interface ConsumableItem {
  itemName: string;
  quantityUsed: number;
  unitCost?: number;
  lotNumber?: string;
}

interface VitalsLog {
  timestamp: string;
  bpSystolic?: number;
  bpDiastolic?: number;
  heartRate?: number;
  spO2?: number;
  respRate?: number;
  tempCelsius?: number;
  etCO2?: number;
  ecgRhythm?: string;
  notes?: string;
}

interface WHOStage {
  completed?: boolean;
  completedAt?: string;
  completedBy?: Staff | string;
  [key: string]: any;
}

interface IntraopDocs {
  incisionTime?: string;
  closureTime?: string;
  operativeDiagnosis?: string;
  postOperativeDiagnosis?: string;
  surgicalFindings?: string;
  techniqueNotes?: string;
  eblMl?: number;
  fluidsAdministeredMl?: number;
  bloodProductsAdministered?: string;
  drainsInserted?: string;
  implantsUsed?: string;
  specimensCollected?: string;
  complications?: string;
}

interface SurgeryCase {
  _id: string;
  patientId: Patient | string;
  leadSurgeonId: StaffRef;
  theatreId: string;
  procedureName: string;
  icdCode?: string;
  urgency: UrgencyLevel;
  status: SurgeryStatus;
  scheduledStartTime: string;
  scheduledEndTime: string;
  actualStartTime?: string;
  actualEndTime?: string;
  anesthesiaType: AnesthesiaType;
  surgicalTeam?: SurgicalTeamMember[];
  preOpAssessment?: PreOpAssessment;
  consent?: Consent;
  equipmentChecklist?: EquipmentItem[];
  consumablesUsed?: ConsumableItem[];
  whoChecklist?: {
    signIn?: WHOStage;
    timeOut?: WHOStage;
    signOut?: WHOStage;
  };
  vitalsTimeline?: VitalsLog[];
  intraopDocs?: IntraopDocs;
  anesthesiaNotes?: string;
  postOpNotes?: string;
  cancellationReason?: string;
}

type Tab =
  | 'overview'
  | 'pre-op'
  | 'consent'
  | 'team'
  | 'who'
  | 'equipment'
  | 'intraoperative'
  | 'anaesthesia'
  | 'post-op';

const statusConfig: Record<
  SurgeryStatus,
  { label: string; className: string }
> = {
  [SurgeryStatus.SCHEDULED]: {
    label: 'Scheduled',
    className: 'bg-blue-50 text-blue-700 border border-blue-200/60',
  },
  [SurgeryStatus.PRE_OP_PREPARATION]: {
    label: 'Pre-Op',
    className: 'bg-amber-50 text-amber-700 border border-amber-200/60',
  },
  [SurgeryStatus.IN_PROGRESS]: {
    label: 'In Progress',
    className: 'bg-purple-50 text-purple-700 border border-purple-200/60',
  },
  [SurgeryStatus.RECOVERY]: {
    label: 'Recovery',
    className: 'bg-cyan-50 text-cyan-700 border border-cyan-200/60',
  },
  [SurgeryStatus.COMPLETED]: {
    label: 'Completed',
    className: 'bg-emerald-50 text-emerald-700 border border-emerald-200/60',
  },
  [SurgeryStatus.CANCELLED]: {
    label: 'Cancelled',
    className: 'bg-rose-50 text-rose-700 border border-rose-200/60',
  },
  [SurgeryStatus.POSTPONED]: {
    label: 'Postponed',
    className: 'bg-slate-100 text-slate-600 border border-slate-200/60',
  },
};

const urgencyConfig: Record<
  UrgencyLevel,
  { label: string; className: string }
> = {
  [UrgencyLevel.ELECTIVE]: {
    label: 'Elective',
    className: 'bg-slate-100 text-slate-600 border border-slate-200/60',
  },
  [UrgencyLevel.URGENT]: {
    label: 'Urgent',
    className: 'bg-orange-50 text-orange-700 border border-orange-200/60',
  },
  [UrgencyLevel.EMERGENCY]: {
    label: 'Emergency',
    className: 'bg-rose-50 text-rose-700 border border-rose-200/60',
  },
};

const roleLabels: Record<string, string> = {
  [SurgicalRole.PRIMARY_SURGEON]: 'Lead Surgeon',
  [SurgicalRole.ASSISTING_SURGEON]: 'Assistant Surgeon',
  [SurgicalRole.ANAESTHETIST]: 'Anaesthetist',
  [SurgicalRole.SCRUB_NURSE]: 'Scrub Nurse',
  [SurgicalRole.CIRCULATING_NURSE]: 'Circulating Nurse',
  [SurgicalRole.THEATRE_TECHNICIAN]: 'Theatre Technician',
};

const getStaffDisplayName = (person?: Staff | null) => {
  if (!person) return 'Assigned Staff';
  const fullName = `${person.firstName || ''} ${person.lastName || ''}`.trim();
  return fullName || 'Assigned Staff';
};

const normalizeObjectId = (value?: string): string | undefined => {
  if (!value) return undefined;

  const trimmed = value.trim();
  const raw =
    trimmed.match(/ObjectId\(\s*['\"]?([0-9a-fA-F]{24})['\"]?\s*\)/)?.[1] ||
    trimmed.match(/^([0-9a-fA-F]{24})$/)?.[1] ||
    trimmed.match(/([0-9a-fA-F]{24})/)?.[1];

  return raw ? raw.toLowerCase() : undefined;
};

const extractRefId = (value: unknown): string | undefined => {
  if (!value) return undefined;

  if (typeof value === 'string') {
    return normalizeObjectId(value);
  }

  if (typeof value === 'number') {
    return String(value);
  }

  if (typeof value === 'object') {
    const record = value as Record<string, unknown> & {
      toHexString?: () => string;
      toString?: () => string;
    };

    if (typeof record.$oid === 'string') {
      return normalizeObjectId(record.$oid);
    }

    if (typeof record.toHexString === 'function') {
      const hex = record.toHexString();
      const normalized = normalizeObjectId(hex);
      if (normalized) return normalized;
    }

    const nestedId = record._id ?? record.id;
    const nestedRef = extractRefId(nestedId);
    if (nestedRef) return nestedRef;

    const rawString =
      typeof record.toString === 'function' ? record.toString() : '';
    const normalizedString = normalizeObjectId(rawString);
    if (normalizedString) {
      return normalizedString;
    }
  }

  return undefined;
};

const resolveStaffMember = (
  value: StaffRef | undefined,
  staffList: Staff[]
): Staff | undefined => {
  if (!value) return undefined;

  const valueId = extractRefId(value);

  if (valueId && staffList.length > 0) {
    const match = staffList.find(
      (candidate) => extractRefId(candidate._id) === valueId
    );
    if (match) return match;
  }

  if (typeof value === 'object' && value !== null) {
    const person = value as Staff;
    if (person.firstName || person.lastName) {
      return person;
    }
  }

  return undefined;
};

const inputClass =
  'w-full px-4 py-3 text-xs rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm';

type VitalsFormState = Record<string, string> & {
  bpSystolic: string;
  bpDiastolic: string;
  heartRate: string;
  spO2: string;
  respRate: string;
  tempCelsius: string;
  etCO2: string;
  ecgRhythm: string;
  notes: string;
};

export default function SurgeryCaseDetailsPage() {
  const router = useRouter();
  const params = useParams();

  const caseId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [surgeryCase, setSurgeryCase] = useState<SurgeryCase | null>(null);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [actionLoading, setActionLoading] = useState(false);

  // Form states
  const [preOpForm, setPreOpForm] = useState<PreOpAssessment>({});
  const [consentForm, setConsentForm] = useState<Consent>({});
  const [whoForm, setWhoForm] = useState<Record<string, any>>({});
  const [vitalsForm, setVitalsForm] = useState<VitalsFormState>({
    bpSystolic: '',
    bpDiastolic: '',
    heartRate: '',
    spO2: '',
    respRate: '',
    tempCelsius: '',
    etCO2: '',
    ecgRhythm: '',
    notes: '',
  });

  const [intraopForm, setIntraopForm] = useState<IntraopDocs>({});
  const [equipment, setEquipment] = useState<EquipmentItem[]>([]);
  const [consumables, setConsumables] = useState<ConsumableItem[]>([]);
  const [anaesthesiaNotes, setAnaesthesiaNotes] = useState('');
  const [postOpNotes, setPostOpNotes] = useState('');

  // Lock states for saved sections
  const [preOpSaved, setPreOpSaved] = useState(false);
  const [consentSaved, setConsentSaved] = useState(false);
  const [whoSaved, setWhoSaved] = useState<Record<string, boolean>>({});
  const [equipmentSaved, setEquipmentSaved] = useState(false);
  const [intraopSaved, setIntraopSaved] = useState(false);

  const fetchCase = useCallback(async () => {
    if (!caseId) return;

    setLoading(true);
    setActionError(null);

    try {
      const token = localStorage.getItem('token');

      const res = await fetch(`${API_BASE_URL}/surgery/${caseId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(json?.message || 'Failed to load surgical case.');
      }

      const data = json?.data || json;

      setSurgeryCase(data);
      setPreOpForm(data.preOpAssessment || {});
      setConsentForm(data.consent || {});
      setEquipment(data.equipmentChecklist || []);
      setConsumables(data.consumablesUsed || []);
      setIntraopForm(data.intraopDocs || {});
      setAnaesthesiaNotes(data.anesthesiaNotes || '');
      setPostOpNotes(data.postOpNotes || '');
    } catch (error: any) {
      console.error(error);
      setActionError(error?.message || 'Unable to load surgical case.');
      setSurgeryCase(null);
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  const fetchStaff = useCallback(async () => {
    try {
      const res = await StaffApiService.getStaff();
      setStaff(res.data || []);
    } catch (error) {
      console.error('Failed to load staff directory:', error);
      setStaff([]);
    }
  }, []);

  useEffect(() => {
    fetchCase();
    fetchStaff();
  }, [fetchCase, fetchStaff]);

  useEffect(() => {
    const fetchMissingReferencedStaff = async () => {
      if (!surgeryCase) return;

      const referencedIds = new Set<string>();

      const leadId = extractRefId(surgeryCase.leadSurgeonId);
      if (leadId) referencedIds.add(leadId);

      for (const member of surgeryCase.surgicalTeam || []) {
        const memberId = extractRefId(member.userId);
        if (memberId) referencedIds.add(memberId);
      }

      const knownIds = new Set(
        staff
          .map((person) => extractRefId(person._id))
          .filter((id): id is string => Boolean(id))
      );

      const missingIds = Array.from(referencedIds).filter(
        (id) => !knownIds.has(id)
      );

      if (!missingIds.length) return;

      const resolved = await Promise.all(
        missingIds.map((id) =>
          StaffApiService.getStaffById(id).catch(() => null)
        )
      );

      const found = resolved.filter(
        (person): person is NonNullable<typeof person> => Boolean(person)
      );

      if (!found.length) return;

      setStaff((prev) => {
        const byId = new Map<string, Staff>();

        for (const person of prev) {
          const id = extractRefId(person._id);
          if (id) byId.set(id, person);
        }

        for (const person of found) {
          const id = extractRefId(person._id);
          if (id) byId.set(id, person);
        }

        return Array.from(byId.values());
      });
    };

    fetchMissingReferencedStaff();
  }, [surgeryCase, staff]);

  const patient = useMemo(() => {
    if (!surgeryCase || !surgeryCase.patientId) return undefined;
    if (typeof surgeryCase.patientId === 'string') return undefined;
    return surgeryCase.patientId;
  }, [surgeryCase]);

  const leadSurgeon = useMemo(() => {
    if (!surgeryCase || !surgeryCase.leadSurgeonId) return undefined;
    if (typeof surgeryCase.leadSurgeonId === 'string') return undefined;
    const person = surgeryCase.leadSurgeonId as Staff;
    if (!person || (!person.firstName && !person.lastName)) return undefined;
    return person;
  }, [surgeryCase]);

  const patientName = patient
    ? `${patient.firstName || 'Unknown'} ${patient.lastName || 'Patient'}`
    : 'Patient';

  const resolvedLeadSurgeon =
    resolveStaffMember(surgeryCase?.leadSurgeonId, staff) || leadSurgeon;

  const surgeonName = resolvedLeadSurgeon
    ? `${resolvedLeadSurgeon.firstName || ''} ${resolvedLeadSurgeon.lastName || ''}`.trim() ||
      'Assigned Surgeon'
    : 'Assigned Surgeon';

  const request = async (url: string, options: RequestInit = {}) => {
    const token = localStorage.getItem('token');

    const res = await fetch(
      `${API_BASE_URL}${url.startsWith('/') ? url : `/${url}`}`,
      {
        ...options,
        headers: {
          ...(options.body ? { 'Content-Type': 'application/json' } : {}),
          Authorization: `Bearer ${token}`,
          ...(options.headers || {}),
        },
      }
    );

    const json = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(json?.message || 'Request failed.');
    }

    return json?.data || json;
  };

  const savePreOp = async () => {
    if (!surgeryCase) return;

    setActionLoading(true);
    setActionError(null);

    try {
      const updated = await request(`/surgery/${surgeryCase._id}/pre-op`, {
        method: 'PATCH',
        body: JSON.stringify(preOpForm),
      });

      setSurgeryCase(updated);
      setPreOpForm(updated.preOpAssessment || {});
      setPreOpSaved(true);
    } catch (error: any) {
      setActionError(error.message);
    } finally {
      setActionLoading(false);
    }
  };

  const saveConsent = async () => {
    if (!surgeryCase) return;

    setActionLoading(true);
    setActionError(null);

    try {
      const updated = await request(`/surgery/${surgeryCase._id}/consent`, {
        method: 'PATCH',
        body: JSON.stringify(consentForm),
      });

      setSurgeryCase(updated);
      setConsentForm(updated.consent || {});
      setConsentSaved(true);
    } catch (error: any) {
      setActionError(error.message);
    } finally {
      setActionLoading(false);
    }
  };

  const saveWHO = async (stage: 'signIn' | 'timeOut' | 'signOut') => {
    if (!surgeryCase) return;

    setActionLoading(true);
    setActionError(null);

    try {
      const updated = await request(
        `/surgery/${surgeryCase._id}/who-checklist`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            stage,
            data: whoForm,
          }),
        }
      );

      setSurgeryCase(updated);
      setWhoForm({});
      setWhoSaved((prev) => ({ ...prev, [stage]: true }));
    } catch (error: any) {
      setActionError(error.message);
    } finally {
      setActionLoading(false);
    }
  };

  const addVitals = async () => {
    if (!surgeryCase) return;

    setActionLoading(true);
    setActionError(null);

    try {
      const payload = Object.fromEntries(
        Object.entries(vitalsForm)
          .filter(([_, value]) => value !== '')
          .map(([key, value]) => [
            key,
            ['ecgRhythm', 'notes'].includes(key) ? value : Number(value),
          ])
      );

      const updated = await request(`/surgery/${surgeryCase._id}/vitals`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setSurgeryCase(updated);

      setVitalsForm({
        bpSystolic: '',
        bpDiastolic: '',
        heartRate: '',
        spO2: '',
        respRate: '',
        tempCelsius: '',
        etCO2: '',
        ecgRhythm: '',
        notes: '',
      });
    } catch (error: any) {
      setActionError(error.message);
    } finally {
      setActionLoading(false);
    }
  };

  const saveEquipmentAndConsumables = async () => {
    if (!surgeryCase) return;

    setActionLoading(true);
    setActionError(null);

    try {
      const updated = await request(
        `/surgery/${surgeryCase._id}/intraop-docs`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            ...intraopForm,
            equipmentChecklist: equipment,
            consumablesUsed: consumables,
          }),
        }
      );

      setSurgeryCase(updated);
      setEquipment(updated.equipmentChecklist || []);
      setConsumables(updated.consumablesUsed || []);
      setEquipmentSaved(true);
    } catch (error: any) {
      setActionError(error.message);
    } finally {
      setActionLoading(false);
    }
  };

  const saveIntraop = async () => {
    if (!surgeryCase) return;

    setActionLoading(true);
    setActionError(null);

    try {
      const updated = await request(
        `/surgery/${surgeryCase._id}/intraop-docs`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            ...intraopForm,
            equipmentChecklist: equipment,
            consumablesUsed: consumables,
          }),
        }
      );

      setSurgeryCase(updated);
      setIntraopForm(updated.intraopDocs || {});
      setIntraopSaved(true);
    } catch (error: any) {
      setActionError(error.message);
    } finally {
      setActionLoading(false);
    }
  };

  const startSurgery = async () => {
    if (!surgeryCase) return;

    if (
      surgeryCase.status === SurgeryStatus.IN_PROGRESS ||
      surgeryCase.status === SurgeryStatus.RECOVERY ||
      surgeryCase.status === SurgeryStatus.COMPLETED ||
      surgeryCase.status === SurgeryStatus.CANCELLED
    ) {
      return;
    }

    setActionLoading(true);
    setActionError(null);

    try {
      const updated = await request(`/surgery/${surgeryCase._id}/start`, {
        method: 'PATCH',
      });

      setSurgeryCase(updated);
    } catch (error: any) {
      setActionError(error.message);
    } finally {
      setActionLoading(false);
    }
  };

  const cancelCase = async () => {
    if (!surgeryCase) return;

    const reason = window.prompt(
      'Enter the reason for cancelling this surgical case:'
    );

    if (!reason?.trim()) return;

    setActionLoading(true);
    setActionError(null);

    try {
      const updated = await request(`/surgery/${surgeryCase._id}/cancel`, {
        method: 'PATCH',
        body: JSON.stringify({
          cancellationReason: reason.trim(),
        }),
      });

      setSurgeryCase(updated);
    } catch (error: any) {
      setActionError(error.message);
    } finally {
      setActionLoading(false);
    }
  };

  const completeSurgery = async () => {
    if (!surgeryCase) return;

    setActionLoading(true);
    setActionError(null);

    try {
      const updated = await request(`/surgery/${surgeryCase._id}/complete`, {
        method: 'PATCH',
        body: JSON.stringify({
          anesthesiaNotes: anaesthesiaNotes,
          postOpNotes,
          intraopDocs: {
            ...intraopForm,
            consumablesUsed: consumables,
            equipmentChecklist: equipment,
          },
        }),
      });

      setSurgeryCase(updated);
      setIntraopForm(updated.intraopDocs || {});
      setAnaesthesiaNotes(updated.anesthesiaNotes || '');
      setPostOpNotes(updated.postOpNotes || '');
    } catch (error: any) {
      setActionError(error.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-[#7fc453] animate-spin" />
          <p className="text-xs font-bold text-slate-500">
            Loading surgical case details...
          </p>
        </div>
      </div>
    );
  }

  if (!surgeryCase) {
    return (
      <div className="min-h-screen bg-slate-50/50 p-6 font-sans">
        <div className="max-w-4xl mx-auto space-y-4">
          <button
            onClick={() => router.push('/hms/surgery')}
            className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-[#0a1a30]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Surgery & OT Hub
          </button>

          <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-10 text-center">
            <AlertCircle className="w-10 h-10 text-rose-400 mx-auto mb-3" />
            <h2 className="text-lg font-black text-[#0a1a30]">
              Surgical Case Not Found
            </h2>
            <p className="text-xs text-slate-400 mt-1 font-medium">
              {actionError || 'Unable to load this surgical case record.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const status =
    statusConfig[surgeryCase.status] || statusConfig[SurgeryStatus.SCHEDULED];

  const urgency =
    urgencyConfig[surgeryCase.urgency] || urgencyConfig[UrgencyLevel.ELECTIVE];

  const whoCompleted = [
    surgeryCase.whoChecklist?.signIn?.completed,
    surgeryCase.whoChecklist?.timeOut?.completed,
    surgeryCase.whoChecklist?.signOut?.completed,
  ].filter(Boolean).length;

  const readinessItems = [
    {
      label: 'Pre-operative assessment',
      complete: surgeryCase.preOpAssessment?.clearedForSurgery === true,
    },
    {
      label: 'Surgical consent',
      complete:
        surgeryCase.consent?.procedureConsent === true &&
        surgeryCase.consent?.anesthesiaConsent === true &&
        surgeryCase.consent?.signedByPatient === true,
    },
    {
      label: 'WHO Sign In',
      complete: surgeryCase.whoChecklist?.signIn?.completed === true,
    },
    {
      label: 'WHO Time Out',
      complete: surgeryCase.whoChecklist?.timeOut?.completed === true,
    },
    {
      label: 'Equipment checklist',
      complete: !!surgeryCase.equipmentChecklist?.length,
    },
  ];

  const formatDate = (value?: string) =>
    value
      ? new Date(value).toLocaleDateString([], {
          weekday: 'short',
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : '--';

  const formatTime = (value?: string) =>
    value
      ? new Date(value).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })
      : '--';

  const getDuration = () => {
    const start = new Date(surgeryCase.scheduledStartTime).getTime();
    const end = new Date(surgeryCase.scheduledEndTime).getTime();

    const minutes = Math.round((end - start) / 60000);

    if (!Number.isFinite(minutes) || minutes <= 0) return '--';

    const hours = Math.floor(minutes / 60);
    const remaining = minutes % 60;

    return hours
      ? `${hours}h ${remaining ? `${remaining}m` : ''}`
      : `${remaining} min`;
  };

  return (
    <div className="space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      {/* Action Error Alert */}
      {actionError && (
        <div className="p-4 rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="font-medium">{actionError}</span>
          <button
            onClick={() => setActionError(null)}
            className="ml-auto p-1 rounded-lg hover:bg-rose-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Header & Breadcrumb */}
      <div className="flex items-center gap-3 px-1">
        <button
          onClick={() => router.push('/hms/surgery')}
          className="w-10 h-10 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-600 hover:text-white hover:bg-[#7fc453] transition"
          title="Back to Surgery Hub"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
          <span>Home</span>
          <span className="text-slate-300">❯</span>
          <span className="hover:underline cursor-pointer" onClick={() => router.push('/hms/surgery')}>Surgery & OT</span>
          <span className="text-slate-300">❯</span>
          <span className="text-slate-800 font-extrabold">Case Details</span>
        </div>
      </div>

      {/* Case Header Card */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <img
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
                patientName
              )}`}
              alt={patientName}
              className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200/60 shrink-0"
            />

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-black text-[#0a1a30]">
                  {surgeryCase.procedureName}
                </h1>

                <span
                  className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase ${urgency.className}`}
                >
                  {urgency.label}
                </span>

                <span
                  className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase ${status.className}`}
                >
                  {status.label}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-slate-400 font-medium">
                <span className="font-extrabold text-slate-700">
                  Patient: {patientName}
                </span>

                <span>
                  MRN:{' '}
                  <span className="font-mono text-slate-600 font-bold">
                    {patient?.mrn || 'N/A'}
                  </span>
                </span>

                <span>
                  Case ID:{' '}
                  <span className="font-mono text-slate-600 font-bold">
                    {surgeryCase._id}
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {surgeryCase.status !== SurgeryStatus.IN_PROGRESS && (
              <button
                type="button"
                disabled={
                  actionLoading ||
                  surgeryCase.status === SurgeryStatus.RECOVERY ||
                  surgeryCase.status === SurgeryStatus.COMPLETED ||
                  surgeryCase.status === SurgeryStatus.CANCELLED
                }
                onClick={startSurgery}
                className="px-6 py-3 text-white text-xs font-black rounded-full shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: MAIN_COLOR }}
              >
                {actionLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Activity className="w-4 h-4" />
                )}
                {surgeryCase.status === SurgeryStatus.RECOVERY
                  ? 'Surgery Ended'
                  : surgeryCase.status === SurgeryStatus.COMPLETED
                  ? 'Surgery Completed'
                  : surgeryCase.status === SurgeryStatus.CANCELLED
                  ? 'Surgery Cancelled'
                  : 'Start Surgery'}
              </button>
            )}

            {surgeryCase.status === SurgeryStatus.IN_PROGRESS && (
              <button
                disabled={actionLoading}
                onClick={completeSurgery}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-full shadow-lg shadow-emerald-600/30 transition active:scale-95 flex items-center gap-2 disabled:opacity-50"
              >
                {actionLoading && (
                  <Loader2 className="w-4 h-4 animate-spin" />
                )}
                Complete Surgery
              </button>
            )}

            {surgeryCase.status !== SurgeryStatus.COMPLETED &&
              surgeryCase.status !== SurgeryStatus.CANCELLED && (
                <button
                  disabled={actionLoading}
                  onClick={cancelCase}
                  className="px-5 py-3 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold rounded-full border border-rose-200/60 transition active:scale-95 flex items-center gap-2"
                >
                  <ShieldAlert className="w-4 h-4" />
                  Cancel Case
                </button>
              )}
          </div>
        </div>
      </div>

      {/* 6 Quick Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <InfoSummaryCard
          icon={<Hospital className="w-4 h-4" />}
          label="Theatre Room"
          value={surgeryCase.theatreId}
        />

        <InfoSummaryCard
          icon={<CalendarDays className="w-4 h-4" />}
          label="Date"
          value={formatDate(surgeryCase.scheduledStartTime)}
        />

        <InfoSummaryCard
          icon={<Clock3 className="w-4 h-4" />}
          label="Scheduled Time"
          value={`${formatTime(
            surgeryCase.scheduledStartTime
          )} — ${formatTime(surgeryCase.scheduledEndTime)}`}
        />

        <InfoSummaryCard
          icon={<Activity className="w-4 h-4" />}
          label="Est. Duration"
          value={getDuration()}
        />

        <InfoSummaryCard
          icon={<Stethoscope className="w-4 h-4" />}
          label="Lead Surgeon"
          value={surgeonName}
        />

        <InfoSummaryCard
          icon={<Zap className="w-4 h-4" />}
          label="Anaesthesia"
          value={formatLabel(surgeryCase.anesthesiaType)}
        />
      </div>

      {/* Tab Navigation & Content Container */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
        {/* Navigation Tabs */}
        <div className="overflow-x-auto border-b border-slate-100 bg-slate-50/40 p-2">
          <div className="flex items-center gap-1.5 min-w-max">
            {(
              [
                ['overview', 'Overview', Hospital],
                ['pre-op', 'Pre-Op Assessment', Activity],
                ['consent', 'Digital Consent', FileCheck2],
                ['team', 'Surgical Team', Users],
                ['who', 'WHO Checklist', CheckCircle2],
                ['equipment', 'Equipment & Consumables', Hospital],
                ['intraoperative', 'Intraoperative', Activity],
                ['anaesthesia', 'Anaesthesia Protocol', Activity],
                ['post-op', 'Post-Op Notes', CheckCircle2],
              ] as const
            ).map(([tab, label, Icon]) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2.5 rounded-full text-xs font-extrabold flex items-center gap-2 transition-all whitespace-nowrap ${
                  activeTab === tab
                    ? 'bg-[#7fc453] text-white shadow-md shadow-[#7fc453]/25'
                    : 'text-slate-500 hover:bg-white hover:text-[#0a1a30]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Body */}
        <div className="p-6">
          {activeTab === 'overview' && (
            <OverviewTab
              surgeryCase={surgeryCase}
              patient={patient}
              patientName={patientName}
              surgeonName={surgeonName}
              readinessItems={readinessItems}
              whoCompleted={whoCompleted}
            />
          )}

          {activeTab === 'pre-op' && (
            <PreOpTab
              form={preOpForm}
              setForm={(action) => {
                setPreOpSaved(false);
                setPreOpForm(action);
              }}
              onSave={savePreOp}
              loading={actionLoading}
              isSaved={preOpSaved}
            />
          )}

          {activeTab === 'consent' && (
            <ConsentTab
              form={consentForm}
              setForm={(action) => {
                setConsentSaved(false);
                setConsentForm(action);
              }}
              onSave={saveConsent}
              loading={actionLoading}
              isSaved={consentSaved}
            />
          )}

          {activeTab === 'team' && (
            <TeamTab
              team={surgeryCase.surgicalTeam || []}
              staff={staff}
              leadSurgeonId={extractRefId(surgeryCase.leadSurgeonId)}
            />
          )}

          {activeTab === 'who' && (
            <WHOTab
              checklist={surgeryCase.whoChecklist}
              form={whoForm}
              setForm={setWhoForm}
              onSave={saveWHO}
              loading={actionLoading}
              savedStages={whoSaved}
            />
          )}

          {activeTab === 'equipment' && (
            <EquipmentTab
              equipment={equipment}
              setEquipment={(action) => {
                setEquipmentSaved(false);
                setEquipment(action);
              }}
              consumables={consumables}
              setConsumables={(action) => {
                setEquipmentSaved(false);
                setConsumables(action);
              }}
              onSave={saveEquipmentAndConsumables}
              loading={actionLoading}
              isSaved={equipmentSaved}
            />
          )}

          {activeTab === 'intraoperative' && (
            <IntraoperativeTab
              form={intraopForm}
              setForm={(action) => {
                setIntraopSaved(false);
                setIntraopForm(action);
              }}
              vitals={surgeryCase.vitalsTimeline || []}
              vitalsForm={vitalsForm}
              setVitalsForm={setVitalsForm}
              onAddVitals={addVitals}
              onSave={saveIntraop}
              loading={actionLoading}
              isSaved={intraopSaved}
            />
          )}

          {activeTab === 'anaesthesia' && (
            <AnaesthesiaTab
              notes={anaesthesiaNotes}
              setNotes={setAnaesthesiaNotes}
              vitals={surgeryCase.vitalsTimeline || []}
              anesthesiaType={surgeryCase.anesthesiaType}
            />
          )}

          {activeTab === 'post-op' && (
            <PostOpTab
              notes={postOpNotes}
              setNotes={setPostOpNotes}
              surgeryCase={surgeryCase}
              onComplete={completeSurgery}
              loading={actionLoading}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function OverviewTab({
  surgeryCase,
  patient,
  patientName,
  surgeonName,
  readinessItems,
  whoCompleted,
}: {
  surgeryCase: SurgeryCase;
  patient?: Patient;
  patientName: string;
  surgeonName: string;
  readinessItems: { label: string; complete: boolean }[];
  whoCompleted: number;
}) {
  const latestVitals =
    surgeryCase.vitalsTimeline && surgeryCase.vitalsTimeline.length > 0
      ? surgeryCase.vitalsTimeline[surgeryCase.vitalsTimeline.length - 1]
      : null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-black text-[#0a1a30]">
          Clinical & Operational Overview
        </h2>
        <p className="text-xs text-slate-400 font-medium mt-0.5">
          Summary of patient records, surgical readiness, and safety checklists
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <SectionCard
          title="Patient Information"
          icon={<UserRound className="w-4 h-4" />}
        >
          <div className="grid grid-cols-2 gap-4">
            <DetailItem label="Full Name" value={patientName} />
            <DetailItem label="MRN" value={patient?.mrn || 'N/A'} mono />
            <DetailItem label="Gender" value={patient?.gender || 'N/A'} />
            <DetailItem
              label="Date of Birth"
              value={
                patient?.dateOfBirth
                  ? new Date(patient.dateOfBirth).toLocaleDateString()
                  : 'N/A'
              }
            />
          </div>
        </SectionCard>

        <SectionCard
          title="Surgical Parameters"
          icon={<Stethoscope className="w-4 h-4" />}
        >
          <div className="grid grid-cols-2 gap-4">
            <DetailItem label="Procedure" value={surgeryCase.procedureName} />
            <DetailItem label="ICD Code" value={surgeryCase.icdCode || 'N/A'} />
            <DetailItem label="Lead Surgeon" value={surgeonName} />
            <DetailItem
              label="Anaesthesia Protocol"
              value={formatLabel(surgeryCase.anesthesiaType)}
            />
            <DetailItem label="Theatre Room" value={surgeryCase.theatreId} />
            <DetailItem
              label="Urgency"
              value={formatLabel(surgeryCase.urgency)}
            />
          </div>
        </SectionCard>
      </div>

      {/* Vital Signs Overview Card (Clean metric display instead of heavy chart) */}
      <SectionCard
        title="Live Vital Signs Summary"
        subtitle={
          latestVitals
            ? `Latest reading recorded at ${new Date(
                latestVitals.timestamp
              ).toLocaleTimeString()}`
            : 'No intraoperative vitals logged yet'
        }
        icon={<Activity className="w-4 h-4" />}
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-100 flex flex-col justify-between">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Heart Rate (HR)
            </p>
            <p className="text-2xl font-black text-rose-600 mt-2">
              {latestVitals?.heartRate ? `${latestVitals.heartRate} bpm` : '--'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 flex flex-col justify-between">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Blood Pressure (BP)
            </p>
            <p className="text-2xl font-black text-blue-700 mt-2">
              {latestVitals?.bpSystolic
                ? `${latestVitals.bpSystolic}/${latestVitals.bpDiastolic || '--'}`
                : '--'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 flex flex-col justify-between">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Oxygen Saturation (SpO₂)
            </p>
            <p className="text-2xl font-black text-[#7fc453] mt-2">
              {latestVitals?.spO2 ? `${latestVitals.spO2}%` : '--'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-100 flex flex-col justify-between">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Temperature
            </p>
            <p className="text-2xl font-black text-amber-600 mt-2">
              {latestVitals?.tempCelsius ? `${latestVitals.tempCelsius}°C` : '--'}
            </p>
          </div>
        </div>
      </SectionCard>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <SectionCard
          title="Case Readiness Checklist"
          subtitle="Pre-operative checklist & consent clearance"
          icon={<CheckCircle2 className="w-4 h-4" />}
        >
          <div className="space-y-2.5">
            {readinessItems.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-100 bg-slate-50/40"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-7 h-7 rounded-xl flex items-center justify-center ${
                      item.complete
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-amber-50 text-amber-600'
                    }`}
                  >
                    {item.complete ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Clock3 className="w-4 h-4" />
                    )}
                  </div>

                  <span className="text-xs font-bold text-slate-700">
                    {item.label}
                  </span>
                </div>

                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                    item.complete
                      ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                      : 'bg-amber-50 text-amber-600 border border-amber-100'
                  }`}
                >
                  {item.complete ? 'Complete' : 'Pending'}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="WHO Surgical Safety Checklist"
          subtitle={`${whoCompleted}/3 stages verified`}
          icon={<ShieldAlert className="w-4 h-4" />}
        >
          <div className="grid grid-cols-3 gap-3">
            <ChecklistStage
              label="Sign In"
              completed={surgeryCase.whoChecklist?.signIn?.completed}
            />
            <ChecklistStage
              label="Time Out"
              completed={surgeryCase.whoChecklist?.timeOut?.completed}
            />
            <ChecklistStage
              label="Sign Out"
              completed={surgeryCase.whoChecklist?.signOut?.completed}
            />
          </div>
        </SectionCard>
      </div>
    </div>
  );
}

function PreOpTab({
  form,
  setForm,
  onSave,
  loading,
  isSaved,
}: {
  form: PreOpAssessment;
  setForm: React.Dispatch<React.SetStateAction<PreOpAssessment>>;
  onSave: () => void;
  loading: boolean;
  isSaved: boolean;
}) {
  return (
    <FormSection
      title="Pre-Operative Assessment"
      description="Record surgical and anaesthetic risk ratings and pre-op baseline vitals."
      onSave={onSave}
      loading={loading}
      isSaved={isSaved}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Field label="ASA Classification">
          <select
            value={form.asaClassification || ''}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                asaClassification: e.target.value,
              }))
            }
            className={inputClass}
          >
            <option value="">Select ASA Class</option>
            {['ASA_1', 'ASA_2', 'ASA_3', 'ASA_4', 'ASA_5', 'ASA_6', 'ASA_E'].map(
              (x) => (
                <option key={x} value={x}>
                  {formatLabel(x)}
                </option>
              )
            )}
          </select>
        </Field>

        <Field label="Mallampati Score">
          <select
            value={form.mallampatiScore || ''}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                mallampatiScore: e.target.value,
              }))
            }
            className={inputClass}
          >
            <option value="">Select Class</option>
            <option value="CLASS_I">Class I</option>
            <option value="CLASS_II">Class II</option>
            <option value="CLASS_III">Class III</option>
            <option value="CLASS_IV">Class IV</option>
          </select>
        </Field>

        <Field label="VTE Risk Score">
          <input
            value={form.vteRiskScore || ''}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                vteRiskScore: e.target.value,
              }))
            }
            placeholder="e.g. Caprini Score 3"
            className={inputClass}
          />
        </Field>

        <Field label="Pregnancy Status">
          <select
            value={form.pregnancyStatus || 'NOT_APPLICABLE'}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                pregnancyStatus: e.target.value,
              }))
            }
            className={inputClass}
          >
            <option value="NOT_APPLICABLE">Not Applicable</option>
            <option value="NEGATIVE">Negative</option>
            <option value="POSITIVE">Positive</option>
          </select>
        </Field>

        <Field label="Pre-Op Systolic BP">
          <input
            type="number"
            value={form.preOpVitals?.bpSystolic ?? ''}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                preOpVitals: {
                  ...p.preOpVitals,
                  bpSystolic: Number(e.target.value),
                },
              }))
            }
            placeholder="mmHg"
            className={inputClass}
          />
        </Field>

        <Field label="Pre-Op Diastolic BP">
          <input
            type="number"
            value={form.preOpVitals?.bpDiastolic ?? ''}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                preOpVitals: {
                  ...p.preOpVitals,
                  bpDiastolic: Number(e.target.value),
                },
              }))
            }
            placeholder="mmHg"
            className={inputClass}
          />
        </Field>

        <Field label="Baseline Heart Rate">
          <input
            type="number"
            value={form.preOpVitals?.heartRate ?? ''}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                preOpVitals: {
                  ...p.preOpVitals,
                  heartRate: Number(e.target.value),
                },
              }))
            }
            placeholder="bpm"
            className={inputClass}
          />
        </Field>

        <Field label="Baseline Temp (°C)">
          <input
            type="number"
            step="0.1"
            value={form.preOpVitals?.tempCelsius ?? ''}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                preOpVitals: {
                  ...p.preOpVitals,
                  tempCelsius: Number(e.target.value),
                },
              }))
            }
            placeholder="36.5"
            className={inputClass}
          />
        </Field>

        <Field label="Baseline SpO₂ (%)">
          <input
            type="number"
            value={form.preOpVitals?.spO2 ?? ''}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                preOpVitals: {
                  ...p.preOpVitals,
                  spO2: Number(e.target.value),
                },
              }))
            }
            placeholder="98"
            className={inputClass}
          />
        </Field>
      </div>

      <Field label="Infection Screening Notes">
        <textarea
          rows={3}
          value={form.infectionScreeningNotes || ''}
          onChange={(e) =>
            setForm((p) => ({
              ...p,
              infectionScreeningNotes: e.target.value,
            }))
          }
          placeholder="Record MRSA, COVID-19, or bloodborne pathogen screening notes..."
          className={inputClass}
        />
      </Field>

      <label className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/60 cursor-pointer">
        <input
          type="checkbox"
          checked={form.clearedForSurgery === true}
          onChange={(e) =>
            setForm((p) => ({
              ...p,
              clearedForSurgery: e.target.checked,
            }))
          }
          className="w-4 h-4 accent-[#7fc453]"
        />
        <span className="text-xs font-black text-[#0a1a30]">
          Patient cleared for surgical procedure
        </span>
      </label>
    </FormSection>
  );
}

function ConsentTab({
  form,
  setForm,
  onSave,
  loading,
  isSaved,
}: {
  form: Consent;
  setForm: React.Dispatch<React.SetStateAction<Consent>>;
  onSave: () => void;
  loading: boolean;
  isSaved: boolean;
}) {
  const toggle = (key: keyof Consent) =>
    setForm((p) => ({
      ...p,
      [key]: !p[key],
    }));

  return (
    <FormSection
      title="Digital Surgical Consent Verification"
      description="Record required informed consents and witness signatures."
      onSave={onSave}
      loading={loading}
      isSaved={isSaved}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {[
          ['procedureConsent', 'Surgical Procedure Consent'],
          ['anesthesiaConsent', 'Anaesthesia Administration Consent'],
          ['bloodTransfusionConsent', 'Blood Transfusion Consent'],
          ['highRiskConsent', 'High-Risk Procedure Disclosure'],
          ['signedByPatient', 'Signed By Patient / Legal Representative'],
        ].map(([key, label]) => (
          <label
            key={key}
            className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 bg-slate-50/40 cursor-pointer hover:bg-slate-50"
          >
            <span className="text-xs font-bold text-slate-800">
              {label}
            </span>

            <input
              type="checkbox"
              checked={Boolean(form[key as keyof Consent])}
              onChange={() => toggle(key as keyof Consent)}
              className="w-4 h-4 accent-[#7fc453]"
            />
          </label>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Field label="Witness Full Name">
          <input
            value={form.witnessName || ''}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                witnessName: e.target.value,
              }))
            }
            placeholder="e.g. Nurse Sarah Jenkins"
            className={inputClass}
          />
        </Field>

        <Field label="Digital Signature Document URL / Hash">
          <input
            value={form.digitalSignatureUrl || ''}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                digitalSignatureUrl: e.target.value,
              }))
            }
            placeholder="https://... or signature hash"
            className={inputClass}
          />
        </Field>
      </div>
    </FormSection>
  );
}

function TeamTab({
  team,
  staff,
  leadSurgeonId,
}: {
  team: SurgicalTeamMember[];
  staff: Staff[];
  leadSurgeonId?: string;
}) {
  return (
    <SectionCard
      title="Surgical Team Roster"
      subtitle={`${team.length} team member${team.length === 1 ? '' : 's'} assigned`}
      icon={<Users className="w-4 h-4" />}
    >
      {team.length ? (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100">
            <p className="text-[10px] font-black uppercase tracking-wider text-[#7fc453]">
              Operating Team Roster
            </p>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Qualified surgical personnel assigned to this procedure.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {team.map((member, index) => {
              const person = resolveStaffMember(member.userId, staff);
              const memberId = extractRefId(member.userId);

              const name = person
                ? getStaffDisplayName(person)
                : typeof member.userId === 'object' && member.userId !== null
                ? getStaffDisplayName(member.userId as Staff)
                : 'Assigned Staff';

              const isLead =
                member.role === SurgicalRole.PRIMARY_SURGEON ||
                (!!leadSurgeonId && !!memberId && memberId === leadSurgeonId);

              return (
                <div
                  key={`${memberId || index}-${member.role}-${index}`}
                  className={`flex items-center gap-3 p-4 rounded-2xl border transition ${
                    isLead
                      ? 'border-[#7fc453]/30 bg-emerald-50/40 shadow-sm'
                      : 'border-slate-100 bg-slate-50/50'
                  }`}
                >
                  <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-[#7fc453] flex items-center justify-center shrink-0">
                    <UserRound className="w-5 h-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-black text-[#0a1a30] truncate">
                        {name}
                      </p>

                      {isLead && (
                        <span
                          className="text-[8px] font-black uppercase px-2 py-0.5 rounded-full text-white shadow-sm"
                          style={{ backgroundColor: MAIN_COLOR }}
                        >
                          Lead
                        </span>
                      )}
                    </div>

                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                      {roleLabels[member.role] || formatLabel(member.role)}
                      {person?.department ? ` • ${person.department}` : ''}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 text-[9px] font-bold px-2.5 py-1 rounded-full border ${
                      member.credentialVerified
                        ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                        : 'bg-amber-50 text-amber-600 border-amber-100'
                    }`}
                  >
                    {member.credentialVerified ? 'Verified' : 'Unverified'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <EmptyState text="No surgical team members assigned." />
      )}
    </SectionCard>
  );
}

function WHOTab({
  checklist,
  form,
  setForm,
  onSave,
  loading,
  savedStages,
}: {
  checklist?: SurgeryCase['whoChecklist'];
  form: Record<string, any>;
  setForm: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  onSave: (stage: 'signIn' | 'timeOut' | 'signOut') => void;
  loading: boolean;
  savedStages: Record<string, boolean>;
}) {
  const [stage, setStage] =
    useState<'signIn' | 'timeOut' | 'signOut'>('signIn');

  const currentCompleted = checklist?.[stage]?.completed === true;
  const isCurrentSaved = Boolean(savedStages[stage]) || currentCompleted;

  const fields: Record<string, string[]> = {
    signIn: [
      'patient Identity Confirmed',
      'site Marked',
      'consent Verified',
      'pulse OximeterOn',
      'allergy Known',
      'airway Risk',
      'blood Loss Risk Over 500ml',
    ],
    timeOut: [
      'team Introduced',
      'confirm Patient Site Procedure',
      'antibiotic Prophylaxis Given',
      'imaging Displayed',
    ],
    signOut: ['counts Correct', 'specimen Labeled'],
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {(['signIn', 'timeOut', 'signOut'] as const).map((item) => (
          <button
            key={item}
            onClick={() => setStage(item)}
            className={`px-5 py-2.5 rounded-full text-xs font-black transition ${
              stage === item
                ? 'bg-[#7fc453] text-white shadow-md shadow-[#7fc453]/25'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {formatLabel(item)}
          </button>
        ))}
      </div>

      <SectionCard
        title={`${formatLabel(stage)} Checklist`}
        subtitle={
          isCurrentSaved
            ? 'This WHO checklist stage has been completed.'
            : 'Verify all safety checks before proceeding.'
        }
        icon={<ShieldAlert className="w-4 h-4" />}
      >
        <div className="grid md:grid-cols-2 gap-3 mb-4">
          {fields[stage].map((field) => (
            <label
              key={field}
              className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 bg-slate-50/40 cursor-pointer"
            >
              <span className="text-xs font-bold text-slate-800">
                {formatLabel(field)}
              </span>

              <input
                type="checkbox"
                checked={Boolean(form[field])}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    [field]: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-[#7fc453]"
              />
            </label>
          ))}
        </div>

        {stage === 'signIn' && (
          <Field label="Sign In Notes">
            <textarea
              rows={3}
              value={form.notes || ''}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  notes: e.target.value,
                }))
              }
              placeholder="Record any anesthesia or airway notes..."
              className={inputClass}
            />
          </Field>
        )}

        {stage === 'timeOut' && (
          <div className="grid md:grid-cols-3 gap-4">
            <Field label="Surgeon's Critical Concerns">
              <textarea
                rows={3}
                value={form.criticalConcernsSurgeon || ''}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    criticalConcernsSurgeon: e.target.value,
                  }))
                }
                className={inputClass}
              />
            </Field>

            <Field label="Anaesthetist's Critical Concerns">
              <textarea
                rows={3}
                value={form.criticalConcernsAnaesthetist || ''}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    criticalConcernsAnaesthetist: e.target.value,
                  }))
                }
                className={inputClass}
              />
            </Field>

            <Field label="Nursing Critical Concerns">
              <textarea
                rows={3}
                value={form.criticalConcernsNursing || ''}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    criticalConcernsNursing: e.target.value,
                  }))
                }
                className={inputClass}
              />
            </Field>
          </div>
        )}

        {stage === 'signOut' && (
          <div className="space-y-4">
            <Field label="Procedure Performed">
              <input
                value={form.procedureRecorded || ''}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    procedureRecorded: e.target.value,
                  }))
                }
                className={inputClass}
              />
            </Field>

            <Field label="Equipment Issues Noted">
              <textarea
                rows={3}
                value={form.equipmentIssuesNoted || ''}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    equipmentIssuesNoted: e.target.value,
                  }))
                }
                className={inputClass}
              />
            </Field>

            <Field label="Post-Operative Recovery Plan">
              <textarea
                rows={3}
                value={form.postOpRecoveryPlan || ''}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    postOpRecoveryPlan: e.target.value,
                  }))
                }
                className={inputClass}
              />
            </Field>
          </div>
        )}

        <div className="flex justify-end pt-4">
          <button
            disabled={loading || isCurrentSaved}
            onClick={() => onSave(stage)}
            className="px-8 py-3 text-white text-xs font-black rounded-full shadow-lg shadow-[#7fc453]/35 transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: MAIN_COLOR }}
          >
            {loading
              ? 'Saving...'
              : isCurrentSaved
              ? 'Stage Completed'
              : `Complete ${formatLabel(stage)}`}
          </button>
        </div>
      </SectionCard>
    </div>
  );
}

function EquipmentTab({
  equipment,
  setEquipment,
  consumables,
  setConsumables,
  onSave,
  loading,
  isSaved,
}: {
  equipment: EquipmentItem[];
  setEquipment: React.Dispatch<React.SetStateAction<EquipmentItem[]>>;
  consumables: ConsumableItem[];
  setConsumables: React.Dispatch<React.SetStateAction<ConsumableItem[]>>;
  onSave: () => void;
  loading: boolean;
  isSaved: boolean;
}) {
  const addEquipment = () =>
    setEquipment((p) => [
      ...p,
      {
        itemName: '',
        sterileStatus: 'STERILE',
        maintenanceOk: true,
        notes: '',
      },
    ]);

  const addConsumable = () =>
    setConsumables((p) => [
      ...p,
      {
        itemName: '',
        quantityUsed: 1,
        unitCost: 0,
        lotNumber: '',
      },
    ]);

  return (
    <div className="space-y-6">
      <SectionCard
        title="Sterile Equipment & Instruments"
        icon={<Hospital className="w-4 h-4" />}
      >
        <div className="space-y-3">
          {equipment.map((item, index) => (
            <div
              key={index}
              className="grid md:grid-cols-4 gap-3 p-3.5 rounded-2xl bg-slate-50/60 border border-slate-100"
            >
              <input
                placeholder="Equipment name"
                value={item.itemName}
                onChange={(e) =>
                  setEquipment((p) =>
                    p.map((x, i) =>
                      i === index ? { ...x, itemName: e.target.value } : x
                    )
                  )
                }
                className={inputClass}
              />

              <select
                value={item.sterileStatus}
                onChange={(e) =>
                  setEquipment((p) =>
                    p.map((x, i) =>
                      i === index ? { ...x, sterileStatus: e.target.value } : x
                    )
                  )
                }
                className={inputClass}
              >
                <option value="STERILE">Sterile</option>
                <option value="PENDING">Pending</option>
                <option value="EXPIRED">Expired</option>
              </select>

              <label className="flex items-center gap-2 px-3">
                <input
                  type="checkbox"
                  checked={item.maintenanceOk}
                  onChange={(e) =>
                    setEquipment((p) =>
                      p.map((x, i) =>
                        i === index
                          ? { ...x, maintenanceOk: e.target.checked }
                          : x
                      )
                    )
                  }
                  className="w-4 h-4 accent-[#7fc453]"
                />
                <span className="text-xs font-bold text-slate-700">Maintenance OK</span>
              </label>

              <input
                placeholder="Notes"
                value={item.notes || ''}
                onChange={(e) =>
                  setEquipment((p) =>
                    p.map((x, i) =>
                      i === index ? { ...x, notes: e.target.value } : x
                    )
                  )
                }
                className={inputClass}
              />
            </div>
          ))}

          <button
            onClick={addEquipment}
            className="flex items-center gap-2 text-xs font-black text-[#7fc453] hover:underline"
          >
            <Plus className="w-4 h-4" />
            Add Equipment Item
          </button>
        </div>
      </SectionCard>

      <SectionCard title="Surgical Consumables" icon={<Plus className="w-4 h-4" />}>
        <div className="space-y-3">
          {consumables.map((item, index) => (
            <div
              key={index}
              className="grid md:grid-cols-4 gap-3 p-3.5 rounded-2xl bg-slate-50/60 border border-slate-100"
            >
              <input
                placeholder="Consumable item name"
                value={item.itemName}
                onChange={(e) =>
                  setConsumables((p) =>
                    p.map((x, i) =>
                      i === index ? { ...x, itemName: e.target.value } : x
                    )
                  )
                }
                className={inputClass}
              />

              <input
                type="number"
                placeholder="Quantity used"
                value={item.quantityUsed}
                onChange={(e) =>
                  setConsumables((p) =>
                    p.map((x, i) =>
                      i === index
                        ? { ...x, quantityUsed: Number(e.target.value) }
                        : x
                    )
                  )
                }
                className={inputClass}
              />

              <input
                type="number"
                placeholder="Unit cost"
                value={item.unitCost || ''}
                onChange={(e) =>
                  setConsumables((p) =>
                    p.map((x, i) =>
                      i === index
                        ? { ...x, unitCost: Number(e.target.value) }
                        : x
                    )
                  )
                }
                className={inputClass}
              />

              <input
                placeholder="Lot number"
                value={item.lotNumber || ''}
                onChange={(e) =>
                  setConsumables((p) =>
                    p.map((x, i) =>
                      i === index ? { ...x, lotNumber: e.target.value } : x
                    )
                  )
                }
                className={inputClass}
              />
            </div>
          ))}

          <button
            onClick={addConsumable}
            className="flex items-center gap-2 text-xs font-black text-[#7fc453] hover:underline"
          >
            <Plus className="w-4 h-4" />
            Add Consumable Item
          </button>
        </div>
      </SectionCard>

      <div className="flex justify-end pt-2">
        <button
          onClick={onSave}
          disabled={loading || isSaved}
          className="px-8 py-3 text-white text-xs font-black rounded-full shadow-lg shadow-[#7fc453]/35 transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ backgroundColor: MAIN_COLOR }}
        >
          {loading ? 'Saving...' : isSaved ? 'Saved' : 'Save Equipment & Consumables'}
        </button>
      </div>
    </div>
  );
}

function IntraoperativeTab({
  form,
  setForm,
  vitals,
  vitalsForm,
  setVitalsForm,
  onAddVitals,
  onSave,
  loading,
  isSaved,
}: {
  form: IntraopDocs;
  setForm: React.Dispatch<React.SetStateAction<IntraopDocs>>;
  vitals: VitalsLog[];
  vitalsForm: VitalsFormState;
  setVitalsForm: React.Dispatch<React.SetStateAction<VitalsFormState>>;
  onAddVitals: () => void;
  onSave: () => void;
  loading: boolean;
  isSaved: boolean;
}) {
  const update = (key: keyof IntraopDocs, value: any) =>
    setForm((p) => ({
      ...p,
      [key]: value,
    }));

  return (
    <div className="space-y-6">
      <SectionCard
        title="Intraoperative Documentation"
        icon={<Activity className="w-4 h-4" />}
      >
        <div className="grid md:grid-cols-2 gap-4">
          {[
            ['operativeDiagnosis', 'Operative Diagnosis'],
            ['postOperativeDiagnosis', 'Post-Operative Diagnosis'],
            ['surgicalFindings', 'Surgical Findings'],
            ['techniqueNotes', 'Operative Technique'],
            ['bloodProductsAdministered', 'Blood Products Administered'],
            ['drainsInserted', 'Drains Inserted'],
            ['implantsUsed', 'Implants Used'],
            ['specimensCollected', 'Specimens Collected'],
            ['complications', 'Complications'],
          ].map(([key, label]) => (
            <Field key={key} label={label}>
              <textarea
                rows={3}
                value={(form as any)[key] || ''}
                onChange={(e) => update(key as keyof IntraopDocs, e.target.value)}
                className={inputClass}
              />
            </Field>
          ))}

          <Field label="Estimated Blood Loss (mL)">
            <input
              type="number"
              value={form.eblMl ?? ''}
              onChange={(e) => update('eblMl', Number(e.target.value))}
              className={inputClass}
            />
          </Field>

          <Field label="Fluids Administered (mL)">
            <input
              type="number"
              value={form.fluidsAdministeredMl ?? ''}
              onChange={(e) =>
                update('fluidsAdministeredMl', Number(e.target.value))
              }
              className={inputClass}
            />
          </Field>
        </div>
      </SectionCard>

      <SectionCard
        title="Intraoperative Vital Signs Recorder"
        subtitle="Log periodic vitals during procedure"
        icon={<Activity className="w-4 h-4" />}
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            ['bpSystolic', 'SBP'],
            ['bpDiastolic', 'DBP'],
            ['heartRate', 'HR'],
            ['spO2', 'SpO₂'],
            ['respRate', 'RR'],
            ['tempCelsius', 'Temp °C'],
            ['etCO2', 'EtCO₂'],
          ].map(([key, label]) => (
            <Field key={key} label={label}>
              <input
                type="number"
                value={vitalsForm[key] || ''}
                onChange={(e) =>
                  setVitalsForm((p) => ({
                    ...p,
                    [key]: e.target.value,
                  }))
                }
                className={inputClass}
              />
            </Field>
          ))}

          <Field label="ECG Rhythm">
            <input
              value={vitalsForm.ecgRhythm || ''}
              onChange={(e) =>
                setVitalsForm((p) => ({
                  ...p,
                  ecgRhythm: e.target.value,
                }))
              }
              placeholder="NSR / Sinus Tachy..."
              className={inputClass}
            />
          </Field>
        </div>

        <Field label="Monitoring Reading Note">
          <input
            value={vitalsForm.notes || ''}
            onChange={(e) =>
              setVitalsForm((p) => ({
                ...p,
                notes: e.target.value,
              }))
            }
            placeholder="Notes regarding this vital reading..."
            className={inputClass}
          />
        </Field>

        <div className="flex justify-end pt-2">
          <button
            onClick={onAddVitals}
            disabled={loading}
            className="px-6 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-full text-xs font-bold transition"
          >
            Add Monitoring Reading
          </button>
        </div>

        {/* Vitals Log Table */}
        <div className="overflow-x-auto mt-5 border border-slate-100 rounded-2xl">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-slate-50 text-[10px] font-black uppercase text-slate-400">
                <th className="p-3">Time</th>
                <th className="p-3">BP</th>
                <th className="p-3">HR</th>
                <th className="p-3">SpO₂</th>
                <th className="p-3">RR</th>
                <th className="p-3">Temp</th>
                <th className="p-3">EtCO₂</th>
                <th className="p-3">ECG</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
              {vitals
                .slice()
                .reverse()
                .map((vital, index) => (
                  <tr key={index} className="hover:bg-slate-50/60">
                    <td className="p-3 font-mono font-bold">
                      {new Date(vital.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="p-3">
                      {vital.bpSystolic ?? '--'}/{vital.bpDiastolic ?? '--'}
                    </td>
                    <td className="p-3">{vital.heartRate ?? '--'}</td>
                    <td className="p-3">{vital.spO2 ?? '--'}%</td>
                    <td className="p-3">{vital.respRate ?? '--'}</td>
                    <td className="p-3">{vital.tempCelsius ?? '--'}</td>
                    <td className="p-3">{vital.etCO2 ?? '--'}</td>
                    <td className="p-3">{vital.ecgRhythm || '--'}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end pt-4">
          <button
            onClick={onSave}
            disabled={loading || isSaved}
            className="px-8 py-3 text-white text-xs font-black rounded-full shadow-lg shadow-[#7fc453]/35 transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: MAIN_COLOR }}
          >
            {loading ? 'Saving...' : isSaved ? 'Saved' : 'Save Operative Documentation'}
          </button>
        </div>
      </SectionCard>
    </div>
  );
}

function AnaesthesiaTab({
  notes,
  setNotes,
  vitals,
  anesthesiaType,
}: {
  notes: string;
  setNotes: React.Dispatch<React.SetStateAction<string>>;
  vitals: VitalsLog[];
  anesthesiaType: AnesthesiaType;
}) {
  return (
    <div className="space-y-6">
      <SectionCard
        title="Anaesthesia Protocol & Notes"
        icon={<Activity className="w-4 h-4" />}
      >
        <div className="grid md:grid-cols-3 gap-4 mb-4">
          <DetailItem
            label="Anaesthesia Type"
            value={formatLabel(anesthesiaType)}
          />

          <DetailItem
            label="Total Vitals Logged"
            value={`${vitals.length} reading(s)`}
          />

          <DetailItem
            label="Latest Reading Time"
            value={
              vitals.length
                ? new Date(
                    vitals[vitals.length - 1].timestamp
                  ).toLocaleTimeString()
                : 'No readings logged'
            }
          />
        </div>

        <Field label="Anaesthesia Documentation / Record">
          <textarea
            rows={8}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={inputClass}
            placeholder="Record anaesthetic drugs, airway management, ventilation parameters, fluid balance, and complications..."
          />
        </Field>
      </SectionCard>

      <SectionCard
        title="Monitoring Log Timeline"
        icon={<Activity className="w-4 h-4" />}
      >
        {vitals.length ? (
          <div className="space-y-2.5">
            {vitals
              .slice()
              .reverse()
              .map((vital, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 p-3.5 rounded-2xl bg-slate-50/60 border border-slate-100"
                >
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#7fc453] flex items-center justify-center shrink-0">
                    <Clock3 className="w-4 h-4" />
                  </div>

                  <div className="text-xs">
                    <p className="font-extrabold text-[#0a1a30]">
                      {new Date(vital.timestamp).toLocaleTimeString()}
                    </p>

                    <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                      BP: {vital.bpSystolic ?? '--'}/{vital.bpDiastolic ?? '--'} • HR:{' '}
                      {vital.heartRate ?? '--'} • SpO₂: {vital.spO2 ?? '--'}% • RR:{' '}
                      {vital.respRate ?? '--'}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <EmptyState text="No intraoperative monitoring readings recorded yet." />
        )}
      </SectionCard>
    </div>
  );
}

function PostOpTab({
  notes,
  setNotes,
  surgeryCase,
  onComplete,
  loading,
}: {
  notes: string;
  setNotes: React.Dispatch<React.SetStateAction<string>>;
  surgeryCase: SurgeryCase;
  onComplete: () => void;
  loading: boolean;
}) {
  return (
    <SectionCard
      title="Post-Operative & Recovery Record"
      subtitle="Final surgical summary and PACU recovery notes."
      icon={<CheckCircle2 className="w-4 h-4" />}
    >
      <div className="grid md:grid-cols-3 gap-4 mb-4">
        <DetailItem label="Procedure" value={surgeryCase.procedureName} />

        <DetailItem
          label="Actual Surgery Start"
          value={
            surgeryCase.actualStartTime
              ? new Date(surgeryCase.actualStartTime).toLocaleString()
              : 'Not recorded'
          }
        />

        <DetailItem
          label="Actual Surgery End"
          value={
            surgeryCase.actualEndTime
              ? new Date(surgeryCase.actualEndTime).toLocaleString()
              : 'Not completed'
          }
        />
      </div>

      <Field label="Post-Operative Recovery Notes">
        <textarea
          rows={9}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className={inputClass}
          placeholder="Record post-operative findings, PACU recovery plan, drain outputs, complications, and discharge criteria..."
        />
      </Field>

      {surgeryCase.status === SurgeryStatus.IN_PROGRESS && (
        <div className="flex justify-end pt-4">
          <button
            disabled={loading}
            onClick={onComplete}
            className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-full shadow-lg shadow-emerald-600/30 transition active:scale-95 disabled:opacity-50"
          >
            {loading ? 'Completing...' : 'Complete Surgical Case'}
          </button>
        </div>
      )}

      {surgeryCase.cancellationReason && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 mt-4">
          <p className="text-xs font-black text-rose-700">Cancellation Reason</p>
          <p className="text-xs text-rose-600 font-medium mt-1">
            {surgeryCase.cancellationReason}
          </p>
        </div>
      )}
    </SectionCard>
  );
}

function FormSection({
  title,
  description,
  children,
  onSave,
  loading,
  isSaved,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  onSave: () => void;
  loading: boolean;
  isSaved?: boolean;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-black text-[#0a1a30]">{title}</h2>
        <p className="text-xs text-slate-400 font-medium mt-0.5">{description}</p>
      </div>

      <div className="space-y-4">{children}</div>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          disabled={loading || Boolean(isSaved)}
          onClick={onSave}
          className="px-8 py-3 text-white text-xs font-black rounded-full shadow-lg shadow-[#7fc453]/35 transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ backgroundColor: MAIN_COLOR }}
        >
          {loading ? 'Saving...' : isSaved ? 'Saved' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
        {label}
      </span>
      {children}
    </label>
  );
}

function SectionCard({
  title,
  subtitle,
  icon,
  children,
}: {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-slate-100 bg-slate-50/40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-[#7fc453] flex items-center justify-center">
            {icon}
          </div>

          <div>
            <h3 className="text-base font-black text-[#0a1a30]">{title}</h3>
            {subtitle && (
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="p-6">{children}</div>
    </div>
  );
}

function DetailItem({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/50">
      <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
        {label}
      </p>

      <p
        className={`text-xs font-black text-[#0a1a30] mt-1 ${
          mono ? 'font-mono' : ''
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function InfoSummaryCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="bg-white rounded-[24px] border border-slate-100 shadow-sm p-4 hover:shadow-md transition">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#7fc453] flex items-center justify-center">
          {icon}
        </div>

        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
          {label}
        </span>
      </div>

      <p className="text-xs font-black text-[#0a1a30] truncate">{value}</p>
    </div>
  );
}

function ChecklistStage({
  label,
  completed,
}: {
  label: string;
  completed?: boolean;
}) {
  return (
    <div
      className={`p-4 rounded-2xl border text-center transition ${
        completed
          ? 'border-emerald-200 bg-emerald-50/60'
          : 'border-slate-100 bg-slate-50/50'
      }`}
    >
      <div
        className={`w-9 h-9 rounded-2xl mx-auto flex items-center justify-center ${
          completed
            ? 'bg-emerald-100 text-emerald-600'
            : 'bg-slate-100 text-slate-400'
        }`}
      >
        {completed ? (
          <CheckCircle2 className="w-5 h-5" />
        ) : (
          <Clock3 className="w-5 h-5" />
        )}
      </div>

      <p className="text-xs font-black text-[#0a1a30] mt-2.5">{label}</p>

      <p
        className={`text-[9px] font-extrabold uppercase mt-1 ${
          completed ? 'text-emerald-600' : 'text-slate-400'
        }`}
      >
        {completed ? 'Complete' : 'Pending'}
      </p>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="py-12 text-center">
      <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-300 mx-auto flex items-center justify-center">
        <Users className="w-6 h-6" />
      </div>

      <p className="text-xs font-bold text-slate-500 mt-3">{text}</p>
    </div>
  );
}

function formatLabel(value?: string) {
  if (!value) return 'N/A';

  return value
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
