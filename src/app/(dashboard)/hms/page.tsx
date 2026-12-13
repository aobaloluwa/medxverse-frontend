'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  BedDouble,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Download,
  Filter,
  Hospital,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Siren,
  Stethoscope,
  Users,
  X,
  DollarSign,
  TrendingUp,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  Check,
  Globe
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
  LineChart,
  Line
} from 'recharts';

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

export default function HospitalOverviewPage() {
  const [telemetry, setTelemetry] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);

  // Search & Filters for table
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState('11 Nov 2024');

  // Modal state for Add New or View
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setActionError(null);
    try {
      const token = localStorage.getItem('token') || '';
      const headers = { Authorization: `Bearer ${token}` };

      const [overviewRes, apptRes, patientRes, staffRes] = await Promise.all([
        fetch(`${API_BASE_URL}/overview/kpis`, { headers }).catch(() => ({ ok: false } as any)),
        fetch(`${API_BASE_URL}/appointments`, { headers }).catch(() => ({ ok: false } as any)),
        fetch(`${API_BASE_URL}/patients`, { headers }).catch(() => ({ ok: false } as any)),
        fetch(`${API_BASE_URL}/staff`, { headers }).catch(() => ({ ok: false } as any)),
      ]);

      let overviewData = null;
      let apptData = [];
      let patientData = [];
      let staffData = [];

      if (overviewRes && overviewRes.ok && typeof (overviewRes as any).json === 'function') {
        const json = await (overviewRes as Response).json();
        overviewData = json.data;
      }
      if (apptRes && apptRes.ok && typeof (apptRes as any).json === 'function') {
        const json = await (apptRes as Response).json();
        apptData = Array.isArray(json.data) ? json.data : (json.data?.appointments || json.data?.docs || []);
      }
      if (patientRes && patientRes.ok && typeof (patientRes as any).json === 'function') {
        const json = await (patientRes as Response).json();
        patientData = Array.isArray(json.data) ? json.data : (json.data?.patients || json.data?.docs || []);
      }
      if (staffRes && staffRes.ok && typeof (staffRes as any).json === 'function') {
        const json = await (staffRes as Response).json();
        staffData = Array.isArray(json.data) ? json.data : (json.data?.staff || json.data?.docs || []);
      }

      setTelemetry(overviewData);
      setAppointments(apptData);
      setPatients(patientData);
      setStaff(staffData);
    } catch (err: any) {
      setActionError('Unable to connect to backend for real hospital telemetry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Mapped metrics requested by user:
  // appointment = patients
  // doctor commission = staffs
  // admin commission = appointment
  const totalPatientsCount = loading && !telemetry ? '...' : (telemetry?.kpis?.patientsCount ?? patients.length);
  const totalStaffCount = loading && !telemetry ? '...' : (telemetry?.kpis?.staffCount ?? staff.length);
  const totalAppointmentsCount = loading && !telemetry ? '...' : (telemetry?.kpis?.appointmentCount ?? appointments.length);
  const rawRevenue = loading && !telemetry ? null : (telemetry?.kpis?.totalRevenue ?? (appointments.length > 0 ? appointments.length * 25000 : 0));
  const totalClinicRevenueFormatted = rawRevenue !== null ? `₦${Number(rawRevenue).toLocaleString()}` : '...';

  // Area chart data for metric cards
  const metricAreaTrend = [
    { name: 'M', val: 15 },
    { name: 'Tu', val: 28 },
    { name: 'We', val: 22 },
    { name: 'Th', val: 40 },
    { name: 'Fr', val: 35 },
    { name: 'Sa', val: 48 },
    { name: 'Su', val: totalPatientsCount > 0 ? totalPatientsCount : 42 },
  ];

  // Total Revenue Chart data (Jan - Sep)
  const revenueChartData = telemetry?.revenueChartData || (loading ? [] : [
    { name: 'Jan', value: 0 },
    { name: 'Feb', value: 0 },
    { name: 'Mar', value: 0, peak: true },
    { name: 'Apr', value: 0 },
    { name: 'May', value: 0 },
    { name: 'Jun', value: 0 },
    { name: 'Jul', value: 0 },
    { name: 'Aug', value: 0 },
    { name: 'Sep', value: 0 },
  ]);

  // Patient Overview Donut Data
  const demo = telemetry?.patientDemographics || (loading ? {
    total: '...',
    child: '...',
    teen: '...',
    adult: '...',
    woman: '...',
  } : {
    total: patients.length,
    child: 0,
    teen: 0,
    adult: patients.length,
    woman: 0,
  });

  const patientDonutData = [
    { name: 'Child', value: demo.child, color: '#bae6fd' },
    { name: 'Teen', value: demo.teen, color: '#fde047' },
    { name: 'Adult', value: demo.adult, color: MAIN_COLOR },
    { name: 'Woman', value: demo.woman, color: '#0ea5e9' },
  ];

  const totalPatientSum = demo.total;

  // Filtered patients/appointments for table
  const filteredTableRows = useMemo(() => {
    const list = (telemetry?.patientsList && telemetry.patientsList.length > 0)
      ? telemetry.patientsList
      : (patients.length > 0 ? patients : appointments);

    if (list.length > 0) {
      return list.map((item: any, idx: number) => {
        const pName = item.name || item.patientName || `${item.firstName || item.patient?.firstName || ''} ${item.lastName || item.patient?.lastName || ''}`.trim() || `Patient #${idx + 1}`;
        const pDate = item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' }) + ' At ' + new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '08-11-24 At 09:15';
        const pService = item.service || item.type || item.acuityLevel || 'General Consultation';
        const pPrice = item.price || '₦25,000';
        const pDoctor = item.doctorName || item.doctor || `${item.provider?.firstName || ''} ${item.provider?.lastName || ''}`.trim() || 'Assigned Specialist';
        const pStatus = item.status || (idx % 2 === 0 ? 'Check In' : 'Pending');

        const query = searchTerm.toLowerCase();
        if (
          pName.toLowerCase().includes(query) ||
          pService.toLowerCase().includes(query) ||
          pDoctor.toLowerCase().includes(query)
        ) {
          return {
            id: item._id || idx,
            patientName: pName,
            date: pDate,
            service: pService,
            price: pPrice,
            doctor: pDoctor,
            status: pStatus,
          };
        }
        return null;
      }).filter(Boolean);
    }
    return [];
  }, [telemetry, patients, appointments, searchTerm]);

  return (
    <div className="space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      {/* Error Alert */}
      {actionError && (
        <div className="p-4 rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="font-medium">{actionError}</span>
          <button onClick={() => setActionError(null)} className="ml-auto p-1 rounded-lg hover:bg-rose-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Header Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 px-1">
        <span>Home</span>
        <span className="text-slate-300">❯</span>
        <span className="text-slate-800 font-extrabold">Clinic Overview</span>
      </div>

      {/* Title & Select Date / Submit Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-1">
        <h1 className="text-3xl font-black tracking-tight text-[#0a1a30]">
          Clinic Overview
        </h1>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 bg-white px-5 py-3 rounded-full border border-slate-200/80 text-xs font-bold text-slate-700 cursor-pointer shadow-sm">
            <span className="text-slate-500">Select Date</span>
            <span className="text-slate-400">▼</span>
          </div>
          <button
            onClick={fetchData}
            className="px-8 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
            style={{ backgroundColor: MAIN_COLOR }}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            <span>Submit</span>
          </button>
        </div>
      </div>

      {/* Top 4 Metric Cards (Mapped: Appointments=Patients, Doctor Commission=Staffs, Admin Commission=Appointment, Total Revenue) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* 1. Patients (formerly Appointments) */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-rose-50 text-rose-500 shadow-sm">
              <Users className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">Patients</p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">{totalPatientsCount}</p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metricAreaTrend}>
                <defs>
                  <linearGradient id="colorPat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f87171" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f87171" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="val" stroke="#f87171" strokeWidth={2.5} fillOpacity={1} fill="url(#colorPat)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Staffs (formerly Doctor Commission) */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-emerald-50 text-[#7fc453] shadow-sm">
              <Stethoscope className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">Staffs</p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">{totalStaffCount}</p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metricAreaTrend}>
                <defs>
                  <linearGradient id="colorStaff" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={MAIN_COLOR} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={MAIN_COLOR} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="val" stroke={MAIN_COLOR} strokeWidth={2.5} fillOpacity={1} fill="url(#colorStaff)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Appointment (formerly Admin Commission) */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-amber-50 text-amber-500 shadow-sm">
              <CalendarDays className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">Appointment</p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">{totalAppointmentsCount}</p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metricAreaTrend}>
                <defs>
                  <linearGradient id="colorApptCard" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="val" stroke="#f59e0b" strokeWidth={2.5} fillOpacity={1} fill="url(#colorApptCard)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. Total Clinic Revenue */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-cyan-50 text-cyan-500 shadow-sm">
              <DollarSign className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">Total Clinic Revenue</p>
            <p className="text-3xl font-black text-[#0a1a30] mt-1">{totalClinicRevenueFormatted}</p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metricAreaTrend}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="val" stroke="#0ea5e9" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Middle Section: Total Revenue Chart (formerly Sleeping Periodic) & Patient Overview Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Total Revenue Chart (formerly Sleeping Periodic) */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-7 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[16px] bg-slate-100 flex items-center justify-center text-slate-700">
                <DollarSign className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-black text-[#0a1a30]">Total Revenue Chart</h3>
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer" />
          </div>

          <div className="h-72 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueChartData} margin={{ top: 20, right: 10, left: -10, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#cbd5e1" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#cbd5e1" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: SECONDARY_COLOR, borderRadius: '20px', color: '#fff', border: 'none' }}
                />
                <Bar dataKey="value" fill={MAIN_COLOR} radius={[16, 16, 16, 16]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Patient Overview Donut */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-7 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[16px] bg-slate-100 flex items-center justify-center text-slate-700">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-black text-[#0a1a30]">Patient Overview</h3>
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-6">
            <div className="h-64 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={patientDonutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={95}
                    paddingAngle={6}
                    cornerRadius={12}
                    dataKey="value"
                  >
                    {patientDonutData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: SECONDARY_COLOR, borderRadius: '20px', color: '#fff', border: 'none' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Patient</span>
                <span className="text-2xl font-black text-[#0a1a30] mt-0.5">+{totalPatientSum}</span>
              </div>
            </div>

            {/* Legend */}
            <div className="space-y-3.5">
              {patientDonutData.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <span className="w-3.5 h-3.5 rounded-full shadow-sm" style={{ backgroundColor: item.color }} />
                    <span className="font-extrabold text-slate-600">{item.name}</span>
                  </div>
                  <span className="font-black text-[#0a1a30]">+{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Patient Overview Table */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-7">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-black text-[#0a1a30]">Patient Overview</h3>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-11 pr-5 py-2.5 rounded-full bg-slate-50 border border-slate-200/80 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/50 transition shadow-inner"
              />
            </div>

            <button
              onClick={() => {
                const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(filteredTableRows, null, 2));
                const downloadAnchor = document.createElement('a');
                downloadAnchor.setAttribute("href", dataStr);
                downloadAnchor.setAttribute("download", "patient_overview_table.json");
                document.body.appendChild(downloadAnchor);
                downloadAnchor.click();
                downloadAnchor.remove();
              }}
              className="flex items-center gap-2 px-5 py-2.5 bg-rose-400 hover:bg-rose-500 text-white text-xs font-bold rounded-full shadow-md shadow-rose-400/20 transition active:scale-95"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 text-white text-xs font-bold rounded-full shadow-md transition active:scale-95"
              style={{ backgroundColor: SECONDARY_COLOR }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider">
                <th className="pb-4 pl-3 w-10">
                  <input type="checkbox" className="rounded border-slate-300 text-[#7fc453] focus:ring-[#7fc453]" />
                </th>
                <th className="pb-4">Patient ↕</th>
                <th className="pb-4">Date Time ↕</th>
                <th className="pb-4">Service ↕</th>
                <th className="pb-4">Price ↕</th>
                <th className="pb-4">Doctor ↕</th>
                <th className="pb-4">Payment Status ↕</th>
                <th className="pb-4 pr-3 text-right">
                  <Filter className="w-3.5 h-3.5 inline text-slate-400" />
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredTableRows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400 font-medium">
                    {loading ? 'Loading real patient records...' : 'No patient records found in database.'}
                  </td>
                </tr>
              ) : (
                filteredTableRows.map((row: any, idx: number) => {
                  const pName = row.patientName || 'Patient';
                  const pDate = row.date || 'Recent';
                  const pService = row.service || 'Consultation';
                  const pPrice = row.price || '₦25,000';
                  const pDoctor = row.doctor || 'Physician';
                  const pStatus = row.status || 'Check In';
                  const isCheckIn = pStatus === 'Check In' || pStatus === 'CHECKED_IN';

                  return (
                    <tr key={row.id || idx} className="hover:bg-slate-50/80 transition">
                      <td className="py-4 pl-3">
                        <input type="checkbox" className="rounded border-slate-300 text-[#7fc453] focus:ring-[#7fc453]" />
                      </td>
                      <td className="py-4 flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-emerald-100 text-[#7fc453] font-black flex items-center justify-center text-xs overflow-hidden shadow-sm">
                          <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=faces" alt="Patient" className="w-full h-full object-cover" />
                        </div>
                        <span className="font-extrabold text-[#0a1a30]">{pName}</span>
                      </td>
                      <td className="py-4 text-slate-500 font-medium">{pDate}</td>
                      <td className="py-4 text-slate-700 font-bold">{pService}</td>
                      <td className="py-4 text-slate-900 font-black">{pPrice}</td>
                      <td className="py-4 text-slate-600 font-medium">{pDoctor}</td>
                      <td className="py-4">
                        <span
                          className={`px-3.5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1.5 ${
                            isCheckIn
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isCheckIn ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                          {isCheckIn ? 'Check In' : 'Pending'}
                        </span>
                      </td>
                      <td className="py-4 pr-3 text-right">
                        <div className="flex items-center justify-end gap-2 text-slate-400">
                          <button
                            onClick={() => setSelectedPatient(row)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 hover:text-slate-700 transition"
                            title="View"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => alert(`Editing appointment for ${pName}`)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 hover:text-slate-700 transition"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setAppointments(appointments.filter((_, i) => i !== idx));
                            }}
                            className="p-1.5 rounded-lg hover:bg-rose-50 hover:text-rose-600 transition"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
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
      </div>

      {/* Add New Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-[32px] max-w-md w-full p-7 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-black text-[#0a1a30]">Add New Patient / Appointment</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="p-2 rounded-xl text-slate-400 hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-600">Patient Name</label>
                <input type="text" placeholder="e.g. Jane Doe" className="w-full mt-1 p-3 rounded-2xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/50" />
              </div>
              <div>
                <label className="font-bold text-slate-600">Clinic / Service</label>
                <input type="text" placeholder="e.g. Pediatric Primary" className="w-full mt-1 p-3 rounded-2xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/50" />
              </div>
              <div>
                <label className="font-bold text-slate-600">Doctor Name</label>
                <input type="text" placeholder="e.g. Dr. Felix Harries" className="w-full mt-1 p-3 rounded-2xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/50" />
              </div>
              <div>
                <label className="font-bold text-slate-600">Price ($)</label>
                <input type="text" placeholder="150.00" className="w-full mt-1 p-3 rounded-2xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/50" />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setIsAddModalOpen(false)} className="px-5 py-3 rounded-full border border-slate-200 text-slate-600 font-bold">
                Cancel
              </button>
              <button
                onClick={() => {
                  alert('Patient added successfully!');
                  setIsAddModalOpen(false);
                }}
                className="px-6 py-3 rounded-full text-white font-bold shadow-md"
                style={{ backgroundColor: MAIN_COLOR }}
              >
                Save Patient
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
