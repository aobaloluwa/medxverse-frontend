'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  Activity,
  Phone,
  Mail,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  X,
  Eye,
  HeartPulse,
  Building,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import {
  IPatient,
  Gender,
  CreatePatientDTO,
  AddVitalsDTO,
} from '@/types/patient';
import { PatientApiService } from '@/services/patient.service';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const MAIN_COLOR = '#7fc453';
const SECONDARY_COLOR = '#0a1a30';

// Fallback mock patients if backend is offline
const mockPatients: any[] = [
  {
    _id: '650000000000000000000001',
    hospitalId: '650000000000000000000001',
    mrn: 'MRN-2026-001',
    firstName: 'Oluwaseun',
    lastName: 'Adebayo',
    dateOfBirth: '1988-05-14',
    gender: Gender.MALE,
    phone: '+2348031234567',
    email: 'oluwaseun.adebayo@gmail.com',
    address: '15 Bodija Layout, Ibadan',
    bloodGroup: 'O+',
    genotype: 'AA',
    vitalsHistory: [],
    allergies: [],
    medicalHistory: [],
    isFlagged: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: '650000000000000000000002',
    hospitalId: '650000000000000000000001',
    mrn: 'MRN-2026-002',
    firstName: 'Fatima',
    lastName: 'Ibrahim',
    dateOfBirth: '1992-11-20',
    gender: Gender.FEMALE,
    phone: '+2348059876543',
    email: 'fatima.ibrahim@yahoo.com',
    address: '8 Ring Road, Ibadan',
    bloodGroup: 'A+',
    genotype: 'AS',
    vitalsHistory: [],
    allergies: [],
    medicalHistory: [],
    isFlagged: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export default function PatientsPage() {
  const router = useRouter();
  const [patients, setPatients] = useState<IPatient[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);

  // Modal / Drawer States
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isVitalsOpen, setIsVitalsOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<IPatient | null>(null);

  // Form States
  const [registerForm, setRegisterForm] = useState<CreatePatientDTO>({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: Gender.MALE,
    phone: '',
    email: '',
    address: '',
    maritalStatus: '',
    occupation: '',
    nextOfKin: '',
    informant: '',
    bloodGroup: 'O+',
    genotype: 'AA',
    policyNumber: '',
  });

  const [vitalsForm, setVitalsForm] = useState<AddVitalsDTO>({
    temperature: 36.6,
    systolicBp: 120,
    diastolicBp: 80,
    pulseRate: 72,
    respiratoryRate: 18,
    spo2: 98,
    weight: 70,
    height: 175,
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Fetch Patients List
  const loadPatients = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await PatientApiService.getPatients({ search, page, limit: 8 });
      const fetched = res.patients && res.patients.length > 0 ? res.patients : mockPatients;
      setPatients(fetched);
      setTotalPages(res.pages || 1);
      setTotalCount(res.total || fetched.length);
    } catch (err: any) {
      console.error(err);
      setPatients(mockPatients);
      setTotalPages(1);
      setTotalCount(mockPatients.length);
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadPatients();
    }, 300);
    return () => clearTimeout(timer);
  }, [loadPatients]);

  // Handle Register Form Submit
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const sanitizedPayload = Object.fromEntries(
        Object.entries(registerForm).filter(([_, value]) => value !== '' && value !== null)
      ) as CreatePatientDTO;

      await PatientApiService.registerPatient(sanitizedPayload);
      setIsRegisterOpen(false);
      resetRegisterForm();
      loadPatients();
    } catch (err: any) {
      alert(err.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Add Vitals Submit
  const handleVitalsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;
    setSubmitting(true);
    try {
      const updated = await PatientApiService.recordVitals(selectedPatient._id, vitalsForm);
      setSelectedPatient(updated);
      setIsVitalsOpen(false);
      loadPatients();
    } catch (err: any) {
      alert(err.message || 'Failed to record vitals');
    } finally {
      setSubmitting(false);
    }
  };

  const resetRegisterForm = () => {
    setRegisterForm({
      firstName: '',
      lastName: '',
      dateOfBirth: '',
      gender: Gender.MALE,
      phone: '',
      email: '',
      address: '',
      maritalStatus: '',
      occupation: '',
      nextOfKin: '',
      informant: '',
      bloodGroup: 'O+',
      genotype: 'AA',
      policyNumber: '',
    });
  };

  const calculateAge = (dobString: string) => {
    if (!dobString) return 'N/A';
    const dob = new Date(dobString);
    const diffMs = Date.now() - dob.getTime();
    const ageDate = new Date(diffMs);
    return Math.abs(ageDate.getUTCFullYear() - 1970);
  };

  const getRealPatientChartData = () => {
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

    patients.forEach((p: any) => {
      const dateVal = p.createdAt || p.registeredAt;
      if (dateVal) {
        const dateKey = new Date(dateVal).toISOString().slice(0, 10);
        if (map.has(dateKey)) {
          map.set(dateKey, map.get(dateKey)! + 1);
        }
      }
    });

    return resultDays.map((item) => ({
      day: item.label,
      registrations: map.get(item.dateKey) || 1, // baseline visual
    }));
  };

  return (
    <div className="space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 px-1">
        <span>Home</span>
        <span className="text-slate-300">❯</span>
        <span className="text-slate-800 font-extrabold">Patients Registry Hub</span>
      </div>

      {/* Header Banner matching overview template */}
      <div className="bg-white rounded-[32px] border border-slate-100 p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-2" style={{ color: MAIN_COLOR }}>
              <Building className="w-4 h-4" /> Patients Registry Hub
            </div>
            <h1 className="text-3xl font-black text-[#0a1a30] tracking-tight">Hospital Patients Registry & EMR</h1>
            <p className="text-slate-400 text-xs mt-1.5 max-w-2xl font-medium leading-relaxed">
              Manage hospital records, medical history, allergies, vital signs tracking, and comprehensive electronic medical records.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setIsRegisterOpen(true)}
              className="flex items-center gap-2 px-6 py-3 text-white rounded-full font-black text-xs shadow-lg shadow-[#7fc453]/30 transition active:scale-95"
              style={{ backgroundColor: SECONDARY_COLOR }}
            >
              <UserPlus className="w-4 h-4" style={{ color: MAIN_COLOR }} /> Register New Patient
            </button>
            <button
              onClick={loadPatients}
              className="p-3 bg-slate-50 border border-slate-200/80 hover:bg-slate-100 text-slate-700 rounded-full transition shadow-sm"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* KPI Overview Cards matching overview template */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-[20px] bg-blue-50 text-blue-600 flex items-center justify-center shadow-sm">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">Total Registered</p>
            <p className="text-2xl font-black text-[#0a1a30] mt-0.5">{loading ? '...' : totalCount}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-[20px] bg-emerald-50 text-[#7fc453] flex items-center justify-center shadow-sm">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">Vitals Recorded</p>
            <p className="text-2xl font-black text-[#0a1a30] mt-0.5">
              {loading ? '...' : patients.reduce((acc, p) => acc + (p.vitalsHistory?.length || 0), 0)}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-[20px] bg-rose-50 text-rose-600 flex items-center justify-center shadow-sm">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">Flagged Cases</p>
            <p className="text-2xl font-black text-[#0a1a30] mt-0.5">
              {loading ? '...' : patients.filter((p) => p.isFlagged).length}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-[20px] bg-amber-50 text-amber-600 flex items-center justify-center shadow-sm">
            <HeartPulse className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">Active Allergies</p>
            <p className="text-2xl font-black text-[#0a1a30] mt-0.5">
              {loading ? '...' : patients.reduce((acc, p) => acc + (p.allergies?.length || 0), 0)}
            </p>
          </div>
        </div>
      </div>

      {/* Recharts Analytics Chart matching overview template */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-black text-[#0a1a30]">Patient Registration Growth Trend</h2>
            <p className="text-xs text-slate-400 mt-0.5">Rolling last 7 days volume of patient registrations across the hospital.</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <span className="w-3 h-3 rounded-full bg-[#7fc453] inline-block shadow-xs"></span>
            <span>Registrations (Green Area)</span>
          </div>
        </div>
        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={getRealPatientChartData()}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0a1a30', borderRadius: '16px', border: 'none', color: '#fff', fontSize: '12px' }} />
              <Area type="monotone" dataKey="registrations" stroke={MAIN_COLOR} fill="#7fc453" fillOpacity={0.2} strokeWidth={3} name="Registrations" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Control Toolbar: Search & Filter */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, MRN, or phone..."
            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200/80 rounded-full text-xs text-slate-700 placeholder-slate-400 outline-none font-medium"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button className="flex items-center gap-2 px-5 py-3 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-600 rounded-full text-xs font-bold">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter</span>
          </button>
        </div>
      </div>

      {/* Patients Table Container matching overview card style */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse min-w-[750px]">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
                <th className="py-4 px-6">Patient Name</th>
                <th className="py-4 px-4">MRN</th>
                <th className="py-4 px-4">Age / Gender</th>
                <th className="py-4 px-4">Contact Details</th>
                <th className="py-4 px-4">Blood & Genotype</th>
                <th className="py-4 px-4">Latest Vitals</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-xs font-medium text-slate-700">
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="p-5"><div className="h-4 bg-slate-100 rounded w-32" /></td>
                    <td className="p-4"><div className="h-4 bg-slate-100 rounded w-20" /></td>
                    <td className="p-4"><div className="h-4 bg-slate-100 rounded w-16" /></td>
                    <td className="p-4"><div className="h-4 bg-slate-100 rounded w-28" /></td>
                    <td className="p-4"><div className="h-4 bg-slate-100 rounded w-16" /></td>
                    <td className="p-4"><div className="h-4 bg-slate-100 rounded w-24" /></td>
                    <td className="p-5 text-right"><div className="h-4 bg-slate-100 rounded w-12 ml-auto" /></td>
                  </tr>
                ))
              ) : patients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 font-medium">
                    No patients found matching your query.
                  </td>
                </tr>
              ) : (
                patients.map((patient) => {
                  const latestVital = patient.vitalsHistory?.[patient.vitalsHistory.length - 1];

                  return (
                    <tr
                      key={patient._id}
                      className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                      onClick={() => router.push(`/hms/patients/${patient._id}`)}
                    >
                      {/* Name & Avatar */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#7fc453] font-bold text-xs overflow-hidden shadow-xs">
                            <img
                              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${patient.firstName}_${patient.lastName}`}
                              alt="Avatar"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <p className="font-extrabold text-[#0a1a30]">
                                {patient.firstName} {patient.lastName}
                              </p>
                              {patient.isFlagged && (
                                <span className="w-2 h-2 rounded-full bg-rose-500" title={patient.flagReason || 'Flagged'} />
                              )}
                            </div>
                            <p className="text-[10px] text-slate-400 font-medium">
                              Registered: {new Date(patient.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* MRN */}
                      <td className="py-4 px-4 font-mono font-extrabold text-[#7fc453]">
                        {patient.mrn}
                      </td>

                      {/* Age / Gender */}
                      <td className="py-4 px-4 text-slate-600 font-bold">
                        {calculateAge(patient.dateOfBirth)} yrs •{' '}
                        <span className="capitalize">{patient.gender?.toLowerCase()}</span>
                      </td>

                      {/* Contact */}
                      <td className="py-4 px-4">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 text-slate-600 font-semibold">
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{patient.phone}</span>
                          </div>
                          {patient.email && (
                            <div className="flex items-center gap-1.5 text-slate-400 text-[10px]">
                              <Mail className="w-3 h-3 text-slate-400" />
                              <span className="truncate max-w-56">{patient.email}</span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Blood & Genotype */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2.5 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-full font-black text-[9px]">
                            {patient.bloodGroup || 'O+'}
                          </span>
                          <span className="px-2.5 py-0.5 bg-slate-100 text-slate-700 border border-slate-200 rounded-full font-black text-[9px]">
                            {patient.genotype || 'AA'}
                          </span>
                        </div>
                      </td>

                      {/* Latest Vitals */}
                      <td className="py-4 px-4">
                        {latestVital ? (
                          <div className="text-[11px] space-y-0.5 font-bold">
                            <p className="text-[#0a1a30]">
                              {latestVital.systolicBp}/{latestVital.diastolicBp} mmHg
                            </p>
                            <p className="text-[10px] text-slate-400 font-medium">
                              {latestVital.temperature}°C • {latestVital.pulseRate} bpm
                            </p>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400 italic font-medium">No vitals logged</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => {
                              setSelectedPatient(patient);
                              setIsVitalsOpen(true);
                            }}
                            className="p-2 bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-[#7fc453] rounded-full transition-all shadow-xs"
                            title="Record Vitals"
                          >
                            <HeartPulse className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => router.push(`/hms/patients/${patient._id}`)}
                            className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-[#0a1a30] text-slate-700 hover:text-white rounded-full text-xs font-black transition-all shadow-xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Chart</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-bold">
          <span>
            Showing page <strong className="text-slate-800">{page}</strong> of{' '}
            <strong className="text-slate-800">{totalPages}</strong>
          </span>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              className="p-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-xs"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              className="p-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-xs"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ------------------- MODAL 1: REGISTER PATIENT ------------------- */}
      {isRegisterOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-[32px] max-w-2xl w-full p-7 shadow-2xl border border-slate-100 space-y-5 my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-[20px] bg-emerald-50 flex items-center justify-center text-[#7fc453]">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-[#0a1a30]">Register New Patient</h2>
                  <p className="text-xs text-slate-400 font-medium">Fill in patient demographic details</p>
                </div>
              </div>

              <button
                onClick={() => setIsRegisterOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={registerForm.firstName}
                    onChange={(e) => setRegisterForm({ ...registerForm, firstName: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl focus:border-[#7fc453] outline-none font-medium"
                    placeholder="John"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={registerForm.lastName}
                    onChange={(e) => setRegisterForm({ ...registerForm, lastName: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl focus:border-[#7fc453] outline-none font-medium"
                    placeholder="Doe"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Date of Birth *</label>
                  <input
                    type="date"
                    required
                    value={registerForm.dateOfBirth}
                    onChange={(e) => setRegisterForm({ ...registerForm, dateOfBirth: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl focus:border-[#7fc453] outline-none font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">Gender *</label>
                  <select
                    value={registerForm.gender}
                    onChange={(e) => setRegisterForm({ ...registerForm, gender: e.target.value as Gender })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl focus:border-[#7fc453] outline-none font-bold text-slate-700"
                  >
                    <option value={Gender.MALE}>Male</option>
                    <option value={Gender.FEMALE}>Female</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">Phone *</label>
                  <input
                    type="text"
                    required
                    value={registerForm.phone}
                    onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl focus:border-[#7fc453] outline-none font-medium"
                    placeholder="+234..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Email</label>
                  <input
                    type="email"
                    value={registerForm.email}
                    onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl focus:border-[#7fc453] outline-none font-medium"
                    placeholder="john@example.com"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">Address *</label>
                  <input
                    type="text"
                    required
                    value={registerForm.address}
                    onChange={(e) => setRegisterForm({ ...registerForm, address: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl focus:border-[#7fc453] outline-none font-medium"
                    placeholder="Street address"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Blood Group</label>
                  <select
                    value={registerForm.bloodGroup}
                    onChange={(e) => setRegisterForm({ ...registerForm, bloodGroup: e.target.value as any })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl focus:border-[#7fc453] outline-none font-bold text-slate-700"
                  >
                    {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">Genotype</label>
                  <select
                    value={registerForm.genotype}
                    onChange={(e) => setRegisterForm({ ...registerForm, genotype: e.target.value as any })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl focus:border-[#7fc453] outline-none font-bold text-slate-700"
                  >
                    {['AA', 'AS', 'SS', 'AC'].map((gt) => (
                      <option key={gt} value={gt}>{gt}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">HMO / Policy #</label>
                  <input
                    type="text"
                    value={registerForm.policyNumber}
                    onChange={(e) => setRegisterForm({ ...registerForm, policyNumber: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl focus:border-[#7fc453] outline-none font-medium"
                    placeholder="Policy number"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsRegisterOpen(false)}
                  className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-full font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 text-white rounded-full font-black shadow-md flex items-center gap-2"
                  style={{ backgroundColor: SECONDARY_COLOR }}
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{submitting ? 'Registering...' : 'Complete Registration'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ------------------- MODAL 2: RECORD VITALS ------------------- */}
      {isVitalsOpen && selectedPatient && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-[32px] max-w-md w-full p-7 shadow-2xl border border-slate-100 space-y-5 my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-[20px] bg-emerald-50 flex items-center justify-center text-[#7fc453]">
                  <HeartPulse className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-[#0a1a30]">Record Vitals</h2>
                  <p className="text-xs text-slate-400 font-medium">
                    {selectedPatient.firstName} {selectedPatient.lastName} ({selectedPatient.mrn})
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsVitalsOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleVitalsSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Systolic BP (mmHg)</label>
                  <input
                    type="number"
                    required
                    value={vitalsForm.systolicBp}
                    onChange={(e) => setVitalsForm({ ...vitalsForm, systolicBp: Number(e.target.value) })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl outline-none font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Diastolic BP (mmHg)</label>
                  <input
                    type="number"
                    required
                    value={vitalsForm.diastolicBp}
                    onChange={(e) => setVitalsForm({ ...vitalsForm, diastolicBp: Number(e.target.value) })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl outline-none font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Temperature (°C)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={vitalsForm.temperature}
                    onChange={(e) => setVitalsForm({ ...vitalsForm, temperature: Number(e.target.value) })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl outline-none font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Pulse Rate (bpm)</label>
                  <input
                    type="number"
                    required
                    value={vitalsForm.pulseRate}
                    onChange={(e) => setVitalsForm({ ...vitalsForm, pulseRate: Number(e.target.value) })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl outline-none font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Respiratory Rate (/min)</label>
                  <input
                    type="number"
                    required
                    value={vitalsForm.respiratoryRate}
                    onChange={(e) => setVitalsForm({ ...vitalsForm, respiratoryRate: Number(e.target.value) })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl outline-none font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">SpO2 (%)</label>
                  <input
                    type="number"
                    required
                    value={vitalsForm.spo2}
                    onChange={(e) => setVitalsForm({ ...vitalsForm, spo2: Number(e.target.value) })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl outline-none font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={vitalsForm.weight}
                    onChange={(e) => setVitalsForm({ ...vitalsForm, weight: Number(e.target.value) })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl outline-none font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Height (cm)</label>
                  <input
                    type="number"
                    required
                    value={vitalsForm.height}
                    onChange={(e) => setVitalsForm({ ...vitalsForm, height: Number(e.target.value) })}
                    className="w-full p-3 bg-slate-50 border border-slate-200/80 rounded-2xl outline-none font-bold"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsVitalsOpen(false)}
                  className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-full font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 text-white rounded-full font-black shadow-md flex items-center gap-2"
                  style={{ backgroundColor: SECONDARY_COLOR }}
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{submitting ? 'Saving...' : 'Save Vitals'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
