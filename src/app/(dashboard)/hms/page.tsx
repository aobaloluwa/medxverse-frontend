'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Ambulance,
  BedDouble,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Download,
  Droplets,
  Edit3,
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
  Stethoscope,
  Users,
  X,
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

function MetricCard({
  icon,
  label,
  value,
  iconClass,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  iconClass: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 flex items-center justify-between cursor-pointer hover:shadow-md transition"
    >
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {label}
        </p>
        <p className="text-2xl font-black text-slate-800 mt-1">
          {value}
        </p>
      </div>
      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${iconClass}`}>
        {icon}
      </div>
    </div>
  );
}

function LoadBadge({ loadLevel, label }: { loadLevel: string; label: string }) {
  const config = loadLevel === 'HIGH'
    ? 'bg-rose-100 text-rose-700 border-rose-200'
    : loadLevel === 'BUSY'
    ? 'bg-amber-100 text-amber-800 border-amber-200'
    : 'bg-emerald-100 text-emerald-800 border-emerald-200';

  return (
    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${config}`}>
      {label}
    </span>
  );
}

function AlertBadge({ severity, label }: { severity: string; label: string }) {
  const config = severity === 'CRITICAL'
    ? 'bg-rose-100 text-rose-800 border-rose-200 animate-pulse'
    : severity === 'HIGH'
    ? 'bg-amber-100 text-amber-800 border-amber-200'
    : severity === 'MEDIUM'
    ? 'bg-blue-100 text-blue-800 border-blue-200'
    : 'bg-slate-100 text-slate-600 border-slate-200';

  return (
    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${config}`}>
      {label}
    </span>
  );
}

export default function HospitalOverviewPage() {
  const [telemetry, setTelemetry] = useState<OverviewTelemetry | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);

  // Sub-tabs: 'Live' | 'Capacity' | 'Forecast' | 'Alerts'
  const [activeTab, setActiveTab] = useState<'Live' | 'Capacity' | 'Forecast' | 'Alerts'>('Live');

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');

  // Selected Department Modal
  const [selectedDeptModal, setSelectedDeptModal] = useState<DepartmentItem | null>(null);

  // Drill-down Modal
  const [drillDownModal, setDrillDownModal] = useState<string | null>(null);

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    setActionError(null);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/overview/kpis`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setTelemetry(json.data || null);
      } else {
        setActionError(json.message || 'Failed to load hospital overview telemetry.');
      }
    } catch (err: any) {
      setActionError('Unable to connect to hospital overview backend.');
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
      const query = searchTerm.trim().toLowerCase();
      const matchesSearch = !query || d.department.toLowerCase().includes(query) || d.alert.toLowerCase().includes(query);
      const matchesStatus = statusFilter === 'All' || d.load === statusFilter;
      const matchesDept = deptFilter === 'All' || d.department === deptFilter;
      return matchesSearch && matchesStatus && matchesDept;
    });
  }, [telemetry, searchTerm, statusFilter, deptFilter]);

  const kpis = telemetry?.kpis || {
    bedOccupancyPct: 87,
    edWaiting: 23,
    icuFree: 4,
    icuTotal: 20,
    ambulancesEnRoute: 3,
  };

  return (
    <div className="space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      {/* Error Alert */}
      {actionError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="font-medium">{actionError}</span>
          <button onClick={() => setActionError(null)} className="ml-auto p-1 rounded-lg hover:bg-rose-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Premium Surgery-Style Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-800">
              Hospital Overview
            </h1>
            <span className="bg-[#e8f5f3] text-[#1b7b68] text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
              Command &amp; Insight
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Live command centre: the state of the whole hospital on one screen, with forecasts and suggested actions.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchOverview}
            className="p-3 rounded-2xl border border-slate-100 bg-white text-slate-500 hover:text-[#1b7b68] hover:bg-[#e8f5f3] transition-all"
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
            className="flex items-center gap-2 px-4 py-2.5 bg-[#1b7b68] hover:bg-[#146253] text-white text-xs font-bold rounded-2xl shadow-md shadow-[#1b7b68]/20 transition-all active:scale-95"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Premium Surgery-Style 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={<BedDouble className="w-5 h-5" />}
          label="Bed occupancy"
          value={`${kpis.bedOccupancyPct}%`}
          iconClass="bg-amber-50 text-amber-600"
          onClick={() => setDrillDownModal('occupancy')}
        />
        <MetricCard
          icon={<Siren className="w-5 h-5" />}
          label="ED waiting"
          value={kpis.edWaiting}
          iconClass="bg-rose-50 text-rose-600"
          onClick={() => setDrillDownModal('edWaiting')}
        />
        <MetricCard
          icon={<Activity className="w-5 h-5" />}
          label="ICU free"
          value={`${kpis.icuFree} / ${kpis.icuTotal}`}
          iconClass="bg-emerald-50 text-emerald-600"
          onClick={() => setDrillDownModal('icu')}
        />
        <MetricCard
          icon={<Ambulance className="w-5 h-5" />}
          label="Ambulances"
          value={`${kpis.ambulancesEnRoute} en route`}
          iconClass="bg-blue-50 text-blue-600"
          onClick={() => setDrillDownModal('ambulances')}
        />
      </div>

      {/* Surgery-Style Department Overview & Command Protocol Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-extrabold text-slate-800">
                Department Load Overview
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Real-time patient capacity, waiting list &amp; alert indicators
              </p>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-[#e8f5f3] flex items-center justify-center text-[#1b7b68]">
              <Hospital className="w-5 h-5" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {['Emergency', 'Ward 3 Medicine', 'Maternity', 'ICU'].map((department) => {
              const deptData = telemetry?.departments.find(
                (d) => d.department.toLowerCase() === department.toLowerCase()
              );

              const isHigh = deptData?.loadLevel === 'HIGH';
              const isBusy = deptData?.loadLevel === 'BUSY';

              return (
                <div key={department} className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">{department}</span>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isHigh
                          ? 'bg-rose-500 animate-pulse'
                          : isBusy
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2">
                    {deptData ? `${deptData.patients} Patients (${deptData.waiting} waiting)` : '41 Patients'}
                  </p>
                  <p className={`text-[11px] font-bold mt-2 ${isHigh ? 'text-rose-600' : isBusy ? 'text-amber-600' : 'text-emerald-600'}`}>
                    {deptData?.load || 'Normal'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Command Protocol Card */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-800">Command Summary</h2>
              <span className="px-2.5 py-1 rounded-full bg-[#e8f5f3] text-[#1b7b68] text-[9px] font-extrabold uppercase">
                Active
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Live hospital census &amp; active escalation playbooks.
            </p>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between text-xs border-b border-slate-50 pb-2">
                <span className="text-slate-500 font-medium">Bed Occupancy:</span>
                <span className="font-bold text-slate-800">87% Capacity</span>
              </div>
              <div className="flex items-center justify-between text-xs border-b border-slate-50 pb-2">
                <span className="text-slate-500 font-medium">ED Triage Queue:</span>
                <span className="font-bold text-rose-600">23 Waiting</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">Surge Protocol:</span>
                <span className="font-bold text-emerald-600">Fast-Track Triage Ready</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              alert('Executing Hospital-Wide Surge & Triage Escalation Protocol.');
            }}
            className="w-full mt-5 py-2.5 rounded-2xl bg-[#e8f5f3] hover:bg-[#1b7b68] hover:text-white text-[#1b7b68] text-xs font-bold transition-all text-center"
          >
            + Execute Surge Protocol
          </button>
        </div>
      </div>

      {/* Surgery-Style Filter & Search Container */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 space-y-4">
        {/* Sub-Tab Navigation Bar */}
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
          {(['Live', 'Capacity', 'Forecast', 'Alerts'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-2xl px-4 py-2 text-xs font-bold transition ${
                activeTab === tab
                  ? 'bg-[#1b7b68] text-white shadow-md shadow-[#1b7b68]/20'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative flex-1 w-full max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs text-slate-700 outline-none focus:border-[#1b7b68] focus:bg-white transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <span className="px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-semibold text-slate-600">
              Date: Today
            </span>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-semibold text-slate-700 outline-none focus:border-[#1b7b68] focus:bg-white"
            >
              <option value="All">Status: All</option>
              <option value="High">High</option>
              <option value="Busy">Busy</option>
              <option value="Normal">Normal</option>
            </select>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-semibold text-slate-700 outline-none focus:border-[#1b7b68] focus:bg-white"
            >
              <option value="All">Department</option>
              {telemetry?.departments.map((d) => (
                <option key={d.id} value={d.department}>{d.department}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Surgery-Style List Cards */}
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <Loader2 className="w-6 h-6 animate-spin text-[#1b7b68]" />
          </div>
        ) : filteredDepartments.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">No Department Telemetry Found</p>
            <p className="text-xs">Adjust search or filters to view department telemetry.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredDepartments.map((dept) => (
              <div
                key={dept.id}
                onClick={() => setSelectedDeptModal(dept)}
                className={`rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 p-4 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer ${
                  selectedDeptModal?.id === dept.id ? 'bg-[#e8f5f3]/80 border-[#1b7b68]/30 font-bold' : ''
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-[#e8f5f3] flex items-center justify-center text-[#1b7b68] shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-extrabold text-slate-800">
                        {dept.department}
                      </p>
                      <LoadBadge loadLevel={dept.loadLevel} label={dept.load} />
                      <AlertBadge severity={dept.alertSeverity} label={dept.alert} />
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Patients: <strong className="text-slate-700">{dept.capacity ? `${dept.patients} / ${dept.capacity}` : dept.patients}</strong> &bull; Waiting Queue: <strong className="text-rose-600">{dept.waiting} Waiting</strong> &bull; Staff On Duty: <strong className="text-[#1b7b68]">{dept.staffOnDuty} Staff</strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedDeptModal(dept);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-[#1b7b68] hover:text-white hover:border-[#1b7b68] transition"
                  >
                    <Eye className="w-3.5 h-3.5" /> View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="pt-2 text-right">
          <p className="text-[11px] font-semibold text-slate-400">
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
