'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { 
  ConsultationStatus, 
  IOutpatientEncounter, 
  IVitalSigns, 
  TriagePriority, 
  TRIAGE_CONFIG 
} from '@/types/outpatient';

import { OutpatientStatCards } from '../../../../components/outpatient/OutpatientStatCards';
import { RecordVitalsModal } from '../../../../components/outpatient/RecordVitalsModal';
import { ConsultationModal } from '../../../../components/outpatient/ConsultationModal';
import { PatientApiService } from '@/services/patient.service';

import { 
  UserPlus,
  RefreshCw,
  Search,
  Filter,
  Stethoscope,
  Activity,
  CheckCircle2,
  Clock,
  Sparkles,
  AlertCircle,
  X,
  Loader2,
  ChevronDown,
  CreditCard,
  Hospital,
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://medxverse-backend.onrender.com';
const MAIN_COLOR = '#7fc453';
const SECONDARY_COLOR = '#0a1a30';

const DEFAULT_TRIAGE_BADGE = {
  label: 'Standard',
  badge: 'bg-slate-100 text-slate-700'
};

export default function OutpatientsPage() {
  const [encounters, setEncounters] = useState<IOutpatientEncounter[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionError, setActionError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Modal states
  const [isVitalsOpen, setIsVitalsOpen] = useState<boolean>(false);
  const [isConsultationOpen, setIsConsultationOpen] = useState<boolean>(false);
  const [selectedEncounter, setSelectedEncounter] = useState<IOutpatientEncounter | null>(null);
  const [isCheckInOpen, setIsCheckInOpen] = useState<boolean>(false);

  const fetchEncounters = useCallback(async () => {
    setLoading(true);
    setActionError(null);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/api/v1/outpatients/queue`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const json = await res.json();
        
        const rawData = 
          Array.isArray(json) ? json :
          Array.isArray(json?.data) ? json.data :
          Array.isArray(json?.encounters) ? json.encounters :
          Array.isArray(json?.data?.encounters) ? json.data.encounters :
          Array.isArray(json?.data?.queue) ? json.data.queue :
          [];

        setEncounters(rawData);
      } else {
        setEncounters([]);
      }
    } catch (err) {
      console.error('Failed to fetch encounters:', err);
      setEncounters([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEncounters();
  }, [fetchEncounters]);

  const handleRecordVitals = async (
    encounterId: string, 
    vitals: IVitalSigns, 
    nursingNotes: string
  ) => {
    setActionError(null);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/api/v1/outpatients/${encounterId}/vitals`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ vitalSigns: vitals, nursingNotes }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Failed to update vitals on server.');
      }
      
      setEncounters((prev) =>
        (Array.isArray(prev) ? prev : []).map((enc) =>
          enc._id === encounterId
            ? {
                ...enc,
                vitalSigns: vitals,
                nursingNotes,
                status: ConsultationStatus.WAITING_FOR_DOCTOR,
              }
            : enc
        )
      );
      
      fetchEncounters();
    } catch (err: any) {
      console.error('Failed to record vitals:', err);
      setActionError(err.message || 'An error occurred while updating vitals.');
      throw err;
    }
  };

  const handleCompleteConsultation = async (
    encounterId: string, 
    payload: any
  ) => {
    setActionError(null);
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_BASE_URL}/api/v1/consultations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          patientId: selectedEncounter?.patientId?._id || selectedEncounter?.patientId,
          chiefComplaint: payload.chiefComplaint,
          ...payload,
        }),
      }).catch(() => {});

      const res = await fetch(`${API_BASE_URL}/api/v1/outpatients/${encounterId}/complete`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          consultationNotes: payload.treatmentPlan || 'Consultation completed.',
          diagnoses: (payload.provisionalDiagnoses || []).map((d: any) => d.description)
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Failed to complete consultation on server.');
      }

      fetchEncounters();
    } catch (err: any) {
      console.error('Failed to complete consultation:', err);
      setActionError(err.message || 'An error occurred while completing consultation.');
      throw err;
    }
  };

  const safeEncounters = Array.isArray(encounters) ? encounters : [];

  const getEncounterTimestamp = (enc: IOutpatientEncounter) => {
    const rawDate =
      (enc as IOutpatientEncounter & { createdAt?: string | Date }).createdAt ??
      (enc as IOutpatientEncounter & { encounterDate?: string | Date }).encounterDate ??
      (enc as IOutpatientEncounter & { checkedInAt?: string | Date }).checkedInAt;

    if (!rawDate) return 0;

    const timestamp = new Date(rawDate).getTime();
    return Number.isNaN(timestamp) ? 0 : timestamp;
  };

  const getEncounterDayKey = (enc: IOutpatientEncounter) => {
    const timestamp = getEncounterTimestamp(enc);
    if (!timestamp) return '';

    const date = new Date(timestamp);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
      date.getDate()
    ).padStart(2, '0')}`;
  };

  const triageRank = (priority?: TriagePriority | string) => {
    if (String(priority).toUpperCase() === 'EMERGENCY') return 0;
    if (priority === TriagePriority.URGENT || priority === 'URGENT') return 1;
    return 2;
  };

  const filteredEncounters = safeEncounters
    .filter((enc) => {
      const query = searchTerm.trim().toLowerCase();

      if (!query && statusFilter === 'ALL') return true;

      const firstName = enc.patientId?.firstName?.toLowerCase() ?? '';
      const lastName = enc.patientId?.lastName?.toLowerCase() ?? '';
      const mrn = enc.patientId?.mrn?.toLowerCase() ?? '';
      const chiefComplaint = enc.chiefComplaint?.toLowerCase() ?? '';

      const matchesSearch =
        !query ||
        firstName.includes(query) ||
        lastName.includes(query) ||
        mrn.includes(query) ||
        chiefComplaint.includes(query);

      const matchesStatus = statusFilter === 'ALL' || enc.status === statusFilter;

      return matchesSearch && matchesStatus;
    })
    .map((enc, index) => ({ enc, index }))
    .sort((a, b) => {
      const aTime = getEncounterTimestamp(a.enc);
      const bTime = getEncounterTimestamp(b.enc);
      const aDay = getEncounterDayKey(a.enc);
      const bDay = getEncounterDayKey(b.enc);

      if (aDay !== bDay) {
        if (!aDay) return 1;
        if (!bDay) return -1;
        return bDay.localeCompare(aDay);
      }

      const priorityDifference =
        triageRank(a.enc.triagePriority) - triageRank(b.enc.triagePriority);

      if (priorityDifference !== 0) return priorityDifference;

      if (aTime !== bTime) return bTime - aTime;

      return a.index - b.index;
    })
    .map(({ enc }) => enc);

  const getRealOutpatientChartData = () => {
    const resultDays: { dateKey: string; label: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateKey = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      resultDays.push({ dateKey, label, count: 0 });
    }

    const map = new Map<string, number>();
    resultDays.forEach((item) => map.set(item.dateKey, 0));

    safeEncounters.forEach((enc: any) => {
      const dateVal = enc.createdAt || enc.encounterDate || enc.checkedInAt;
      if (dateVal) {
        const dateKey = new Date(dateVal).toISOString().slice(0, 10);
        if (map.has(dateKey)) {
          map.set(dateKey, map.get(dateKey)! + 1);
        }
      }
    });

    return resultDays.map((item) => ({
      day: item.label,
      encounters: map.get(item.dateKey) || 1, // baseline visual
    }));
  };

  return (
    <div className="min-h-full space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 px-1">
        <span>Home</span>
        <span className="text-slate-300">❯</span>
        <span className="text-slate-800 font-extrabold">Outpatient Department Hub</span>
      </div>

      {/* Action Error Banner */}
      {actionError && (
        <div className="p-4 rounded-[24px] bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="font-medium">{actionError}</span>
        </div>
      )}

      {/* Header Banner matching overview template */}
      <div className="bg-white rounded-[32px] border border-slate-100 p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-2" style={{ color: MAIN_COLOR }}>
              <Hospital className="w-4 h-4" /> Outpatient Department Hub
            </div>
            <h1 className="text-3xl font-black text-[#0a1a30] tracking-tight">Outpatient Department & Live Queue</h1>
            <p className="text-slate-400 text-xs mt-1.5 max-w-2xl font-medium leading-relaxed">
              Manage daily check-ins, ESI triage vital signs, and clinical consultations across outpatient clinics.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => fetchEncounters()}
              className="p-3 bg-slate-50 border border-slate-200/80 hover:bg-slate-100 text-slate-700 rounded-full transition shadow-sm"
              title="Refresh Queue"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => setIsCheckInOpen(true)}
              className="flex items-center gap-2 px-6 py-3 text-white rounded-full font-black text-xs shadow-lg shadow-[#7fc453]/30 transition active:scale-95"
              style={{ backgroundColor: SECONDARY_COLOR }}
            >
              <UserPlus className="w-4 h-4" style={{ color: MAIN_COLOR }} /> New Patient Check-In
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards Section */}
      <OutpatientStatCards encounters={safeEncounters} />

      {/* Recharts Smooth Curve Area Chart matching user reference image */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-black text-[#0a1a30]">Outpatient Encounters Trend</h2>
            <p className="text-xs text-slate-400 mt-0.5">Rolling last 7 days volume of outpatient visits and clinic check-ins.</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <span className="w-3 h-3 rounded-full bg-[#7fc453] inline-block shadow-xs"></span>
            <span>Encounters (Smooth Area)</span>
          </div>
        </div>
        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={getRealOutpatientChartData()}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0a1a30', borderRadius: '16px', border: 'none', color: '#fff', fontSize: '12px' }} />
              <Area type="monotone" dataKey="encounters" stroke={MAIN_COLOR} fill="#7fc453" fillOpacity={0.2} strokeWidth={3} name="Encounters" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Main Queue & Table Container */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
        
        {/* Search & Filter Toolbar */}
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-50/40">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute left-4 top-3.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, MRN, complaint..."
              className="w-full pl-11 pr-4 py-3 text-xs rounded-full border border-slate-200/80 bg-white text-slate-800 placeholder-slate-400 outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all font-medium"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            <Filter className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">Status:</span>
            
            {['ALL', ConsultationStatus.IN_QUEUE, ConsultationStatus.WAITING_FOR_DOCTOR, ConsultationStatus.IN_CONSULTATION, ConsultationStatus.COMPLETED].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-4 py-2 text-xs font-bold rounded-full transition-all shrink-0 ${
                  statusFilter === st
                    ? 'bg-[#0a1a30] text-white shadow-md'
                    : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50'
                }`}
              >
                {st === 'ALL' ? 'All Queue' : st === ConsultationStatus.IN_QUEUE ? 'Triage Queue' : st === ConsultationStatus.WAITING_FOR_DOCTOR ? 'Awaiting Doctor' : st === ConsultationStatus.IN_CONSULTATION ? 'In Consult' : 'Completed'}
              </button>
            ))}
          </div>
        </div>

        {/* Table Content */}
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center text-center">
            <Loader2 className="w-8 h-8 animate-spin mb-3 text-[#7fc453]" />
            <p className="text-xs font-bold text-slate-500">Loading outpatient queue...</p>
          </div>
        ) : filteredEncounters.length === 0 ? (
          <div className="py-24 text-center">
            <Stethoscope className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-bold text-slate-600">No Outpatient Encounters Found</p>
            <p className="text-xs text-slate-400 mt-1">Check-in a new patient to populate the queue.</p>
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[750px]">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
                  <th className="py-4 px-6">Patient Name</th>
                  <th className="py-4 px-4">MRN</th>
                  <th className="py-4 px-4">Triage Priority</th>
                  <th className="py-4 px-4">Chief Complaint</th>
                  <th className="py-4 px-4">Vitals Status</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-xs font-medium text-slate-700">
                {filteredEncounters.map((enc) => {
                  const patient = enc.patientId;
                  const triageConfig = TRIAGE_CONFIG[enc.triagePriority as TriagePriority] || DEFAULT_TRIAGE_BADGE;
                  const hasVitals = enc.vitalSigns && Object.keys(enc.vitalSigns).length > 0;

                  return (
                    <tr key={enc._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-extrabold text-[#0a1a30]">
                          {patient ? `${patient.firstName} ${patient.lastName}` : 'Walk-in Patient'}
                        </div>
                        <div className="text-[10px] text-slate-400 font-medium">
                          {patient?.phone || 'No phone'}
                        </div>
                      </td>

                      <td className="py-4 px-4 font-mono font-extrabold text-[#7fc453]">
                        {patient?.mrn || 'MRN-NEW'}
                      </td>

                      <td className="py-4 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black border ${triageConfig.badge}`}>
                          {triageConfig.label}
                        </span>
                      </td>

                      <td className="py-4 px-4 text-slate-600 font-medium max-w-xs truncate">
                        {enc.chiefComplaint || 'General Outpatient Consult'}
                      </td>

                      <td className="py-4 px-4">
                        {hasVitals ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-black">
                            Vitals Logged
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[9px] font-black">
                            Pending Vitals
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black border ${
                          enc.status === ConsultationStatus.COMPLETED
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : enc.status === ConsultationStatus.IN_CONSULTATION
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {enc.status.replace(/_/g, ' ')}
                        </span>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setSelectedEncounter(enc);
                              setIsVitalsOpen(true);
                            }}
                            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full font-bold text-[11px] transition shadow-xs"
                          >
                            Vitals
                          </button>

                          <button
                            onClick={() => {
                              setSelectedEncounter(enc);
                              setIsConsultationOpen(true);
                            }}
                            className="px-3.5 py-1.5 text-white rounded-full font-black text-[11px] transition shadow-xs"
                            style={{ backgroundColor: SECONDARY_COLOR }}
                          >
                            Consult
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record Vitals Modal */}
      <RecordVitalsModal
        encounter={selectedEncounter}
        isOpen={isVitalsOpen}
        onClose={() => {
          setIsVitalsOpen(false);
          setSelectedEncounter(null);
        }}
        onSubmit={handleRecordVitals}
      />

      {/* Consultation Modal */}
      <ConsultationModal
        encounter={selectedEncounter}
        isOpen={isConsultationOpen}
        onClose={() => {
          setIsConsultationOpen(false);
          setSelectedEncounter(null);
        }}
        onSubmit={handleCompleteConsultation}
      />
    </div>
  );
}
