'use client';

import React, { useState, useEffect } from 'react';
import {
  UserPlus,
  Activity,
  ListOrdered,
  BedDouble,
  Share2,
  Users,
  Search,
  Plus,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Printer,
  X,
  Phone,
  Shield,
  User,
  RefreshCw,
  AlertCircle,
  LogIn,
  LogOut,
  Building,
  HeartPulse,
  ChevronRight,
  FileText,
  BadgeAlert,
  Loader2,
} from 'lucide-react';
import { FrontDeskService } from '@/services/frontDesk.service';
import { PatientApiService } from '@/services/patient.service';
import { IPatient } from '@/types/patient';
import SearchablePatientSelect from '@/components/common/SearchablePatientSelect';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const MAIN_COLOR = '#7fc453';
const SECONDARY_COLOR = '#0a1a30';

export default function FrontDeskPage() {
  const [activeTab, setActiveTab] = useState<'registration' | 'queue' | 'admissions' | 'referrals' | 'visitors'>('registration');
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const getRealArrivalChartData = () => {
    const resultDays: { dateKey: string; label: string; admissions: number; waiting: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateKey = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      resultDays.push({ dateKey, label, admissions: 0, waiting: 0 });
    }

    const map = new Map<string, { admissions: number; waiting: number }>();
    resultDays.forEach((item) => {
      map.set(item.dateKey, { admissions: 0, waiting: 0 });
    });

    admissions.forEach((a: any) => {
      const createdAt = a.createdAt || a.admittedAt || a.date;
      if (createdAt) {
        const dateKey = new Date(createdAt).toISOString().slice(0, 10);
        if (map.has(dateKey)) {
          const current = map.get(dateKey)!;
          current.admissions += 1;
        }
      }
    });

    queueTickets.forEach((q: any) => {
      const createdAt = q.createdAt || q.date;
      if (createdAt) {
        const dateKey = new Date(createdAt).toISOString().slice(0, 10);
        if (map.has(dateKey) && q.status === 'WAITING') {
          const current = map.get(dateKey)!;
          current.waiting += 1;
        }
      }
    });

    return resultDays.map((item) => {
      const counts = map.get(item.dateKey)!;
      return {
        day: item.label,
        admissions: counts.admissions,
        waiting: counts.waiting,
      };
    });
  };

  // Stats
  const [stats, setStats] = useState({
    totalPatients: 0,
    queueWaiting: 0,
    activeAdmissions: 0,
    pendingReferrals: 0,
    activeVisitors: 0,
  });

  // State collections
  const [patients, setPatients] = useState<IPatient[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [queueTickets, setQueueTickets] = useState<any[]>([]);
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [referrals, setReferrals] = useState<any[]>([]);
  const [visitors, setVisitors] = useState<any[]>([]);

  // Modals
  const [showRegModal, setShowRegModal] = useState(false);
  const [showQueueModal, setShowQueueModal] = useState(false);
  const [showAdmissionModal, setShowAdmissionModal] = useState(false);
  const [showDischargeModal, setShowDischargeModal] = useState(false);
  const [selectedAdmission, setSelectedAdmission] = useState<any>(null);
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [showVisitorModal, setShowVisitorModal] = useState(false);
  const [printedPass, setPrintedPass] = useState<any>(null);
  const [printedReferral, setPrintedReferral] = useState<any>(null);

  // Form states
  const [regForm, setRegForm] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: 'MALE',
    phone: '',
    email: '',
    address: '',
    bloodGroup: 'O+',
    genotype: 'AA',
    emergencyContact: { name: '', phone: '', relationship: 'FAMILY' },
  });

  const [queueForm, setQueueForm] = useState({
    patientId: '',
    providerId: '650000000000000000000001',
    department: 'Outpatient',
    priority: 'ROUTINE',
    notes: '',
  });

  const [admissionForm, setAdmissionForm] = useState({
    patientId: '',
    admittingDoctorId: '650000000000000000000001',
    wardId: '',
    bedNumber: '',
    bedType: 'GENERAL',
    admissionReason: '',
  });

  const [wards, setWards] = useState<any[]>([]);
  const [beds, setBeds] = useState<any[]>([]);
  const [loadingBeds, setLoadingBeds] = useState(false);

  const loadWardsAndBeds = async () => {
    try {
      const wardsRes = await FrontDeskService.getWards();
      const fetchedWards = Array.isArray(wardsRes) ? wardsRes : (wardsRes.wards || wardsRes.data || []);
      setWards(fetchedWards);
      if (fetchedWards.length > 0 && !admissionForm.wardId) {
        setAdmissionForm(f => ({ ...f, wardId: fetchedWards[0]._id || fetchedWards[0].id }));
      }
    } catch (err) {
      console.error('Failed to load wards', err);
    }
  };

  const loadBedsForWard = async (wardId: string) => {
    if (!wardId) return;
    try {
      setLoadingBeds(true);
      const bedsRes = await FrontDeskService.getBeds(wardId);
      const fetchedBeds = Array.isArray(bedsRes) ? bedsRes : (bedsRes.beds || bedsRes.data || []);
      setBeds(fetchedBeds);
      const availableBeds = fetchedBeds.filter((b: any) => !b.status || b.status === 'AVAILABLE' || b.status === 'Available');
      if (availableBeds.length > 0) {
        setAdmissionForm(f => ({ ...f, bedNumber: availableBeds[0].bedNumber }));
      } else {
        setAdmissionForm(f => ({ ...f, bedNumber: '' }));
      }
    } catch (err) {
      console.error('Failed to load beds', err);
    } finally {
      setLoadingBeds(false);
    }
  };

  useEffect(() => {
    if (showAdmissionModal) {
      void loadWardsAndBeds();
    }
  }, [showAdmissionModal]);

  useEffect(() => {
    if (admissionForm.wardId) {
      void loadBedsForWard(admissionForm.wardId);
    }
  }, [admissionForm.wardId]);

  const [dischargeSummary, setDischargeSummary] = useState('');

  const [referralForm, setReferralForm] = useState({
    patientId: '',
    type: 'OUTWARD',
    referringFacility: 'MedXVerse Central Hospital',
    receivingFacility: '',
    referringDoctorName: 'Dr. A. O. Balogun',
    receivingDoctorName: '',
    specialtyRequired: 'Cardiology',
    primaryDiagnosis: 'Acute Coronary Syndrome / STEMI',
    admissionReason: 'Admitted to IPD Male Medical Ward for 5 days. Stabilized on inotropes & IV fluids.',
    bp: '135/85',
    hr: '82',
    temp: '36.8',
    spo2: '98%',
    treatmentGiven: 'Tab Aspirin 75mg daily, Inj Clexane 60mg SC bd, Supplemental O2 2L/min via nasal cannula.',
    reason: 'Requires urgent Coronary Angiography and PCI at Tertiary Cardiac Cath Lab.',
    urgency: 'URGENT',
    transportRequired: true,
    notes: '',
  });

  const [visitorForm, setVisitorForm] = useState({
    patientId: '',
    visitorName: '',
    visitorPhone: '',
    visitorIdNumber: '',
    relationship: 'FAMILY',
    wardId: 'WARD-A',
    bedNumber: 'A-101',
    validHours: 8,
    notes: '',
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ptsData, queueData, admData, refData, visData] = await Promise.all([
        PatientApiService.getPatients({ limit: 50 }).catch(() => ({ patients: [], total: 0 })),
        FrontDeskService.getQueue().catch(() => ({ data: [] })),
        FrontDeskService.getAdmissions().catch(() => ({ admissions: [], total: 0 })),
        FrontDeskService.getReferrals().catch(() => ({ data: [] })),
        FrontDeskService.getVisitorPasses().catch(() => ({ data: [] })),
      ]);

      const fetchedPatients = (ptsData as any).patients || [];
      const fetchedQueue = (queueData as any).data?.tickets || (queueData as any).tickets || (queueData as any).data || [];
      const fetchedAdmissions = Array.isArray(admData) ? admData : ((admData as any).data?.admissions || (admData as any).admissions || (admData as any).data || []);
      const fetchedReferrals = (refData as any).data?.referrals || (refData as any).referrals || (refData as any).data || [];
      const fetchedVisitors = (visData as any).data?.passes || (visData as any).passes || (visData as any).data || [];

      setPatients(fetchedPatients);
      setQueueTickets(fetchedQueue);
      setAdmissions(fetchedAdmissions);
      setReferrals(fetchedReferrals);
      setVisitors(fetchedVisitors);

      setStats({
        totalPatients: ptsData.total || fetchedPatients.length,
        queueWaiting: fetchedQueue.filter((q: any) => q.status === 'WAITING').length,
        activeAdmissions: fetchedAdmissions.filter((a: any) => a.status === 'ADMITTED').length,
        pendingReferrals: fetchedReferrals.filter((r: any) => r.status === 'PENDING').length,
        activeVisitors: fetchedVisitors.filter((v: any) => v.status === 'CHECKED_IN').length,
      });
    } catch (err: any) {
      setError(err.message || 'Failed to load Front Desk data');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      await PatientApiService.registerPatient(regForm as any);
      setSuccessMsg('Patient registered successfully!');
      setShowRegModal(false);
      setRegForm({
        firstName: '',
        lastName: '',
        dateOfBirth: '',
        gender: 'MALE',
        phone: '',
        email: '',
        address: '',
        bloodGroup: 'O+',
        genotype: 'AA',
        emergencyContact: { name: '', phone: '', relationship: 'FAMILY' },
      });
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setActionLoading(false);
    }
  };

  const renderPatientName = (record: any) => {
    const pat = record.patient || record.patientId;
    if (typeof pat === 'object' && pat) {
      return `${pat.firstName || ''} ${pat.lastName || ''}`.trim() || 'Patient';
    }
    const found = patients.find((p: any) => (p._id || p.id) === pat);
    if (found) {
      return `${found.firstName} ${found.lastName}`;
    }
    return record.patientName || 'Patient';
  };

  const handleIssueQueueToken = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      await FrontDeskService.createWalkInQueue(queueForm);
      setSuccessMsg('Queue token issued successfully!');
      setShowQueueModal(false);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Failed to issue queue token');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateQueueStatus = async (ticketId: string, status: string) => {
    try {
      await FrontDeskService.updateQueueTicket(ticketId, status);
      setSuccessMsg(`Ticket status updated to ${status}`);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Status update failed');
    }
  };

  const handleAdmitPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      const payload = {
        ...admissionForm,
        patientId: admissionForm.patientId || ((patients[0] as any)?._id || '650000000000000000000002'),
      };
      await FrontDeskService.admitPatient(payload);
      setSuccessMsg('Patient admitted to IPD ward successfully!');
      setShowAdmissionModal(false);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Admission failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDischargePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdmission) return;
    setActionLoading(true);
    setError(null);
    try {
      await FrontDeskService.dischargePatient(selectedAdmission._id || selectedAdmission.id, dischargeSummary);
      setSuccessMsg('Patient discharged successfully!');
      setShowDischargeModal(false);
      setSelectedAdmission(null);
      setDischargeSummary('');
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Discharge failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      const payload = {
        ...referralForm,
        vitalSignsSnapshot: {
          bp: referralForm.bp,
          hr: referralForm.hr,
          temp: referralForm.temp,
          spo2: referralForm.spo2,
        },
      };
      const res = await FrontDeskService.createReferral(payload);
      setSuccessMsg('Referral recorded successfully!');
      const createdData = res.data || res;
      const patientObj = patients.find((p: any) => (p._id || p.id) === referralForm.patientId);
      setPrintedReferral({
        ...createdData,
        patientObj,
        type: referralForm.type,
        referringFacility: referralForm.referringFacility,
        receivingFacility: referralForm.receivingFacility,
        specialtyRequired: referralForm.specialtyRequired,
        urgency: referralForm.urgency,
        reason: referralForm.reason,
        primaryDiagnosis: referralForm.primaryDiagnosis,
        admissionReason: referralForm.admissionReason,
        treatmentGiven: referralForm.treatmentGiven,
        vitalSignsSnapshot: {
          bp: referralForm.bp,
          hr: referralForm.hr,
          temp: referralForm.temp,
          spo2: referralForm.spo2,
        },
      });
      setShowReferralModal(false);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Failed to create referral');
    } finally {
      setActionLoading(false);
    }
  };

  const handleIssueVisitorPass = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      const res = await FrontDeskService.issueVisitorPass(visitorForm);
      setSuccessMsg('Visitor Pass issued successfully!');
      setPrintedPass(res.data || res);
      setShowVisitorModal(false);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Failed to issue visitor pass');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckInVisitor = async (passId: string) => {
    try {
      await FrontDeskService.checkInVisitor(passId);
      setSuccessMsg('Visitor checked in.');
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Check-in failed');
    }
  };

  const handleCheckOutVisitor = async (passId: string) => {
    try {
      await FrontDeskService.checkOutVisitor(passId);
      setSuccessMsg('Visitor checked out.');
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Check-out failed');
    }
  };

  const filteredPatients = patients.filter(
    (p) =>
      `${p.firstName} ${p.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.mrn?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.phone?.includes(searchQuery)
  );

  return (
    <div className="space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 px-1">
        <span>Home</span>
        <span className="text-slate-300">❯</span>
        <span className="text-slate-800 font-extrabold">Front Desk & Patient Access Hub</span>
      </div>

      {/* Header Banner matching overview template */}
      <div className="bg-white rounded-[32px] border border-slate-100 p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-2" style={{ color: MAIN_COLOR }}>
              <Building className="w-4 h-4" /> Front Desk & Patient Access Hub
            </div>
            <h1 className="text-3xl font-black text-[#0a1a30] tracking-tight">Front Desk & Patient Access Management</h1>
            <p className="text-slate-400 text-xs mt-1.5 max-w-2xl font-medium leading-relaxed">
              Register, identify and route every patient and visitor quickly, with NIN-verified identity, queue tokens, IPD admissions, referrals, and digital visitor passes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setShowRegModal(true)}
              className="flex items-center gap-2 px-6 py-3 text-white rounded-full font-black text-xs shadow-lg shadow-[#7fc453]/30 transition active:scale-95"
              style={{ backgroundColor: SECONDARY_COLOR }}
            >
              <UserPlus className="w-4 h-4" style={{ color: MAIN_COLOR }} /> Register Walk-in
            </button>
            <button
              onClick={() => setShowQueueModal(true)}
              className="flex items-center gap-2 px-6 py-3 bg-slate-100 text-slate-700 rounded-full font-black text-xs hover:bg-slate-200 transition shadow-sm"
            >
              <ListOrdered className="w-4 h-4" /> Issue Token
            </button>
            <button
              onClick={fetchInitialData}
              className="p-3 bg-slate-50 border border-slate-200/80 hover:bg-slate-100 text-slate-700 rounded-full transition shadow-sm"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Alerts */}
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

      {/* Metrics Cards matching overview template */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-[20px] bg-blue-50 text-blue-600 flex items-center justify-center shadow-sm">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">Total Patients</p>
            <p className="text-2xl font-black text-[#0a1a30] mt-0.5">{loading ? '...' : stats.totalPatients}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-[20px] bg-amber-50 text-amber-600 flex items-center justify-center shadow-sm">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">Queue Waiting</p>
            <p className="text-2xl font-black text-[#0a1a30] mt-0.5">{loading ? '...' : stats.queueWaiting}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-[20px] bg-emerald-50 text-[#7fc453] flex items-center justify-center shadow-sm">
            <BedDouble className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">Active Admissions</p>
            <p className="text-2xl font-black text-[#0a1a30] mt-0.5">{loading ? '...' : stats.activeAdmissions}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-[20px] bg-purple-50 text-purple-600 flex items-center justify-center shadow-sm">
            <Share2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">Pending Referrals</p>
            <p className="text-2xl font-black text-[#0a1a30] mt-0.5">{loading ? '...' : stats.pendingReferrals}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-[20px] bg-teal-50 text-teal-600 flex items-center justify-center shadow-sm">
            <LogIn className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">Active Visitors</p>
            <p className="text-2xl font-black text-[#0a1a30] mt-0.5">{loading ? '...' : stats.activeVisitors}</p>
          </div>
        </div>
      </div>

      {/* Recharts Analytics Chart matching overview template */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-black text-[#0a1a30]">Admissions & Queue Traffic Trend</h2>
            <p className="text-xs text-slate-400 mt-0.5">Rolling last 7 days volume of IPD admissions and active outpatient queue flow.</p>
          </div>
          <div className="flex items-center gap-5 text-xs font-bold">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#7fc453] inline-block shadow-xs"></span>
              <span className="text-slate-700">Admissions (Green Area)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#3b82f6] inline-block shadow-xs"></span>
              <span className="text-slate-700">Queue Waiting (Blue Area)</span>
            </div>
          </div>
        </div>
        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={getRealArrivalChartData()}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0a1a30', borderRadius: '16px', border: 'none', color: '#fff', fontSize: '12px' }} />
              <Area type="monotone" dataKey="admissions" stroke={MAIN_COLOR} fill="#7fc453" fillOpacity={0.15} strokeWidth={3} name="Admissions" />
              <Area type="monotone" dataKey="waiting" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} strokeWidth={2} name="Queue Waiting" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tabs Hub */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-2 flex flex-wrap gap-1.5">
        {[
          { id: 'registration', label: 'Patient Directory & Registration', icon: Users },
          { id: 'queue', label: 'Queue & Token Control', icon: ListOrdered },
          { id: 'admissions', label: 'IPD Admissions & Beds', icon: BedDouble },
          { id: 'referrals', label: 'Inward / Outward Referrals', icon: Share2 },
          { id: 'visitors', label: 'Visitor Pass Management', icon: LogIn },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-5 py-3 rounded-full font-bold text-xs transition ${
                isActive ? 'text-white shadow-md' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
              style={{ backgroundColor: isActive ? SECONDARY_COLOR : 'transparent' }}
            >
              <Icon className="w-4 h-4" style={{ color: isActive ? MAIN_COLOR : 'inherit' }} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT: REGISTRATION */}
      {activeTab === 'registration' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Patient Directory & Walk-in Registration</h2>
              <p className="text-xs text-slate-400 mt-0.5">Search patient records or register new walk-in arrivals with NIN verification.</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder="Search name, MRN, phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200/80 rounded-full text-xs outline-none w-64 font-medium"
                />
              </div>
              <button
                onClick={() => setShowRegModal(true)}
                className="flex items-center gap-2 px-5 py-2.5 text-white rounded-full font-black text-xs shadow-md transition active:scale-95"
                style={{ backgroundColor: SECONDARY_COLOR }}
              >
                <Plus className="w-4 h-4" style={{ color: MAIN_COLOR }} /> Register New Patient
              </button>
            </div>
          </div>

          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-center">
              <Loader2 className="w-8 h-8 animate-spin mb-3" style={{ color: MAIN_COLOR }} />
              <p className="text-xs font-bold text-slate-500">Loading patient directory...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="pb-4 pl-4">MRN</th>
                    <th className="pb-4">Patient Name</th>
                    <th className="pb-4">Gender / DOB</th>
                    <th className="pb-4">Phone / Email</th>
                    <th className="pb-4">Blood Group</th>
                    <th className="pb-4 pr-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredPatients.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 font-medium">
                        No registered patients found. Click 'Register New Patient' to add one.
                      </td>
                    </tr>
                  ) : (
                    filteredPatients.map((p: any) => (
                      <tr key={p._id || p.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-4 pl-4 font-mono font-extrabold text-[#7fc453]">{p.mrn || 'MRN-NEW'}</td>
                        <td className="py-4 font-bold text-[#0a1a30]">{p.firstName} {p.lastName}</td>
                        <td className="py-4 text-slate-600">{p.gender} • {p.dateOfBirth?.slice(0, 10)}</td>
                        <td className="py-4 text-slate-600">{p.phone}</td>
                        <td className="py-4 font-bold text-blue-600">{p.bloodGroup || 'O+'}</td>
                        <td className="py-4 pr-4 text-right">
                          <button
                            onClick={() => {
                              setQueueForm({ ...queueForm, patientId: p._id || p.id });
                              setShowQueueModal(true);
                            }}
                            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full font-bold text-[11px] transition shadow-xs"
                          >
                            Issue Token
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: QUEUE */}
      {activeTab === 'queue' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-7 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Queue & Token Control Board</h2>
              <p className="text-xs text-slate-400 mt-0.5">Manage live outpatient and emergency queue tokens and dispatch status.</p>
            </div>
            <button
              onClick={() => setShowQueueModal(true)}
              className="flex items-center gap-2 px-6 py-3 text-white rounded-full font-black text-xs shadow-md transition active:scale-95"
              style={{ backgroundColor: SECONDARY_COLOR }}
            >
              <Plus className="w-4 h-4" style={{ color: MAIN_COLOR }} /> Issue Token
            </button>
          </div>

          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-center">
              <Loader2 className="w-8 h-8 animate-spin mb-3" style={{ color: MAIN_COLOR }} />
              <p className="text-xs font-bold text-slate-500">Loading queue tokens...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="pb-4 pl-4">Token #</th>
                    <th className="pb-4">Patient Name</th>
                    <th className="pb-4">Department</th>
                    <th className="pb-4">Priority</th>
                    <th className="pb-4">Status</th>
                    <th className="pb-4 pr-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {queueTickets.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 font-medium">
                        No active queue tokens issued today.
                      </td>
                    </tr>
                  ) : (
                    queueTickets.map((q: any) => (
                      <tr key={q._id || q.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-4 pl-4 font-mono font-black text-[#7fc453]">{q.tokenNumber || 'TK-101'}</td>
                        <td className="py-4 font-bold text-[#0a1a30]">{renderPatientName(q)}</td>
                        <td className="py-4 text-slate-600">{q.department || 'Outpatient'}</td>
                        <td className="py-4 font-bold text-amber-600">{q.priority || 'ROUTINE'}</td>
                        <td className="py-4 font-black text-blue-600">{q.status || 'WAITING'}</td>
                        <td className="py-4 pr-4 text-right space-x-2">
                          <button
                            onClick={() => handleUpdateQueueStatus(q._id || q.id, 'IN_CONSULTATION')}
                            className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full font-bold text-[11px]"
                          >
                            Call In
                          </button>
                          <button
                            onClick={() => handleUpdateQueueStatus(q._id || q.id, 'COMPLETED')}
                            className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full font-bold text-[11px]"
                          >
                            Complete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: ADMISSIONS */}
      {activeTab === 'admissions' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-7 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">IPD Admissions & Bed Allocation</h2>
              <p className="text-xs text-slate-400 mt-0.5">Admit outpatients into wards and manage bed occupancy status.</p>
            </div>
            <button
              onClick={() => setShowAdmissionModal(true)}
              className="flex items-center gap-2 px-6 py-3 text-white rounded-full font-black text-xs shadow-md transition active:scale-95"
              style={{ backgroundColor: SECONDARY_COLOR }}
            >
              <BedDouble className="w-4 h-4" style={{ color: MAIN_COLOR }} /> Admit Patient
            </button>
          </div>

          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-center">
              <Loader2 className="w-8 h-8 animate-spin mb-3" style={{ color: MAIN_COLOR }} />
              <p className="text-xs font-bold text-slate-500">Loading IPD admissions...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="pb-4 pl-4">Patient</th>
                    <th className="pb-4">Ward / Bed</th>
                    <th className="pb-4">Reason</th>
                    <th className="pb-4">Admitted At</th>
                    <th className="pb-4">Status</th>
                    <th className="pb-4 pr-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {admissions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 font-medium">
                        No active IPD admissions recorded.
                      </td>
                    </tr>
                  ) : (
                    admissions.map((a: any) => (
                      <tr key={a._id || a.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-4 pl-4 font-bold text-[#0a1a30]">{renderPatientName(a)}</td>
                        <td className="py-4 text-slate-600 font-semibold">{a.wardId} ({a.bedNumber})</td>
                        <td className="py-4 text-slate-600">{a.admissionReason || 'General Admission'}</td>
                        <td className="py-4 text-slate-500">{new Date(a.createdAt || Date.now()).toLocaleDateString()}</td>
                        <td className="py-4 font-black text-emerald-600">{a.status || 'ADMITTED'}</td>
                        <td className="py-4 pr-4 text-right">
                          {(!a.status || a.status === 'ADMITTED') ? (
                            <button
                              onClick={() => { setSelectedAdmission(a); setShowDischargeModal(true); }}
                              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-full transition text-[11px]"
                            >
                              Discharge
                            </button>
                          ) : (
                            <span className="text-slate-400 font-bold text-[11px]">Discharged</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: REFERRALS */}
      {activeTab === 'referrals' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-7 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Inward / Outward Patient Referrals</h2>
              <p className="text-xs text-slate-400 mt-0.5">Manage inter-hospital transfers and specialist care coordination.</p>
            </div>
            <button
              onClick={() => setShowReferralModal(true)}
              className="flex items-center gap-2 px-6 py-3 text-white rounded-full font-black text-xs shadow-md transition active:scale-95"
              style={{ backgroundColor: SECONDARY_COLOR }}
            >
              <Share2 className="w-4 h-4" style={{ color: MAIN_COLOR }} /> Record Referral
            </button>
          </div>

          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-center">
              <Loader2 className="w-8 h-8 animate-spin mb-3" style={{ color: MAIN_COLOR }} />
              <p className="text-xs font-bold text-slate-500">Loading referrals...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="pb-4 pl-4">Patient</th>
                    <th className="pb-4">Type</th>
                    <th className="pb-4">Receiving / Referring Facility</th>
                    <th className="pb-4">Specialty</th>
                    <th className="pb-4 pr-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {referrals.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400 font-medium">
                        No patient referrals recorded.
                      </td>
                    </tr>
                  ) : (
                    referrals.map((r: any) => (
                      <tr key={r._id || r.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-4 pl-4 font-bold text-[#0a1a30]">{renderPatientName(r)}</td>
                        <td className="py-4 font-bold text-purple-600">{r.type}</td>
                        <td className="py-4 text-slate-600">{r.receivingFacility || r.referringFacility}</td>
                        <td className="py-4 text-slate-600">{r.specialtyRequired}</td>
                        <td className="py-4 pr-4 text-right font-black text-amber-600">{r.status || 'PENDING'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: VISITORS */}
      {activeTab === 'visitors' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-7 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Digital Visitor Pass Management</h2>
              <p className="text-xs text-slate-400 mt-0.5">Issue and track secure QR visitor passes for IPD inpatients.</p>
            </div>
            <button
              onClick={() => setShowVisitorModal(true)}
              className="flex items-center gap-2 px-6 py-3 text-white rounded-full font-black text-xs shadow-md transition active:scale-95"
              style={{ backgroundColor: SECONDARY_COLOR }}
            >
              <LogIn className="w-4 h-4" style={{ color: MAIN_COLOR }} /> Issue Visitor Pass
            </button>
          </div>

          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-center">
              <Loader2 className="w-8 h-8 animate-spin mb-3" style={{ color: MAIN_COLOR }} />
              <p className="text-xs font-bold text-slate-500">Loading visitor passes...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="pb-4 pl-4">Visitor Name</th>
                    <th className="pb-4">Phone</th>
                    <th className="pb-4">Ward / Bed</th>
                    <th className="pb-4">Status</th>
                    <th className="pb-4 pr-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {visitors.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400 font-medium">
                        No active visitor passes issued.
                      </td>
                    </tr>
                  ) : (
                    visitors.map((v: any) => (
                      <tr key={v._id || v.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-4 pl-4 font-bold text-[#0a1a30]">{v.visitorName}</td>
                        <td className="py-4 text-slate-600">{v.visitorPhone}</td>
                        <td className="py-4 text-slate-600">{v.wardId} ({v.bedNumber})</td>
                        <td className="py-4 font-black text-emerald-600">{v.status || 'CHECKED_IN'}</td>
                        <td className="py-4 pr-4 text-right space-x-2">
                          <button
                            onClick={() => handleCheckInVisitor(v._id || v.id)}
                            className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full font-bold text-[11px]"
                          >
                            Check In
                          </button>
                          <button
                            onClick={() => handleCheckOutVisitor(v._id || v.id)}
                            className="px-3 py-1 bg-rose-50 text-rose-700 rounded-full font-bold text-[11px]"
                          >
                            Check Out
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* MODAL: REGISTER PATIENT */}
      {showRegModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[32px] max-w-lg w-full p-7 space-y-4 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-[#0a1a30] text-sm flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-[#7fc453]" /> Register Walk-in Patient
              </h3>
              <button onClick={() => setShowRegModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleRegisterPatient} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">First Name</label>
                  <input
                    type="text"
                    required
                    value={regForm.firstName}
                    onChange={(e) => setRegForm({ ...regForm, firstName: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Last Name</label>
                  <input
                    type="text"
                    required
                    value={regForm.lastName}
                    onChange={(e) => setRegForm({ ...regForm, lastName: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    required
                    value={regForm.dateOfBirth}
                    onChange={(e) => setRegForm({ ...regForm, dateOfBirth: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Gender</label>
                  <select
                    value={regForm.gender}
                    onChange={(e) => setRegForm({ ...regForm, gender: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-bold text-slate-700"
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Phone</label>
                  <input
                    type="text"
                    required
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Email</label>
                  <input
                    type="email"
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Address</label>
                <input
                  type="text"
                  required
                  value={regForm.address}
                  onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
                  className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowRegModal(false)}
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
                  <span>{actionLoading ? 'Registering...' : 'Complete Registration'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ISSUE TOKEN */}
      {showQueueModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[32px] max-w-md w-full p-7 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-[#0a1a30] text-sm flex items-center gap-2">
                <ListOrdered className="w-4 h-4 text-blue-600" /> Issue Queue Token
              </h3>
              <button onClick={() => setShowQueueModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleIssueQueueToken} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Select Patient</label>
                <SearchablePatientSelect
                  patients={patients}
                  selectedPatientId={queueForm.patientId}
                  onSelectPatient={(id) => setQueueForm({ ...queueForm, patientId: id })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Department</label>
                  <select
                    value={queueForm.department}
                    onChange={(e) => setQueueForm({ ...queueForm, department: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-bold text-slate-700"
                  >
                    <option value="Outpatient">Outpatient</option>
                    <option value="Emergency">Emergency</option>
                    <option value="Laboratory">Laboratory</option>
                    <option value="Radiology">Radiology</option>
                    <option value="Pharmacy">Pharmacy</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Priority</label>
                  <select
                    value={queueForm.priority}
                    onChange={(e) => setQueueForm({ ...queueForm, priority: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-bold text-slate-700"
                  >
                    <option value="ROUTINE">Routine</option>
                    <option value="URGENT">Urgent</option>
                    <option value="EMERGENCY">Emergency</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowQueueModal(false)}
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
                  <span>{actionLoading ? 'Issuing...' : 'Issue Token'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADMISSION */}
      {showAdmissionModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[32px] max-w-md w-full p-7 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-[#0a1a30] text-sm flex items-center gap-2">
                <BedDouble className="w-4 h-4 text-emerald-600" /> Admit Patient to IPD
              </h3>
              <button onClick={() => setShowAdmissionModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAdmitPatient} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Select Patient</label>
                <SearchablePatientSelect
                  patients={patients}
                  selectedPatientId={admissionForm.patientId}
                  onSelectPatient={(id) => setAdmissionForm({ ...admissionForm, patientId: id })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Ward</label>
                  <select
                    value={admissionForm.wardId}
                    onChange={(e) => setAdmissionForm({ ...admissionForm, wardId: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-bold text-slate-700"
                  >
                    {wards.length > 0 ? (
                      wards.map((w: any) => (
                        <option key={w._id || w.id} value={w._id || w.id}>
                          {w.name} {w.department ? `(${w.department})` : ''}
                        </option>
                      ))
                    ) : (
                      <>
                        <option value="WARD-A">Male Medical (Ward A)</option>
                        <option value="WARD-B">Female Surgical (Ward B)</option>
                        <option value="ICU">Intensive Care Unit (ICU)</option>
                        <option value="MCH">Maternal & Child (MCH)</option>
                      </>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1 flex items-center justify-between">
                    <span>Bed Number</span>
                    {loadingBeds && <Loader2 className="w-3 h-3 animate-spin text-[#7fc453]" />}
                  </label>
                  <select
                    required
                    value={admissionForm.bedNumber}
                    onChange={(e) => setAdmissionForm({ ...admissionForm, bedNumber: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-bold text-slate-700"
                  >
                    <option value="">-- Select Available Bed --</option>
                    {beds
                      .filter((b: any) => !b.status || b.status === 'AVAILABLE' || b.status === 'Available')
                      .sort((a: any, b: any) => (a.bedNumber || '').localeCompare(b.bedNumber || ''))
                      .map((b: any) => (
                        <option key={b._id || b.id} value={b.bedNumber}>
                          Bed {b.bedNumber} {b.bedType ? `(${b.bedType})` : ''}
                        </option>
                      ))}
                    {beds.length > 0 && beds.filter((b: any) => !b.status || b.status === 'AVAILABLE' || b.status === 'Available').length === 0 && (
                      <option value="" disabled>All beds taken / occupied</option>
                    )}
                  </select>
                  {beds.length > 0 && (
                    <p className="text-[10px] text-slate-400 mt-1">
                      {beds.filter((b: any) => !b.status || b.status === 'AVAILABLE' || b.status === 'Available').length} available / {beds.length} total beds
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Admission Reason</label>
                <textarea
                  rows={3}
                  required
                  value={admissionForm.admissionReason}
                  onChange={(e) => setAdmissionForm({ ...admissionForm, admissionReason: e.target.value })}
                  className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAdmissionModal(false)}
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
                  <span>{actionLoading ? 'Admitting...' : 'Admit Patient'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: REFERRAL */}
      {showReferralModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[32px] max-w-lg w-full p-7 space-y-4 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-[#0a1a30] text-sm flex items-center gap-2">
                <Share2 className="w-4 h-4 text-purple-600" /> Record Patient Referral
              </h3>
              <button onClick={() => setShowReferralModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateReferral} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Select Patient</label>
                <SearchablePatientSelect
                  patients={patients}
                  selectedPatientId={referralForm.patientId}
                  onSelectPatient={(id) => setReferralForm({ ...referralForm, patientId: id })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Referral Type</label>
                  <select
                    value={referralForm.type}
                    onChange={(e) => setReferralForm({ ...referralForm, type: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-bold text-slate-700"
                  >
                    <option value="INWARD">Inward (From another hospital)</option>
                    <option value="OUTWARD">Outward (To specialist center)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Receiving Facility</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. UCH Ibadan"
                    value={referralForm.receivingFacility}
                    onChange={(e) => setReferralForm({ ...referralForm, receivingFacility: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Specialty Required</label>
                  <input
                    type="text"
                    required
                    value={referralForm.specialtyRequired}
                    onChange={(e) => setReferralForm({ ...referralForm, specialtyRequired: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Urgency</label>
                  <select
                    value={referralForm.urgency}
                    onChange={(e) => setReferralForm({ ...referralForm, urgency: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-bold text-slate-700"
                  >
                    <option value="ROUTINE">Routine</option>
                    <option value="URGENT">Urgent</option>
                    <option value="EMERGENCY">Emergency</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Primary Diagnosis & Reason</label>
                <textarea
                  rows={2}
                  required
                  value={referralForm.reason}
                  onChange={(e) => setReferralForm({ ...referralForm, reason: e.target.value })}
                  className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowReferralModal(false)}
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
                  <span>{actionLoading ? 'Recording...' : 'Record Referral'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: VISITOR PASS */}
      {showVisitorModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[32px] max-w-md w-full p-7 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-[#0a1a30] text-sm flex items-center gap-2">
                <LogIn className="w-4 h-4 text-teal-600" /> Issue Visitor Pass
              </h3>
              <button onClick={() => setShowVisitorModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleIssueVisitorPass} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Select Inpatient</label>
                <SearchablePatientSelect
                  patients={patients}
                  selectedPatientId={visitorForm.patientId}
                  onSelectPatient={(id) => setVisitorForm({ ...visitorForm, patientId: id })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Visitor Full Name</label>
                  <input
                    type="text"
                    required
                    value={visitorForm.visitorName}
                    onChange={(e) => setVisitorForm({ ...visitorForm, visitorName: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Phone Number</label>
                  <input
                    type="text"
                    required
                    value={visitorForm.visitorPhone}
                    onChange={(e) => setVisitorForm({ ...visitorForm, visitorPhone: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Ward</label>
                  <input
                    type="text"
                    required
                    value={visitorForm.wardId}
                    onChange={(e) => setVisitorForm({ ...visitorForm, wardId: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Bed #</label>
                  <input
                    type="text"
                    required
                    value={visitorForm.bedNumber}
                    onChange={(e) => setVisitorForm({ ...visitorForm, bedNumber: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowVisitorModal(false)}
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
                  <span>{actionLoading ? 'Issuing...' : 'Issue Pass'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DISCHARGE */}
      {showDischargeModal && selectedAdmission && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[32px] max-w-md w-full p-7 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-[#0a1a30] text-sm flex items-center gap-2">
                <BedDouble className="w-4 h-4 text-rose-600" /> Discharge Patient from IPD
              </h3>
              <button onClick={() => setShowDischargeModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleDischargePatient} className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <p className="font-bold text-[#0a1a30]">Patient: {renderPatientName(selectedAdmission)}</p>
                <p className="text-slate-500">Ward/Bed: {selectedAdmission.wardId} ({selectedAdmission.bedNumber})</p>
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Discharge Summary & Notes</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Enter discharge condition, prescription, and follow-up notes..."
                  value={dischargeSummary}
                  onChange={(e) => setDischargeSummary(e.target.value)}
                  className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium text-xs text-slate-800"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowDischargeModal(false)}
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
                  <span>{actionLoading ? 'Discharging...' : 'Confirm Discharge'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
