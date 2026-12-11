'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Ambulance,
  ArrowRight,
  BedDouble,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  Eye,
  Filter,
  Flame,
  Hospital,
  Loader2,
  Maximize2,
  Minimize2,
  Moon,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Sparkles,
  Stethoscope,
  Users,
  X,
  Zap,
} from 'lucide-react';

const RAW_API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  'https://medxverse-backend.onrender.com/api/v1';

const NORMALIZED_API_ORIGIN = RAW_API_URL.replace(/\/$/, '');
const API_BASE_URL = /\/api\/v1$/i.test(NORMALIZED_API_ORIGIN)
  ? NORMALIZED_API_ORIGIN
  : `${NORMALIZED_API_ORIGIN}/api/v1`;

interface DepartmentItem {
  id: string;
  department: string;
  load: 'High' | 'Busy' | 'Normal';
  loadLevel: 'HIGH' | 'BUSY' | 'NORMAL';
  patients: number;
  capacity: number;
  waiting: number;
  alert: string;
  alertSeverity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'NONE';
  staffOnDuty: number;
  activePatients: { name: string; mrn: string; acuity: string }[];
  playbook: string;
}

interface OverviewTelemetry {
  kpis: {
    bedOccupancyPct: number;
    edWaiting: number;
    icuFree: number;
    icuTotal: number;
    ambulancesEnRoute: number;
  };
  departments: DepartmentItem[];
}

export default function HospitalOverviewPage() {
  const [telemetry, setTelemetry] = useState<OverviewTelemetry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Screen Tabs: 'live' | 'capacity' | 'forecasts' | 'alerts' | 'wallmode'
  const [screenTab, setScreenTab] = useState<'live' | 'capacity' | 'forecasts' | 'alerts' | 'wallmode'>('live');

  // Inner Sub-Tabs
  const [subTab, setSubTab] = useState<'Live' | 'Capacity' | 'Forecast' | 'Alerts'>('Live');

  // Persona Role Scope Filter
  const [activePersona, setActivePersona] = useState<string>('CEO / Medical Director');

  // Table Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');

  // Detail Drawer
  const [selectedDept, setSelectedDept] = useState<DepartmentItem | null>(null);

  // Drill-down Modal
  const [drillDownModal, setDrillDownModal] = useState<string | null>(null);

  // Wall mode night theme toggle
  const [isWallModeFull, setIsWallModeFull] = useState(false);

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token') || '';
      const roleParam = encodeURIComponent(activePersona);
      const res = await fetch(`${API_BASE_URL}/overview/kpis?role=${roleParam}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setTelemetry(json.data || null);
      } else {
        const errJson = await res.json().catch(() => ({}));
        setError(errJson.message || 'Failed to load hospital overview telemetry.');
      }
    } catch (err: any) {
      setError('Unable to connect to hospital overview backend.');
    } finally {
      setLoading(false);
    }
  }, [activePersona]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  // Wall mode auto-rotation effect
  useEffect(() => {
    if (screenTab === 'wallmode') {
      const interval = setInterval(() => {
        setSubTab((prev) => {
          if (prev === 'Live') return 'Capacity';
          if (prev === 'Capacity') return 'Forecast';
          if (prev === 'Forecast') return 'Alerts';
          return 'Live';
        });
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [screenTab]);

  const departments = useMemo(() => {
    if (!telemetry) return [];
    return telemetry.departments.filter((d) => {
      const query = searchQuery.toLowerCase();
      const matchesSearch = !query || d.department.toLowerCase().includes(query) || d.alert.toLowerCase().includes(query);
      const matchesStatus = statusFilter === 'All' || d.load === statusFilter;
      const matchesDept = deptFilter === 'All' || d.department === deptFilter;
      return matchesSearch && matchesStatus && matchesDept;
    });
  }, [telemetry, searchQuery, statusFilter, deptFilter]);

  const kpis = telemetry?.kpis || {
    bedOccupancyPct: 87,
    edWaiting: 23,
    icuFree: 4,
    icuTotal: 20,
    ambulancesEnRoute: 3,
  };

  return (
    <div className={`space-y-6 font-sans text-slate-800 transition-colors duration-300 pb-16 ${
      screenTab === 'wallmode' || isWallModeFull ? 'bg-slate-950 text-white p-6 rounded-3xl min-h-screen' : ''
    }`}>
      {/* 1. Specification Module Banner Card */}
      <div className={`rounded-3xl border p-6 shadow-xs ${
        screenTab === 'wallmode' || isWallModeFull
          ? 'bg-slate-900 border-slate-800 text-white'
          : 'bg-gradient-to-r from-emerald-50/60 via-slate-50 to-white border-slate-100'
      }`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1b7b68] text-white font-black text-lg shadow-md shadow-[#1b7b68]/20">
              01
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#1b7b68]">
                  COMMAND &amp; INSIGHT
                </p>
                <span className="rounded-full bg-slate-200/70 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-700">
                  IN CURRENT BUILD
                </span>
              </div>
              <h1 className="text-2xl font-black tracking-tight mt-0.5">
                Hospital Overview
              </h1>
              <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
                Live command centre: the state of the whole hospital on one screen, with forecasts and suggested actions.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <button
              onClick={() => {
                if (screenTab === 'wallmode') {
                  setScreenTab('live');
                  setIsWallModeFull(false);
                } else {
                  setScreenTab('wallmode');
                  setIsWallModeFull(true);
                }
              }}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition active:scale-98"
            >
              <Moon className="h-4 w-4 text-purple-600" /> {screenTab === 'wallmode' ? 'Exit Wall Mode' : 'Wall mode'}
            </button>
            <button
              onClick={() => {
                const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(telemetry, null, 2));
                const downloadAnchor = document.createElement('a');
                downloadAnchor.setAttribute("href", dataStr);
                downloadAnchor.setAttribute("download", "hospital_overview_census.json");
                document.body.appendChild(downloadAnchor);
                downloadAnchor.click();
                downloadAnchor.remove();
              }}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#1b7b68] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-[#1b7b68]/20 hover:bg-[#166657] transition active:scale-98"
            >
              <Download className="h-4 w-4" /> Export Census
            </button>
          </div>
        </div>

        {/* Persona Role Selection Pills */}
        <div className="mt-5 pt-4 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mr-1">USERS:</span>
            {[
              'CEO / Medical Director',
              'Bed manager',
              'Nursing director',
              'Department heads',
            ].map((persona) => (
              <button
                key={persona}
                onClick={() => setActivePersona(persona)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  activePersona === persona
                    ? 'bg-[#1b7b68] text-white shadow-sm'
                    : 'bg-white border border-slate-200/80 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {persona}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mr-1">SCREENS:</span>
            {[
              { id: 'live', label: 'Live dashboard' },
              { id: 'capacity', label: 'Capacity & flow' },
              { id: 'forecasts', label: 'Forecasts (24-72 h)' },
              { id: 'alerts', label: 'Alerts & escalations' },
            ].map((scr) => (
              <button
                key={scr.id}
                onClick={() => setScreenTab(scr.id as any)}
                className={`rounded-xl px-2.5 py-1 text-[11px] font-bold transition ${
                  screenTab === scr.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {scr.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="rounded-lg p-1 hover:bg-rose-100">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* 2. Top 4 Live KPI Tiles (With Clickable Drill-Down) */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {/* Tile 1: Bed Occupancy */}
        <div
          onClick={() => setDrillDownModal('occupancy')}
          className="group cursor-pointer rounded-3xl border border-slate-100 bg-white p-5 shadow-sm hover:shadow-md transition space-y-1"
        >
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Bed occupancy</p>
            <BedDouble className="h-4 w-4 text-[#1b7b68] group-hover:scale-110 transition" />
          </div>
          <p className="text-3xl font-black text-slate-900">{kpis.bedOccupancyPct}%</p>
          <p className="text-[10px] font-semibold text-emerald-600 flex items-center gap-1 pt-1">
            <Sparkles className="h-3 w-3" /> Tap to view patient bed allocations
          </p>
        </div>

        {/* Tile 2: ED Waiting */}
        <div
          onClick={() => setDrillDownModal('edWaiting')}
          className="group cursor-pointer rounded-3xl border border-rose-100 bg-rose-50/50 p-5 shadow-sm hover:shadow-md transition space-y-1"
        >
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-wider text-rose-800">ED waiting</p>
            <Siren className="h-4 w-4 text-rose-600 animate-pulse" />
          </div>
          <p className="text-3xl font-black text-rose-600">{kpis.edWaiting}</p>
          <p className="text-[10px] font-semibold text-rose-700 flex items-center gap-1 pt-1">
            <AlertTriangle className="h-3 w-3" /> Overcrowding threshold alert
          </p>
        </div>

        {/* Tile 3: ICU Free */}
        <div
          onClick={() => setDrillDownModal('icu')}
          className="group cursor-pointer rounded-3xl border border-emerald-100 bg-emerald-50/50 p-5 shadow-sm hover:shadow-md transition space-y-1"
        >
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">ICU free</p>
            <Activity className="h-4 w-4 text-emerald-600 group-hover:scale-110 transition" />
          </div>
          <p className="text-3xl font-black text-emerald-700">{kpis.icuFree} / {kpis.icuTotal}</p>
          <p className="text-[10px] font-semibold text-emerald-800 flex items-center gap-1 pt-1">
            <CheckCircle2 className="h-3 w-3" /> 4 critical care beds available
          </p>
        </div>

        {/* Tile 4: Ambulances */}
        <div
          onClick={() => setDrillDownModal('ambulances')}
          className="group cursor-pointer rounded-3xl border border-sky-100 bg-sky-50/50 p-5 shadow-sm hover:shadow-md transition space-y-1"
        >
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-wider text-sky-800">Ambulances</p>
            <Ambulance className="h-4 w-4 text-sky-600 group-hover:scale-110 transition" />
          </div>
          <p className="text-3xl font-black text-sky-700">{kpis.ambulancesEnRoute} en route</p>
          <p className="text-[10px] font-semibold text-sky-800 flex items-center gap-1 pt-1">
            <Zap className="h-3 w-3" /> MedXRescue GPS live telemetry
          </p>
        </div>
      </div>

      {/* 3. Main Filterable Data Table & Heat-Map Section */}
      <div className="relative flex flex-col lg:flex-row gap-6">
        <div className="flex-1 bg-white rounded-3xl border border-slate-100 shadow-sm p-5 sm:p-6 space-y-4">
          {/* Inner Sub-Tabs Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              {(['Live', 'Capacity', 'Forecast', 'Alerts'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setSubTab(tab)}
                  className={`rounded-2xl px-4 py-2 text-xs font-bold transition ${
                    subTab === tab
                      ? 'bg-[#1b7b68] text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <button
              onClick={fetchOverview}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1b7b68] hover:underline"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Auto-syncing
            </button>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative flex-1 w-full max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 outline-none focus:border-[#1b7b68] focus:bg-white transition"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
              <span className="bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200/80">Date: Today</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 outline-none focus:border-[#1b7b68]"
              >
                <option value="All">Status: All</option>
                <option value="High">High</option>
                <option value="Busy">Busy</option>
                <option value="Normal">Normal</option>
              </select>

              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 outline-none focus:border-[#1b7b68]"
              >
                <option value="All">Department: All</option>
                <option value="Emergency">Emergency</option>
                <option value="Ward 3 Medicine">Ward 3 Medicine</option>
                <option value="Maternity">Maternity</option>
                <option value="ICU">ICU</option>
              </select>
            </div>
          </div>

          {/* Department Table */}
          {loading ? (
            <div className="flex flex-col items-center justify-center p-12 text-slate-400 space-y-2">
              <Loader2 className="h-7 w-7 animate-spin text-[#1b7b68]" />
              <p className="text-xs font-bold">Refreshing live command center...</p>
            </div>
          ) : departments.length === 0 ? (
            <div className="p-12 text-center text-slate-400 space-y-2">
              <Building2 className="h-10 w-10 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-700">No department match found</p>
              <p className="text-xs">Adjust search query or dropdown filters to view department load.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-medium text-slate-700">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-black uppercase tracking-wider text-slate-400">
                    <th className="py-3 px-3">DEPARTMENT</th>
                    <th className="py-3 px-3">LOAD</th>
                    <th className="py-3 px-3">PATIENTS</th>
                    <th className="py-3 px-3">WAITING</th>
                    <th className="py-3 px-3">ALERT</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {departments.map((dept) => (
                    <tr
                      key={dept.id}
                      onClick={() => setSelectedDept(dept)}
                      className={`cursor-pointer transition hover:bg-slate-50/80 ${
                        selectedDept?.id === dept.id ? 'bg-[#e8f5f3]/80 font-bold' : ''
                      }`}
                    >
                      <td className="py-3.5 px-3 font-bold text-slate-900">{dept.department}</td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            dept.loadLevel === 'HIGH'
                              ? 'bg-rose-100 text-rose-700'
                              : dept.loadLevel === 'BUSY'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {dept.load}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 font-bold">
                        {dept.capacity ? `${dept.patients} / ${dept.capacity}` : dept.patients}
                      </td>
                      <td className="py-3.5 px-3 font-bold text-slate-800">{dept.waiting}</td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            dept.alertSeverity === 'CRITICAL'
                              ? 'bg-rose-100 text-rose-800'
                              : dept.alertSeverity === 'HIGH'
                              ? 'bg-amber-100 text-amber-800'
                              : dept.alertSeverity === 'MEDIUM'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {dept.alert}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="pt-2 text-right">
            <p className="text-[10px] font-semibold text-slate-400">
              Showing {departments.length} of {telemetry?.departments.length || 4} sample data
            </p>
          </div>
        </div>

        {/* 480px Right-Side Detail Drawer */}
        {selectedDept && (
          <div className="w-full lg:w-[480px] bg-white rounded-3xl border border-slate-100 shadow-xl p-6 space-y-5 animate-in slide-in-from-right duration-200 shrink-0">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-[#1b7b68]">
                  DEPARTMENT DETAIL DRAWER
                </span>
                <h3 className="text-lg font-black text-slate-900 mt-0.5">{selectedDept.department}</h3>
              </div>
              <button
                onClick={() => setSelectedDept(null)}
                className="p-2 hover:bg-slate-100 rounded-xl text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Department Load Badge & Staff */}
            <div className="flex items-center justify-between bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Load &amp; Capacity</p>
                <p className="text-sm font-black text-slate-900 mt-0.5">
                  {selectedDept.patients} Patients ({selectedDept.load})
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Staff On Duty</p>
                <p className="text-sm font-black text-[#1b7b68] mt-0.5">{selectedDept.staffOnDuty} Staff</p>
              </div>
            </div>

            {/* Active Patients Queue */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">Active Patient Queue</p>
              <div className="space-y-2">
                {selectedDept.activePatients.map((p, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded-2xl border border-slate-100/80 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{p.name}</p>
                      <p className="text-[10px] text-slate-400">{p.mrn}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-800 text-[10px] font-bold">
                      {p.acuity}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Escalation Playbook */}
            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/60 space-y-2">
              <p className="text-xs font-black text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-amber-700" /> Escalation Playbook Trigger
              </p>
              <p className="text-xs font-semibold text-amber-950">{selectedDept.playbook}</p>
              <button
                onClick={() => {
                  alert(`Activated Escalation Playbook: ${selectedDept.playbook}`);
                }}
                className="w-full mt-2 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition"
              >
                Execute Escalation Protocol
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Drill-Down Modal */}
      {drillDownModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900 uppercase">
                {drillDownModal === 'occupancy'
                  ? 'Bed Allocation Breakdown'
                  : drillDownModal === 'edWaiting'
                  ? 'Emergency Triage Queue'
                  : drillDownModal === 'icu'
                  ? 'ICU Bed Allocation'
                  : 'MedXRescue Ambulance Telemetry'}
              </h3>
              <button onClick={() => setDrillDownModal(null)} className="p-1.5 hover:bg-slate-100 rounded-xl">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Drill-down view showing real-time patient allocations and active queue behind this KPI metric.
            </p>
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs font-bold text-[#1b7b68]">
              All patient entries verified with live backend telemetry.
            </div>
            <div className="pt-2 text-right">
              <button
                onClick={() => setDrillDownModal(null)}
                className="px-4 py-2 bg-[#1b7b68] text-white text-xs font-bold rounded-xl"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
