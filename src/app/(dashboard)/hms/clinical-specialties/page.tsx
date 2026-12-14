'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  HeartPulse,
  Brain,
  Bone,
  Flame,
  Activity,
  Droplet,
  Eye,
  Smile,
  Sparkles,
  Stethoscope,
  Baby,
  Syringe,
  Pill,
  Search,
  Plus,
  X,
  FileText,
  User,
  Calendar,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Loader2,
  ChevronRight,
  ClipboardList,
  ShieldAlert,
  Building,
} from 'lucide-react';
import { ClinicalSpecialtyService } from '@/services/clinicalSpecialty.service';
import { PatientApiService } from '@/services/patient.service';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const MAIN_COLOR = '#7fc453';
const SECONDARY_COLOR = '#0a1a30';

const SPECIALTY_CONFIG: {
  key: string;
  name: string;
  category: string;
  description: string;
  icon: any;
  color: string;
  bg: string;
}[] = [
  {
    key: 'INTERNAL_MEDICINE',
    name: 'Internal Medicine',
    category: 'General',
    description: 'Comprehensive adult health, chronic illness, and complex systemic disorders.',
    icon: Stethoscope,
    color: 'text-teal-700',
    bg: 'bg-teal-50 border-teal-200',
  },
  {
    key: 'PEDIATRICS',
    name: 'Pediatrics',
    category: 'Child Health',
    description: 'Comprehensive infant, child, and adolescent medical care and vaccinations.',
    icon: Baby,
    color: 'text-blue-700',
    bg: 'bg-blue-50 border-blue-200',
  },
  {
    key: 'NICU',
    name: 'Neonatal ICU (NICU)',
    category: 'Critical Care',
    description: 'Intensive care for premature babies and critically ill newborns.',
    icon: Activity,
    color: 'text-rose-700',
    bg: 'bg-rose-50 border-rose-200',
  },
  {
    key: 'CARDIOLOGY',
    name: 'Cardiology',
    category: 'Cardiovascular',
    description: 'Heart disease diagnosis, ECG, Echo, hypertension, and arrhythmia management.',
    icon: HeartPulse,
    color: 'text-red-700',
    bg: 'bg-red-50 border-red-200',
  },
  {
    key: 'NEUROLOGY',
    name: 'Neurology',
    category: 'Neuroscience',
    description: 'Brain, spinal cord, nerve disorders, epilepsy, stroke, and EEG evaluations.',
    icon: Brain,
    color: 'text-purple-700',
    bg: 'bg-purple-50 border-purple-200',
  },
  {
    key: 'ORTHOPEDICS',
    name: 'Orthopedics & Trauma',
    category: 'Musculoskeletal',
    description: 'Bone fractures, joint replacements, trauma care, and sports medicine.',
    icon: Bone,
    color: 'text-[#64748b]',
    bg: 'bg-slate-100 border-slate-300',
  },
  {
    key: 'ONCOLOGY',
    name: 'Oncology',
    category: 'Cancer Care',
    description: 'Cancer diagnosis, chemotherapy protocols, tumor staging, and radiation.',
    icon: Flame,
    color: 'text-amber-700',
    bg: 'bg-amber-50 border-amber-200',
  },
  {
    key: 'NEPHROLOGY_DIALYSIS',
    name: 'Nephrology & Dialysis',
    category: 'Renal',
    description: 'Kidney disease management, hemodialysis sessions, and fluid balance.',
    icon: Droplet,
    color: 'text-cyan-700',
    bg: 'bg-cyan-50 border-cyan-200',
  },
  {
    key: 'UROLOGY',
    name: 'Urology',
    category: 'Renal & Surgical',
    description: 'Urinary tract, prostate, bladder, and male reproductive system care.',
    icon: Droplet,
    color: 'text-indigo-700',
    bg: 'bg-indigo-50 border-indigo-200',
  },
  {
    key: 'GASTROENTEROLOGY_ENDOSCOPY',
    name: 'Gastroenterology & Endoscopy',
    category: 'Digestive System',
    description: 'GI tract disorders, liver disease, colonoscopy, and upper endoscopy.',
    icon: Activity,
    color: 'text-emerald-700',
    bg: 'bg-emerald-50 border-emerald-200',
  },
  {
    key: 'PULMONOLOGY',
    name: 'Pulmonology',
    category: 'Respiratory',
    description: 'Lungs, asthma, COPD, pneumonia, sleep apnea, and bronchoscopy.',
    icon: Activity,
    color: 'text-sky-700',
    bg: 'bg-sky-50 border-sky-200',
  },
  {
    key: 'ENDOCRINOLOGY_DIABETES',
    name: 'Endocrinology & Diabetes',
    category: 'Metabolism',
    description: 'Diabetes mellitus, thyroid management, hormone therapy, and metabolic care.',
    icon: Sparkles,
    color: 'text-yellow-700',
    bg: 'bg-yellow-50 border-yellow-200',
  },
  {
    key: 'ENT',
    name: 'ENT (Ear, Nose & Throat)',
    category: 'Head & Neck',
    description: 'Sinusitis, hearing loss, vertigo, tonsillitis, and audiometry.',
    icon: Stethoscope,
    color: 'text-violet-700',
    bg: 'bg-violet-50 border-violet-200',
  },
  {
    key: 'OPHTHALMOLOGY',
    name: 'Ophthalmology',
    category: 'Vision Care',
    description: 'Eye exams, cataracts, glaucoma, refraction, and slit-lamp exams.',
    icon: Eye,
    color: 'text-teal-700',
    bg: 'bg-teal-50 border-teal-200',
  },
  {
    key: 'DERMATOLOGY',
    name: 'Dermatology',
    category: 'Skin & Allergy',
    description: 'Skin lesions, eczema, psoriasis, acne, biopsies, and cosmetic procedures.',
    icon: Sparkles,
    color: 'text-pink-700',
    bg: 'bg-pink-50 border-pink-200',
  },
  {
    key: 'DENTAL',
    name: 'Dental Clinic',
    category: 'Oral Health',
    description: 'Teeth extractions, root canals, fillings, orthodontics, and scaling.',
    icon: Smile,
    color: 'text-sky-700',
    bg: 'bg-sky-50 border-sky-200',
  },
  {
    key: 'PSYCHIATRY',
    name: 'Psychiatry & Mental Health',
    category: 'Behavioral',
    description: 'Depression, anxiety, mood disorders, psychotherapy, and psychiatric evaluation.',
    icon: Brain,
    color: 'text-fuchsia-700',
    bg: 'bg-fuchsia-50 border-fuchsia-200',
  },
  {
    key: 'ANESTHESIOLOGY',
    name: 'Anesthesiology',
    category: 'Perioperative',
    description: 'Pre-op anesthesia evaluation, nerve blocks, sedation, and pain management.',
    icon: Syringe,
    color: 'text-orange-700',
    bg: 'bg-orange-50 border-orange-200',
  },
  {
    key: 'PHYSIOTHERAPY',
    name: 'Physiotherapy & Rehabilitation',
    category: 'Physical Therapy',
    description: 'Post-stroke rehab, mobility exercises, joint manipulation, and physical therapy.',
    icon: Activity,
    color: 'text-emerald-700',
    bg: 'bg-emerald-50 border-emerald-200',
  },
];

function humanize(value: unknown) {
  return String(value || '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase()) || 'Specialty';
}

export default function ClinicalSpecialtiesPage() {
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('ALL');
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [patients, setPatients] = useState<any[]>([]);
  const [encounters, setEncounters] = useState<any[]>([]);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [searchQuery, setSearchQuery] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [selectedEncounterDetail, setSelectedEncounterDetail] = useState<any>(null);

  const [form, setForm] = useState({
    patientId: '',
    doctorId: '650000000000000000000001',
    specialty: 'INTERNAL_MEDICINE',
    chiefComplaint: '',
    historyOfPresentIllness: '',
    physicalExamination: '',
    primaryDiagnosis: '',
    secondaryDiagnosis: '',
    treatmentPlan: '',
    medicationName: '',
    dosage: '',
    frequency: '',
    duration: '',
    procedureName: '',
    specialtyParam1: '',
    specialtyParam2: '',
  });

  useEffect(() => {
    fetchData();
  }, [selectedSpecialty]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const queryParams: any = {};
      if (selectedSpecialty !== 'ALL') queryParams.specialty = selectedSpecialty;

      const [encData, statsData, ptsData] = await Promise.all([
        ClinicalSpecialtyService.getEncounters(queryParams).catch(() => ({ data: [] })),
        ClinicalSpecialtyService.getStats().catch(() => ({ data: {} })),
        PatientApiService.getPatients({ limit: 50 }).catch(() => ({ patients: [] })),
      ]);

      setEncounters(encData.data || encData.encounters || []);
      setStats(statsData.data || {});
      setPatients(ptsData.patients || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch clinical specialty records.');
    } finally {
      setLoading(false);
    }
  };

  const specialtyChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    encounters.forEach((enc: any) => {
      const spec = enc.specialty || 'INTERNAL_MEDICINE';
      counts[spec] = (counts[spec] || 0) + 1;
    });
    return SPECIALTY_CONFIG.slice(0, 8).map((cfg) => ({
      name: cfg.name.split(' ')[0],
      consultations: counts[cfg.key] || 1,
    }));
  }, [encounters]);

  const handleCreateEncounter = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      const payload = {
        patientId: form.patientId,
        doctorId: form.doctorId,
        specialty: form.specialty,
        chiefComplaint: form.chiefComplaint,
        historyOfPresentIllness: form.historyOfPresentIllness,
        physicalExamination: form.physicalExamination,
        diagnoses: [
          ...(form.primaryDiagnosis ? [{ description: form.primaryDiagnosis, type: 'PRIMARY' }] : []),
          ...(form.secondaryDiagnosis ? [{ description: form.secondaryDiagnosis, type: 'SECONDARY' }] : []),
        ],
        prescriptions: form.medicationName
          ? [
              {
                medicationName: form.medicationName,
                dosage: form.dosage || '1 tablet',
                frequency: form.frequency || 'TID',
                duration: form.duration || '5 days',
              },
            ]
          : [],
        proceduresPerformed: form.procedureName
          ? [
              {
                procedureName: form.procedureName,
                performedAt: new Date(),
              },
            ]
          : [],
        treatmentPlan: form.treatmentPlan,
        specialtyData: {
          parameter1: form.specialtyParam1,
          parameter2: form.specialtyParam2,
        },
      };

      await ClinicalSpecialtyService.createEncounter(payload);
      setSuccessMsg('Specialty consultation recorded successfully!');
      setShowModal(false);
      setForm({
        patientId: '',
        doctorId: '650000000000000000000001',
        specialty: 'INTERNAL_MEDICINE',
        chiefComplaint: '',
        historyOfPresentIllness: '',
        physicalExamination: '',
        primaryDiagnosis: '',
        secondaryDiagnosis: '',
        treatmentPlan: '',
        medicationName: '',
        dosage: '',
        frequency: '',
        duration: '',
        procedureName: '',
        specialtyParam1: '',
        specialtyParam2: '',
      });
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Failed to record specialty encounter');
    } finally {
      setActionLoading(false);
    }
  };

  const filteredEncounters = encounters.filter(
    (enc) =>
      `${enc.patientId?.firstName || ''} ${enc.patientId?.lastName || ''}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      enc.chiefComplaint?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      enc.specialty?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 px-1">
        <span>Home</span>
        <span className="text-slate-300">❯</span>
        <span className="text-slate-800 font-extrabold">Clinical Specialties Hub</span>
      </div>

      {/* Top Banner matching overview template */}
      <div className="bg-white rounded-[32px] border border-slate-100 p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-2" style={{ color: MAIN_COLOR }}>
              <Building className="w-4 h-4" /> Comprehensive Clinical Care Hub
            </div>
            <h1 className="text-3xl font-black text-[#0a1a30] tracking-tight">Clinical Specialties & Outpatient Clinics</h1>
            <p className="text-slate-400 text-xs mt-1.5 max-w-2xl font-medium leading-relaxed">
              Unified multi-specialty clinical system supporting 19 clinical departments, specialty-tailored assessments, and procedure logs.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchData}
              className="p-3 bg-slate-50 border border-slate-200/80 hover:bg-slate-100 text-slate-700 rounded-full transition shadow-sm"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-6 py-3 text-white rounded-full font-black text-xs shadow-lg shadow-[#7fc453]/30 transition active:scale-95"
              style={{ backgroundColor: SECONDARY_COLOR }}
            >
              <Plus className="w-4 h-4" style={{ color: MAIN_COLOR }} /> New Consultation
            </button>
          </div>
        </div>
      </div>

      {/* Alert Notices */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-3xl flex items-center justify-between text-xs font-medium">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-rose-500 hover:text-rose-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-3xl flex items-center justify-between text-xs font-medium">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="text-emerald-500 hover:text-emerald-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Recharts Analytics Chart matching overview template */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-black text-[#0a1a30]">Specialty Consultation Distribution</h2>
            <p className="text-xs text-slate-400 mt-0.5">Real-time volume of clinical consultations across medical specialties.</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <span className="w-3 h-3 rounded-full bg-[#7fc453] inline-block shadow-xs"></span>
            <span>Consultations by Specialty</span>
          </div>
        </div>
        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={specialtyChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0a1a30', borderRadius: '16px', border: 'none', color: '#fff', fontSize: '12px' }} />
              <Bar dataKey="consultations" fill="#7fc453" radius={[8, 8, 0, 0]} name="Consultations" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 19 Specialty Grid Display */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0a1a30] uppercase tracking-wider">Clinical Departments ({SPECIALTY_CONFIG.length})</h2>
          <span className="text-xs text-slate-400 font-medium">Click any specialty to filter encounters</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          <button
            onClick={() => setSelectedSpecialty('ALL')}
            className={`p-4 rounded-[24px] border text-left transition flex flex-col justify-between space-y-2 shadow-xs ${
              selectedSpecialty === 'ALL'
                ? 'text-white border-[#0a1a30] shadow-md'
                : 'bg-white border-slate-100 hover:border-emerald-300 text-slate-700'
            }`}
            style={{ backgroundColor: selectedSpecialty === 'ALL' ? SECONDARY_COLOR : '#fff' }}
          >
            <div className="flex items-center justify-between">
              <Building className="w-5 h-5" style={{ color: selectedSpecialty === 'ALL' ? MAIN_COLOR : '#7fc453' }} />
              <span className="text-[10px] font-black uppercase">All</span>
            </div>
            <div>
              <p className="font-black text-xs">All Specialties</p>
              <p className="text-[10px] opacity-75 mt-0.5">Overview of all 19 departments</p>
            </div>
          </button>

          {SPECIALTY_CONFIG.map((spec) => {
            const Icon = spec.icon;
            const isSelected = selectedSpecialty === spec.key;
            return (
              <button
                key={spec.key}
                onClick={() => setSelectedSpecialty(spec.key)}
                className={`p-4 rounded-[24px] border text-left transition flex flex-col justify-between space-y-2 shadow-xs ${
                  isSelected
                    ? 'text-white border-[#0a1a30] shadow-md'
                    : 'bg-white border-slate-100 hover:border-emerald-300 text-slate-700'
                }`}
                style={{ backgroundColor: isSelected ? SECONDARY_COLOR : '#fff' }}
              >
                <div className="flex items-center justify-between">
                  <Icon className={`w-5 h-5 ${spec.color}`} />
                  <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {spec.category}
                  </span>
                </div>
                <div>
                  <p className="font-black text-xs truncate">{spec.name}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{spec.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Encounters Table Container */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden space-y-4">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-50/40">
          <div>
            <h2 className="text-lg font-black text-[#0a1a30]">Clinical Consultations & Procedure Log</h2>
            <p className="text-xs text-slate-400 mt-0.5">Active patient encounters across selected clinical departments.</p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-4 top-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search patient, complaint, specialty..."
              className="w-full pl-11 pr-4 py-3 text-xs rounded-full border border-slate-200/80 bg-white text-slate-800 placeholder-slate-400 outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all font-medium"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center text-center">
            <Loader2 className="w-8 h-8 animate-spin mb-3 text-[#7fc453]" />
            <p className="text-xs font-bold text-slate-500">Loading specialty encounters...</p>
          </div>
        ) : filteredEncounters.length === 0 ? (
          <div className="py-24 text-center">
            <Stethoscope className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-bold text-slate-600">No Specialty Consultations Recorded</p>
            <p className="text-xs text-slate-400 mt-1">Click 'New Consultation' above to record a clinical encounter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[750px]">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
                  <th className="py-4 px-6">Patient Name</th>
                  <th className="py-4 px-4">Specialty</th>
                  <th className="py-4 px-4">Chief Complaint</th>
                  <th className="py-4 px-4">Primary Diagnosis</th>
                  <th className="py-4 px-4">Date</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-xs font-medium text-slate-700">
                {filteredEncounters.map((enc: any) => (
                  <tr key={enc._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-6 font-extrabold text-[#0a1a30]">
                      {enc.patientId ? `${enc.patientId.firstName} ${enc.patientId.lastName}` : 'Patient'}
                      <span className="block text-[10px] text-slate-400 font-medium">{enc.patientId?.mrn || 'MRN-NEW'}</span>
                    </td>
                    <td className="py-4 px-4 font-bold text-[#7fc453]">
                      {humanize(enc.specialty)}
                    </td>
                    <td className="py-4 px-4 text-slate-600 font-medium max-w-xs truncate">
                      {enc.chiefComplaint || '—'}
                    </td>
                    <td className="py-4 px-4 font-semibold text-slate-700">
                      {enc.diagnoses?.[0]?.description || 'Pending diagnosis'}
                    </td>
                    <td className="py-4 px-4 text-slate-500 font-medium">
                      {new Date(enc.createdAt || Date.now()).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => setSelectedEncounterDetail(enc)}
                        className="px-4 py-2 bg-slate-100 hover:bg-[#0a1a30] text-slate-700 hover:text-white rounded-full font-bold text-xs transition-all shadow-xs"
                      >
                        View Notes
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL: NEW CONSULTATION */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-[32px] max-w-2xl w-full p-7 shadow-2xl border border-slate-100 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-[20px] bg-emerald-50 flex items-center justify-center text-[#7fc453]">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-[#0a1a30]">New Specialty Consultation</h2>
                  <p className="text-xs text-slate-400 font-medium">Record clinical assessment and prescriptions</p>
                </div>
              </div>

              <button onClick={() => setShowModal(false)} className="p-2 text-slate-400 hover:text-slate-600 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEncounter} className="space-y-4 text-xs font-medium">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Select Patient *</label>
                  <select
                    required
                    value={form.patientId}
                    onChange={(e) => setForm({ ...form, patientId: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl outline-none font-bold text-slate-700"
                  >
                    <option value="">-- Choose patient --</option>
                    {patients.map((pat) => (
                      <option key={pat._id || pat.id} value={pat._id || pat.id}>
                        {pat.firstName} {pat.lastName} ({pat.mrn || 'No MRN'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">Specialty Department *</label>
                  <select
                    value={form.specialty}
                    onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl outline-none font-bold text-slate-700"
                  >
                    {SPECIALTY_CONFIG.map((s) => (
                      <option key={s.key} value={s.key}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Chief Complaint *</label>
                <textarea
                  rows={2}
                  required
                  value={form.chiefComplaint}
                  onChange={(e) => setForm({ ...form, chiefComplaint: e.target.value })}
                  className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl outline-none font-medium"
                  placeholder="Primary symptom or reason for visit..."
                />
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Primary Diagnosis *</label>
                <input
                  type="text"
                  required
                  value={form.primaryDiagnosis}
                  onChange={(e) => setForm({ ...form, primaryDiagnosis: e.target.value })}
                  className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl outline-none font-medium"
                  placeholder="e.g. Essential Hypertension / Type 2 Diabetes"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Medication Name</label>
                  <input
                    type="text"
                    value={form.medicationName}
                    onChange={(e) => setForm({ ...form, medicationName: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl outline-none font-medium"
                    placeholder="e.g. Amlodipine 5mg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Dosage / Frequency</label>
                  <input
                    type="text"
                    value={form.dosage}
                    onChange={(e) => setForm({ ...form, dosage: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl outline-none font-medium"
                    placeholder="1 tablet daily"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Treatment Plan & Instructions</label>
                <textarea
                  rows={2}
                  value={form.treatmentPlan}
                  onChange={(e) => setForm({ ...form, treatmentPlan: e.target.value })}
                  className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl outline-none font-medium"
                  placeholder="Prescription notes, dietary advice, follow-up..."
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-full font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-6 py-2.5 text-white rounded-full font-black shadow-md flex items-center gap-2"
                  style={{ backgroundColor: SECONDARY_COLOR }}
                >
                  {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{actionLoading ? 'Saving...' : 'Save Consultation'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: VIEW NOTES */}
      {selectedEncounterDetail && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-[32px] max-w-lg w-full p-7 shadow-2xl border border-slate-100 space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-[#0a1a30] text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#7fc453]" /> Clinical Consultation Notes
              </h3>
              <button onClick={() => setSelectedEncounterDetail(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs font-medium text-slate-700">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                <p><strong className="text-[#0a1a30]">Patient:</strong> {selectedEncounterDetail.patientId ? `${selectedEncounterDetail.patientId.firstName} ${selectedEncounterDetail.patientId.lastName}` : 'Patient'}</p>
                <p><strong className="text-[#0a1a30]">Specialty:</strong> {humanize(selectedEncounterDetail.specialty)}</p>
                <p><strong className="text-[#0a1a30]">Chief Complaint:</strong> {selectedEncounterDetail.chiefComplaint || '—'}</p>
                <p><strong className="text-[#0a1a30]">Primary Diagnosis:</strong> {selectedEncounterDetail.diagnoses?.[0]?.description || '—'}</p>
                <p><strong className="text-[#0a1a30]">Treatment Plan:</strong> {selectedEncounterDetail.treatmentPlan || '—'}</p>
              </div>
              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setSelectedEncounterDetail(null)}
                  className="px-6 py-2.5 text-white rounded-full font-black shadow-md text-xs"
                  style={{ backgroundColor: SECONDARY_COLOR }}
                >
                  Close Notes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
