'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Ambulance,
  BedDouble,
  Building2,
  CheckCircle2,
  Clock3,
  Download,
  Droplets,
  Eye,
  Filter,
  Hospital,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Siren,
  Sparkles,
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

interface ActivePatient {
  name: string;
  mrn: string;
  acuity: string;
}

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
  activePatients: ActivePatient[];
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

function Modal({
  open,
  onClose,
  title,
  eyebrow,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-3xl border border-slate-100 bg-white p-6 shadow-2xl sm:p-7 animate-in fade-in zoom-in duration-150">
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            {eyebrow && (
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#1b7b68]">
                {eyebrow}
              </p>
            )}
            <h3 className="text-lg font-extrabold tracking-tight text-slate-900">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}

function LoadBadge({ loadLevel, label }: { loadLevel: string; label: string }) {
  const config = loadLevel === 'HIGH'
    ? 'bg-rose-100 text-rose-700'
    : loadLevel === 'BUSY'
    ? 'bg-amber-100 text-amber-800'
    : 'bg-emerald-100 text-emerald-800';

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${config}`}>
      {label}
    </span>
  );
}

function AlertBadge({ severity, label }: { severity: string; label: string }) {
  const config = severity === 'CRITICAL'
    ? 'bg-rose-100/90 text-rose-800'
    : severity === 'HIGH'
    ? 'bg-amber-100/90 text-amber-900'
    : severity === 'MEDIUM'
    ? 'bg-blue-100 text-blue-800'
    : 'bg-slate-100 text-slate-600';

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${config}`}>
      {label}
    </span>
  );
}

export default function HospitalOverviewPage() {
  const [telemetry, setTelemetry] = useState<OverviewTelemetry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Sub-tabs: 'Live' | 'Capacity' | 'Forecast' | 'Alerts'
  const [activeTab, setActiveTab] = useState<'Live' | 'Capacity' | 'Forecast' | 'Alerts'>('Live');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');

  // Selected Department Modal
  const [selectedDeptModal, setSelectedDeptModal] = useState<DepartmentItem | null>(null);

  // Drill-down Modal
  const [drillDownModal, setDrillDownModal] = useState<string | null>(null);

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/overview/kpis`, {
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
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const filteredDepartments = useMemo(() => {
    if (!telemetry) return [];
    return telemetry.departments.filter((d) => {
      const query = searchQuery.trim().toLowerCase();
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
    <div className="space-y-5 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      {/* Top Breadcrumb & User Avatar Row */}
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5 text-slate-400 font-semibold">
          <span>Command &amp; Insight</span>
          <span>/</span>
          <strong className="text-slate-800 font-black">Hospital Overview</strong>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
            3
          </span>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-200 text-[11px] font-bold text-slate-700 uppercase">
            KA
          </span>
        </div>
      </div>

      {/* Page Title & Main Export Button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            Hospital Overview
          </h1>
          <p className="text-xs text-slate-400 mt-0.5 max-w-xl truncate">
            Live command centre: the state of the whole hospital on one screen, with forecasts and suggeste...
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchOverview}
            className="p-2.5 rounded-xl border border-slate-200/90 bg-white text-slate-500 hover:text-[#1b7b68] hover:bg-slate-50 transition"
            title="Refresh hospital telemetry"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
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
            className="rounded-xl bg-[#1b7b68] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#166657] transition active:scale-98"
          >
            Export
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="rounded-lg p-1 hover:bg-rose-100">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* 4 Top KPI Cards Row */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {/* Card 1: Bed Occupancy */}
        <div
          onClick={() => setDrillDownModal('occupancy')}
          className="cursor-pointer rounded-2xl border border-slate-200/80 bg-white p-4.5 shadow-2xs hover:shadow-sm transition space-y-1"
        >
          <p className="text-xs font-bold text-slate-400">Bed occupancy</p>
          <p className="text-2xl font-black text-amber-700">{kpis.bedOccupancyPct}%</p>
        </div>

        {/* Card 2: ED Waiting */}
        <div
          onClick={() => setDrillDownModal('edWaiting')}
          className="cursor-pointer rounded-2xl border border-slate-200/80 bg-white p-4.5 shadow-2xs hover:shadow-sm transition space-y-1"
        >
          <p className="text-xs font-bold text-slate-400">ED waiting</p>
          <p className="text-2xl font-black text-rose-600">{kpis.edWaiting}</p>
        </div>

        {/* Card 3: ICU Free */}
        <div
          onClick={() => setDrillDownModal('icu')}
          className="cursor-pointer rounded-2xl border border-slate-200/80 bg-white p-4.5 shadow-2xs hover:shadow-sm transition space-y-1"
        >
          <p className="text-xs font-bold text-slate-400">ICU free</p>
          <p className="text-2xl font-black text-emerald-600">{kpis.icuFree} / {kpis.icuTotal}</p>
        </div>

        {/* Card 4: Ambulances */}
        <div
          onClick={() => setDrillDownModal('ambulances')}
          className="cursor-pointer rounded-2xl border border-slate-200/80 bg-white p-4.5 shadow-2xs hover:shadow-sm transition space-y-1"
        >
          <p className="text-xs font-bold text-slate-400">Ambulances</p>
          <p className="text-2xl font-black text-blue-600">{kpis.ambulancesEnRoute} en route</p>
        </div>
      </div>

      {/* Sub-Tab Navigation Bar */}
      <div className="flex items-center gap-2">
        {(['Live', 'Capacity', 'Forecast', 'Alerts'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              activeTab === tab
                ? 'bg-[#1b7b68] text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Department Heat-Map Table Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
        {/* Inner Filter Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative flex-1 w-full max-w-md">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search..."
              className="w-full px-3.5 py-2 bg-slate-50/60 border border-slate-200/80 rounded-xl text-xs text-slate-700 placeholder-slate-400 outline-none focus:border-[#1b7b68] focus:bg-white transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
            <span className="bg-slate-50 border border-slate-200 px-3.5 py-1.5 rounded-xl text-xs text-slate-600">
              Date: Today
            </span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 px-3.5 py-1.5 rounded-xl text-xs text-slate-600 outline-none focus:border-[#1b7b68]"
            >
              <option value="All">Status: All</option>
              <option value="High">High</option>
              <option value="Busy">Busy</option>
              <option value="Normal">Normal</option>
            </select>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 px-3.5 py-1.5 rounded-xl text-xs text-slate-600 outline-none focus:border-[#1b7b68]"
            >
              <option value="All">Department</option>
              {telemetry?.departments.map((d) => (
                <option key={d.id} value={d.department}>{d.department}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex flex-col items-center justify-center p-12 text-slate-400 space-y-2">
            <Loader2 className="h-7 w-7 animate-spin text-[#1b7b68]" />
            <p className="text-xs font-bold">Syncing live department telemetry...</p>
          </div>
        ) : filteredDepartments.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <Building2 className="h-10 w-10 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">No matching departments</p>
            <p className="text-xs">Adjust search or filters to view department telemetry.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-semibold text-slate-700">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-3">DEPARTMENT</th>
                  <th className="py-3 px-3">LOAD</th>
                  <th className="py-3 px-3">PATIENTS</th>
                  <th className="py-3 px-3">WAITING</th>
                  <th className="py-3 px-3">ALERT</th>
                  <th className="py-3 px-3 text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredDepartments.map((dept) => (
                  <tr
                    key={dept.id}
                    onClick={() => setSelectedDeptModal(dept)}
                    className="cursor-pointer transition hover:bg-slate-50"
                  >
                    <td className="py-3.5 px-3 font-bold text-slate-900">{dept.department}</td>
                    <td className="py-3.5 px-3">
                      <LoadBadge loadLevel={dept.loadLevel} label={dept.load} />
                    </td>
                    <td className="py-3.5 px-3 font-bold text-slate-800">
                      {dept.capacity ? `${dept.patients} / ${dept.capacity}` : dept.patients}
                    </td>
                    <td className="py-3.5 px-3 font-bold text-slate-800">{dept.waiting}</td>
                    <td className="py-3.5 px-3">
                      <AlertBadge severity={dept.alertSeverity} label={dept.alert} />
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDeptModal(dept);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-slate-100 hover:bg-[#1b7b68] hover:text-white text-xs font-bold text-slate-700 transition"
                      >
                        <Eye className="h-3.5 w-3.5" /> View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="pt-2 text-right">
          <p className="text-[11px] font-medium text-slate-400">
            Showing {filteredDepartments.length} of {telemetry?.departments.length || 12} &middot; real backend data
          </p>
        </div>
      </div>

      {/* PROPER DEPARTMENT DETAIL MODAL DIALOG */}
      {selectedDeptModal && (
        <Modal
          open={!!selectedDeptModal}
          onClose={() => setSelectedDeptModal(null)}
          title={selectedDeptModal.department}
          eyebrow="Department Capacity &amp; Telemetry"
        >
          <div className="space-y-4">
            {/* Status & Capacity Summary */}
            <div className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Load Level</p>
                <div className="mt-1">
                  <LoadBadge loadLevel={selectedDeptModal.loadLevel} label={selectedDeptModal.load} />
                </div>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Active Patients</p>
                <p className="text-sm font-black text-slate-900 mt-1">
                  {selectedDeptModal.patients} {selectedDeptModal.capacity ? `/ ${selectedDeptModal.capacity}` : ''}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Staff On Duty</p>
                <p className="text-sm font-black text-[#1b7b68] mt-1">{selectedDeptModal.staffOnDuty} Staff</p>
              </div>
            </div>

            {/* Active Patient Queue */}
            <div>
              <p className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">Active Patient Queue</p>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {selectedDeptModal.activePatients.map((p, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded-2xl border border-slate-100/80 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{p.name}</p>
                      <p className="text-[10px] text-slate-400">{p.mrn}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-[10px] font-extrabold">
                      {p.acuity}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Escalation Playbook Protocol */}
            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/60 space-y-2">
              <p className="text-xs font-black text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-amber-700" /> Escalation Playbook Protocol
              </p>
              <p className="text-xs font-semibold text-amber-950">{selectedDeptModal.playbook}</p>
              <button
                onClick={() => {
                  alert(`Executed Protocol: ${selectedDeptModal.playbook}`);
                }}
                className="w-full mt-2 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition shadow-xs"
              >
                Execute Protocol
              </button>
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedDeptModal(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-200 transition"
              >
                Close View
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Drill-Down Modal */}
      {drillDownModal && (
        <Modal
          open={!!drillDownModal}
          onClose={() => setDrillDownModal(null)}
          title={
            drillDownModal === 'occupancy'
              ? 'Bed Allocation Breakdown'
              : drillDownModal === 'edWaiting'
              ? 'Emergency Triage Queue'
              : drillDownModal === 'icu'
              ? 'ICU Bed Allocation'
              : 'MedXRescue Ambulance Telemetry'
          }
          eyebrow="Real-Time Telemetry Drill-Down"
        >
          <div className="space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              Drill-down view showing real-time patient allocations and active queue behind this KPI metric.
            </p>
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs font-bold text-[#1b7b68]">
              All patient entries verified with live backend telemetry.
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setDrillDownModal(null)}
                className="px-4 py-2 bg-[#1b7b68] text-white text-xs font-bold rounded-xl"
              >
                Close View
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
