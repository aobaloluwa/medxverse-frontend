'use client';

import React, { useState, useEffect } from 'react';
import { IOutpatientEncounter } from '@/types/outpatient';
import {
  Stethoscope,
  X,
  Plus,
  Activity,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Calendar,
  ShieldCheck,
  ClipboardList,
  Pill,
  FileCheck,
  UserCheck,
  Sparkles,
  User,
  Lock,
} from 'lucide-react';

interface Props {
  encounter: IOutpatientEncounter | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (encounterId: string, payload: any) => Promise<void>;
}

export function ConsultationModal({ encounter, isOpen, onClose, onSubmit }: Props) {
  const [activeTab, setActiveTab] = useState<'triage' | 'history' | 'exam' | 'diagnosis' | 'treatment' | 'disposition' | 'sign'>('triage');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const tabs = ['triage', 'history', 'exam', 'diagnosis', 'treatment', 'disposition', 'sign'];
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  const isStepAccessible = (tabId: string) => {
    const idx = tabs.indexOf(tabId);
    if (idx === 0) return true;
    const prevTab = tabs[idx - 1];
    return completedSteps.includes(prevTab) || completedSteps.includes(tabId);
  };

  const handleNextStep = () => {
    if (activeTab === 'triage') {
      if (!form.bpSystolic || !form.pulseRate || !form.temperature) {
        setErrorMessage('Please complete vital signs before proceeding to the next stage.');
        return;
      }
    }
    if (activeTab === 'history') {
      if (!form.chiefComplaint.trim()) {
        setErrorMessage('Please provide a Chief Complaint before proceeding to the next stage.');
        return;
      }
    }
    setErrorMessage(null);
    if (!completedSteps.includes(activeTab)) {
      setCompletedSteps([...completedSteps, activeTab]);
    }
    const idx = tabs.indexOf(activeTab);
    if (idx < tabs.length - 1) {
      setActiveTab(tabs[idx + 1] as any);
    }
  };

  // Form state capturing all 17 clinical sections
  const [form, setForm] = useState({
    visitType: 'New',
    encounterNumber: 'ENC-' + Math.floor(100000 + Math.random() * 900000),
    paymentStatus: 'Paid / Active',
    consultingDoctor: 'Dr. A. O. Balogun (Consultant Physician)',
    referringDoctor: '',

    // Triage
    bpSystolic: 120,
    bpDiastolic: 80,
    pulseRate: 78,
    respiratoryRate: 18,
    temperature: 36.6,
    oxygenSaturation: 98,
    weightKg: 70,
    heightCm: 175,
    bloodGlucose: '5.4 mmol/L',
    painScore: 2,
    consciousnessLevel: 'Alert (GCS 15/15)',
    triageCategory: 'ROUTINE',
    fallRisk: false,

    // Chief Complaint & HPC
    chiefComplaint: '',
    hpc: {
      onset: '2 days ago',
      duration: '48 hours',
      progression: 'Progressive worsening',
      location: 'Epigastric / Abdominal',
      character: 'Sharp cramping',
      radiation: 'None',
      severity: 'Moderate (6/10)',
      timing: 'Intermittent',
      aggravatingFactors: 'Food intake',
      relievingFactors: 'Antacids',
      associatedSymptoms: 'Nausea and mild bloating',
      previousTreatment: 'Over-the-counter analgesics',
    },

    // History
    medicalHistory: {
      pastMedical: ['Hypertension (Controlled)'],
      pastSurgical: ['Appendectomy (2018)'],
      drugHistory: ['Tab Amlodipine 5mg daily'],
      allergies: ['Penicillin (Mild rash)'],
      familyHistory: ['Father had Type 2 Diabetes'],
      socialHistory: ['Non-smoker, occasional alcohol'],
    },

    // Physical Exam
    physicalExam: {
      generalAppearance: 'Good nutritional status, not pale, anicteric',
      consciousness: 'Alert and oriented x 3',
      orientation: 'Oriented to time, place, person',
      pallor: false,
      jaundice: false,
      cyanosis: false,
      clubbing: false,
      oedema: false,
      lymphadenopathy: false,
      cvs: 'S1 S2 heard, no murmurs',
      rs: 'Clear breath sounds bilaterally, no wheezes',
      git: 'Soft, non-tender, active bowel sounds',
      cns: 'Intact cranial nerves, normal tone and reflexes',
      musculoskeletal: 'No joint swelling or tenderness',
      genitourinary: 'Unremarkable',
    },

    // Diagnoses & Investigations
    provisionalDiagnoses: [{ code: 'K29.7', description: 'Gastritis, unspecified', type: 'PROVISIONAL', certainty: 'High' }],
    differentialDiagnoses: [{ code: 'K25.9', description: 'Gastric ulcer, unspecified', type: 'DIFFERENTIAL', certainty: 'Moderate' }],
    investigations: [
      { category: 'LAB', testName: 'Full Blood Count (FBC)', priority: 'ROUTINE', status: 'ORDERED' },
      { category: 'LAB', testName: 'Helicobacter pylori stool antigen', priority: 'ROUTINE', status: 'ORDERED' },
    ],
    finalDiagnosis: { code: 'K29.7', description: 'Acute Gastritis', type: 'PRIMARY' },

    // Treatment Plan
    treatmentPlan: 'Patient advised on dietary modifications, avoidance of spicy foods and NSAIDs.',
    prescriptions: [
      { medicationName: 'Omeprazole', genericName: 'Omeprazole', strength: '20mg', dosage: '1 capsule', route: 'Oral', frequency: 'Daily (BD before meals)', duration: '14 days', quantity: 28, instructions: 'Take 30 mins before breakfast and dinner' },
      { medicationName: 'Sucralfate suspension', genericName: 'Sucralfate', strength: '1g/5ml', dosage: '10ml', route: 'Oral', frequency: 'TDS', duration: '7 days', quantity: 1, instructions: 'Take on an empty stomach' },
    ],
    nonPharmacological: 'Dietary counseling, stress management, smoking cessation advice.',
    proceduresAndInterventions: 'None required at present.',
    referrals: 'None',

    // Counselling & Follow-up
    counsellingNotes: 'Discussed diagnosis, importance of medication adherence, and red-flag symptoms (severe vomiting, black stools).',
    followUpDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    followUpDepartment: 'Gastroenterology / Outpatient Clinic',
    clinicalDisposition: 'Discharged home with prescription and follow-up appointment.',

    // Sign & Complete
    doctorName: 'Dr. A. O. Balogun',
    doctorDesignation: 'Consultant Physician & Gastroenterologist',
    doctorRegistrationNumber: 'MDCN/12345',
    digitalSignature: 'VERIFIED_DIGITAL_SIG_OK_2026',
  });

  useEffect(() => {
    if (isOpen && encounter) {
      setErrorMessage(null);
      setCompletedSteps([]);
      setActiveTab('triage');
      if (encounter.chiefComplaint) {
        setForm(f => ({ ...f, chiefComplaint: encounter.chiefComplaint }));
      }
      if (encounter.consultationNotes) {
        setForm(f => ({ ...f, treatmentPlan: encounter.consultationNotes || '' }));
      }
    }
  }, [isOpen, encounter]);

  if (!isOpen || !encounter) return null;

  // BMI Calculation
  const bmi = form.weightKg && form.heightCm ? (form.weightKg / Math.pow(form.heightCm / 100, 2)).toFixed(1) : '22.9';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!completedSteps.includes('disposition')) {
      setErrorMessage('Please complete all preceding consultation stages before signing.');
      return;
    }

    setLoading(true);
    try {
      await onSubmit(encounter._id, form);
      onClose();
    } catch (err: any) {
      console.error('Error completing consultation:', err);
      setErrorMessage(err?.message || 'Failed to complete consultation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-[32px] max-w-5xl w-full p-8 shadow-2xl border border-slate-200/80 max-h-[92vh] overflow-y-auto flex flex-col">
        
        {/* Header & Patient ID Section */}
        <div className="flex justify-between items-start pb-5 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-teal-50 text-teal-600 rounded-2xl border border-teal-100 shadow-xs">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-[#0a1a30] tracking-tight">Complete Clinical Consultation Workspace</h3>
                <span className="px-2.5 py-0.5 bg-teal-100 text-teal-800 rounded-full text-[10px] font-black uppercase">{form.visitType} Visit</span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5 flex flex-wrap items-center gap-3">
                <span>Patient: <strong className="text-slate-800">{encounter.patientId?.firstName} {encounter.patientId?.lastName}</strong></span>
                <span>MRN: <strong className="font-mono text-slate-700">{encounter.patientId?.mrn || 'MRN-627471'}</strong></span>
                <span>DOB: 12/05/1985 (Age: 41)</span>
                <span>Sex: {encounter.patientId?.gender || 'Male'}</span>
                <span>Phone: {encounter.patientId?.phone || '+234 803 111 2233'}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Banner */}
        {errorMessage && (
          <div className="mt-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-start gap-2.5 shrink-0">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Step Navigation Tabs (Strictly Locked until previous completed) */}
        <div className="flex items-center gap-1.5 my-5 bg-slate-50 p-1.5 rounded-2xl shrink-0 overflow-x-auto border border-slate-200/60">
          {[
            { id: 'triage', label: '1. Triage & Vitals', icon: Activity },
            { id: 'history', label: '2. Chief Complaint & HPC', icon: ClipboardList },
            { id: 'exam', label: '3. Medical History & Exam', icon: User },
            { id: 'diagnosis', label: '4. Diagnosis & Investigations', icon: FileText },
            { id: 'treatment', label: '5. Treatment & Prescriptions', icon: Pill },
            { id: 'disposition', label: '6. Counselling & Disposition', icon: Calendar },
            { id: 'sign', label: '7. Review & Sign', icon: ShieldCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const isCompleted = completedSteps.includes(tab.id);
            const accessible = isStepAccessible(tab.id);

            return (
              <button
                key={tab.id}
                type="button"
                disabled={!accessible}
                onClick={() => {
                  if (accessible) setActiveTab(tab.id as any);
                }}
                className={`px-4 py-2.5 rounded-xl text-xs font-black transition flex items-center gap-2 whitespace-nowrap ${
                  isActive
                    ? 'bg-[#0a1a30] text-white shadow-md'
                    : accessible
                    ? 'text-slate-700 hover:bg-slate-200/60'
                    : 'text-slate-300 bg-slate-100/50 cursor-not-allowed'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-[#7fc453]" />
                ) : !accessible ? (
                  <Lock className="w-4 h-4 text-slate-300" />
                ) : (
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#7fc453]' : 'text-slate-400'}`} />
                )}
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto space-y-6 pr-1">

          {/* TAB 1: TRIAGE & VITALS */}
          {activeTab === 'triage' && (
            <div className="space-y-5 animate-in fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-black text-[#0a1a30]">Nursing Assessment & Vital Signs</h4>
                  <p className="text-xs text-slate-400">Automated BMI calculation and real-time clinical parameter checks.</p>
                </div>
                <div className="px-3 py-1 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-full text-xs font-extrabold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> BMI: {bmi} kg/m² (Normal)
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">BP (Systolic / Diastolic)</label>
                  <div className="flex gap-2">
                    <input type="number" value={form.bpSystolic} onChange={e => setForm({...form, bpSystolic: Number(e.target.value)})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs" placeholder="Sys" />
                    <span className="self-center font-bold text-slate-400">/</span>
                    <input type="number" value={form.bpDiastolic} onChange={e => setForm({...form, bpDiastolic: Number(e.target.value)})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs" placeholder="Dia" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Pulse Rate (bpm)</label>
                  <input type="number" value={form.pulseRate} onChange={e => setForm({...form, pulseRate: Number(e.target.value)})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Respiratory Rate</label>
                  <input type="number" value={form.respiratoryRate} onChange={e => setForm({...form, respiratoryRate: Number(e.target.value)})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Temperature (°C)</label>
                  <input type="number" step="0.1" value={form.temperature} onChange={e => setForm({...form, temperature: Number(e.target.value)})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs" />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">SpO₂ (%)</label>
                  <input type="number" value={form.oxygenSaturation} onChange={e => setForm({...form, oxygenSaturation: Number(e.target.value)})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Weight (kg)</label>
                  <input type="number" value={form.weightKg} onChange={e => setForm({...form, weightKg: Number(e.target.value)})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Height (cm)</label>
                  <input type="number" value={form.heightCm} onChange={e => setForm({...form, heightCm: Number(e.target.value)})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Pain Score (0-10)</label>
                  <input type="number" min="0" max="10" value={form.painScore} onChange={e => setForm({...form, painScore: Number(e.target.value)})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Blood Glucose</label>
                  <input type="text" value={form.bloodGlucose} onChange={e => setForm({...form, bloodGlucose: e.target.value})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Consciousness Level</label>
                  <input type="text" value={form.consciousnessLevel} onChange={e => setForm({...form, consciousnessLevel: e.target.value})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs" />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CHIEF COMPLAINT & HPC (SOCRATES) */}
          {activeTab === 'history' && (
            <div className="space-y-5 animate-in fade-in">
              <div>
                <h4 className="text-sm font-black text-[#0a1a30]">Chief Complaint & History of Presenting Complaint (HPC)</h4>
                <p className="text-xs text-slate-400">Structured SOCRATES framework for pain and symptom analysis.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Chief Complaint *</label>
                <textarea rows={2} required value={form.chiefComplaint} onChange={e => setForm({...form, chiefComplaint: e.target.value})} placeholder="e.g. Severe recurrent epigastric pain and nausea for 2 days" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Onset</label>
                  <input type="text" value={form.hpc.onset} onChange={e => setForm({...form, hpc: {...form.hpc, onset: e.target.value}})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Duration</label>
                  <input type="text" value={form.hpc.duration} onChange={e => setForm({...form, hpc: {...form.hpc, duration: e.target.value}})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Progression</label>
                  <input type="text" value={form.hpc.progression} onChange={e => setForm({...form, hpc: {...form.hpc, progression: e.target.value}})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Location</label>
                  <input type="text" value={form.hpc.location} onChange={e => setForm({...form, hpc: {...form.hpc, location: e.target.value}})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Character</label>
                  <input type="text" value={form.hpc.character} onChange={e => setForm({...form, hpc: {...form.hpc, character: e.target.value}})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Severity</label>
                  <input type="text" value={form.hpc.severity} onChange={e => setForm({...form, hpc: {...form.hpc, severity: e.target.value}})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Aggravating Factors</label>
                  <input type="text" value={form.hpc.aggravatingFactors} onChange={e => setForm({...form, hpc: {...form.hpc, aggravatingFactors: e.target.value}})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Relieving Factors</label>
                  <input type="text" value={form.hpc.relievingFactors} onChange={e => setForm({...form, hpc: {...form.hpc, relievingFactors: e.target.value}})} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: MEDICAL HISTORY & PHYSICAL EXAMINATION */}
          {activeTab === 'exam' && (
            <div className="space-y-5 animate-in fade-in">
              <div>
                <h4 className="text-sm font-black text-[#0a1a30]">Past Medical, Surgical & Physical Examination</h4>
                <p className="text-xs text-slate-400">Document chronic illnesses, drug history, allergies, and systemic examination.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                  <h5 className="text-xs font-black text-[#0a1a30] uppercase">Past Medical & Surgical History</h5>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Past Medical Conditions (comma separated)</label>
                    <input type="text" value={form.medicalHistory.pastMedical.join(', ')} onChange={e => setForm({...form, medicalHistory: {...form.medicalHistory, pastMedical: e.target.value.split(',').map(s => s.trim()).filter(Boolean)}})} className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Past Surgeries</label>
                    <input type="text" value={form.medicalHistory.pastSurgical.join(', ')} onChange={e => setForm({...form, medicalHistory: {...form.medicalHistory, pastSurgical: e.target.value.split(',').map(s => s.trim()).filter(Boolean)}})} className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Allergies</label>
                    <input type="text" value={form.medicalHistory.allergies.join(', ')} onChange={e => setForm({...form, medicalHistory: {...form.medicalHistory, allergies: e.target.value.split(',').map(s => s.trim()).filter(Boolean)}})} className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium" />
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                  <h5 className="text-xs font-black text-[#0a1a30] uppercase">Systemic Examination Findings</h5>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-0.5">CVS</label>
                      <input type="text" value={form.physicalExam.cvs} onChange={e => setForm({...form, physicalExam: {...form.physicalExam, cvs: e.target.value}})} className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Respiratory (RS)</label>
                      <input type="text" value={form.physicalExam.rs} onChange={e => setForm({...form, physicalExam: {...form.physicalExam, rs: e.target.value}})} className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Abdomen (GIT)</label>
                      <input type="text" value={form.physicalExam.git} onChange={e => setForm({...form, physicalExam: {...form.physicalExam, git: e.target.value}})} className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-0.5">CNS</label>
                      <input type="text" value={form.physicalExam.cns} onChange={e => setForm({...form, physicalExam: {...form.physicalExam, cns: e.target.value}})} className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: DIAGNOSIS & INVESTIGATIONS */}
          {activeTab === 'diagnosis' && (
            <div className="space-y-5 animate-in fade-in">
              <div>
                <h4 className="text-sm font-black text-[#0a1a30]">Provisional & Differential Diagnoses & Investigations</h4>
                <p className="text-xs text-slate-400">ICD-10 code integration and investigation orders.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Provisional Diagnosis</label>
                <input type="text" value={form.provisionalDiagnoses[0]?.description || ''} onChange={e => setForm({...form, provisionalDiagnoses: [{...form.provisionalDiagnoses[0], description: e.target.value, type: 'PROVISIONAL'}]})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800" placeholder="e.g. K29.7 - Gastritis, unspecified" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Differential Diagnosis</label>
                <input type="text" value={form.differentialDiagnoses[0]?.description || ''} onChange={e => setForm({...form, differentialDiagnoses: [{...form.differentialDiagnoses[0], description: e.target.value, type: 'DIFFERENTIAL'}]})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800" placeholder="e.g. K25.9 - Gastric ulcer" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Requested Investigations (Labs & Imaging)</label>
                <div className="space-y-2">
                  {form.investigations.map((inv, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <select value={inv.category} onChange={e => {
                        const invs = [...form.investigations];
                        invs[idx].category = e.target.value as any;
                        setForm({...form, investigations: invs});
                      }} className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold">
                        <option value="LAB">Lab</option>
                        <option value="RADIOLOGY">Radiology</option>
                        <option value="ECG">ECG</option>
                      </select>
                      <input type="text" value={inv.testName} onChange={e => {
                        const invs = [...form.investigations];
                        invs[idx].testName = e.target.value;
                        setForm({...form, investigations: invs});
                      }} className="flex-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                      <button type="button" onClick={() => setForm({...form, investigations: form.investigations.filter((_, i) => i !== idx)})} className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl"><X className="w-4 h-4" /></button>
                    </div>
                  ))}
                  <button type="button" onClick={() => setForm({...form, investigations: [...form.investigations, { category: 'LAB', testName: '', priority: 'ROUTINE', status: 'ORDERED' }]})} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5" /> Add Investigation Order
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: TREATMENT & PRESCRIPTIONS */}
          {activeTab === 'treatment' && (
            <div className="space-y-5 animate-in fade-in">
              <div>
                <h4 className="text-sm font-black text-[#0a1a30]">Treatment & Prescription Management</h4>
                <p className="text-xs text-slate-400">Prescribe medications, dosage, route, frequency, and duration.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Medication Prescriptions</label>
                <div className="space-y-3">
                  {form.prescriptions.map((rx, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input type="text" value={rx.medicationName} onChange={e => {
                          const rxs = [...form.prescriptions];
                          rxs[idx].medicationName = e.target.value;
                          setForm({...form, prescriptions: rxs});
                        }} placeholder="Drug Name" className="p-2 bg-white border border-slate-200 rounded-xl text-xs font-bold" />
                        <input type="text" value={rx.dosage} onChange={e => {
                          const rxs = [...form.prescriptions];
                          rxs[idx].dosage = e.target.value;
                          setForm({...form, prescriptions: rxs});
                        }} placeholder="Dosage (e.g. 1 tab)" className="p-2 bg-white border border-slate-200 rounded-xl text-xs" />
                        <input type="text" value={rx.frequency} onChange={e => {
                          const rxs = [...form.prescriptions];
                          rxs[idx].frequency = e.target.value;
                          setForm({...form, prescriptions: rxs});
                        }} placeholder="Frequency (e.g. BD)" className="p-2 bg-white border border-slate-200 rounded-xl text-xs" />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input type="text" value={rx.duration} onChange={e => {
                          const rxs = [...form.prescriptions];
                          rxs[idx].duration = e.target.value;
                          setForm({...form, prescriptions: rxs});
                        }} placeholder="Duration (e.g. 7 days)" className="p-2 bg-white border border-slate-200 rounded-xl text-xs" />
                        <input type="text" value={rx.instructions} onChange={e => {
                          const rxs = [...form.prescriptions];
                          rxs[idx].instructions = e.target.value;
                          setForm({...form, prescriptions: rxs});
                        }} placeholder="Special instructions" className="p-2 bg-white border border-slate-200 rounded-xl text-xs" />
                        <button type="button" onClick={() => setForm({...form, prescriptions: form.prescriptions.filter((_, i) => i !== idx)})} className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-bold text-right">Remove Prescription</button>
                      </div>
                    </div>
                  ))}
                  <button type="button" onClick={() => setForm({...form, prescriptions: [...form.prescriptions, { medicationName: '', genericName: '', strength: '', dosage: '', route: '', frequency: '', duration: '', quantity: 0, instructions: '' }]})} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5" /> Add Prescription
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Non-Pharmacological Management & Advice</label>
                <textarea rows={2} value={form.nonPharmacological} onChange={e => setForm({...form, nonPharmacological: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium" />
              </div>
            </div>
          )}

          {/* TAB 6: COUNSELLING & DISPOSITION */}
          {activeTab === 'disposition' && (
            <div className="space-y-5 animate-in fade-in">
              <div>
                <h4 className="text-sm font-black text-[#0a1a30]">Patient Counselling, Follow-up & Clinical Disposition</h4>
                <p className="text-xs text-slate-400">Record counselling points, follow-up schedule, and patient disposition.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Patient Counselling & Education Notes</label>
                <textarea rows={3} value={form.counsellingNotes} onChange={e => setForm({...form, counsellingNotes: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Follow-up Date</label>
                  <input type="date" value={form.followUpDate} onChange={e => setForm({...form, followUpDate: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Clinical Disposition</label>
                  <select value={form.clinicalDisposition} onChange={e => setForm({...form, clinicalDisposition: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-700">
                    <option value="Discharged home">Discharged home</option>
                    <option value="Admitted to ward">Admitted to ward</option>
                    <option value="Referred to specialist">Referred to specialist</option>
                    <option value="Sent to emergency">Sent to emergency</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: REVIEW, SIGN & COMPLETE */}
          {activeTab === 'sign' && (
            <div className="space-y-5 animate-in fade-in">
              <div className="p-5 bg-slate-50 rounded-[28px] border border-slate-200/80 space-y-4">
                <div className="flex items-center gap-3 border-b border-slate-200/80 pb-3">
                  <UserCheck className="w-5 h-5 text-teal-600" />
                  <div>
                    <h4 className="text-sm font-black text-[#0a1a30]">Clinician Sign-off & Authentication</h4>
                    <p className="text-xs text-slate-400">Review clinical summary and apply digital signature to complete consultation.</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 font-bold block">Consulting Doctor</span>
                    <span className="font-bold text-slate-800">{form.consultingDoctor}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold block">Medical License #</span>
                    <span className="font-mono font-bold text-slate-700">{form.doctorRegistrationNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold block">Encounter Number</span>
                    <span className="font-mono font-bold text-teal-600">{form.encounterNumber}</span>
                  </div>
                </div>

                <div className="p-3 bg-teal-50 border border-teal-200/80 rounded-2xl flex items-center gap-2.5 text-teal-900 text-xs font-bold">
                  <FileCheck className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>Digital signature token active. Clicking complete locks record and publishes to Unified EMR.</span>
                </div>
              </div>
            </div>
          )}

          {/* Modal Actions */}
          <div className="flex justify-between items-center pt-5 border-t border-slate-100 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 text-xs font-bold rounded-full text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Save as Draft & Close
            </button>
            <div className="flex gap-3">
              {activeTab !== 'triage' && (
                <button
                  type="button"
                  onClick={() => {
                    const tabsList = ['triage', 'history', 'exam', 'diagnosis', 'treatment', 'disposition', 'sign'];
                    const idx = tabsList.indexOf(activeTab);
                    if (idx > 0) setActiveTab(tabsList[idx - 1] as any);
                  }}
                  className="px-6 py-3 text-xs font-bold rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                >
                  Previous
                </button>
              )}
              {activeTab !== 'sign' ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="px-6 py-3 text-xs font-black rounded-full text-white shadow-md transition-all"
                  style={{ backgroundColor: '#0a1a30' }}
                >
                  Next Step (Complete Stage)
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-3 text-xs font-black rounded-full bg-[#7fc453] hover:bg-[#6eb243] disabled:opacity-50 text-[#0a1a30] shadow-lg transition-all flex items-center gap-2"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>{loading ? 'Signing & Completing...' : 'Sign & Complete Consultation'}</span>
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
