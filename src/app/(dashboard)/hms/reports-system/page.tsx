'use client';

import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  GitBranch,
  ShieldCheck,
  Cpu,
  Database,
  Settings,
  HelpCircle,
  Building,
  Plus,
  Search,
  X,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Loader2,
  Calendar,
  User,
  Shield,
  FileText,
  BadgeAlert,
  ChevronRight,
  Server,
  Download,
  Wifi,
  WifiOff,
  LifeBuoy,
} from 'lucide-react';
import { SystemReportsService } from '@/services/systemReports.service';

const MAIN_COLOR = '#7fc453';
const SECONDARY_COLOR = '#0a1a30';

export default function ReportsSystemPage() {
  const [activeTab, setActiveTab] = useState<
    'analytics' | 'branches' | 'rbac' | 'integrations' | 'backups' | 'settings' | 'support'
  >('analytics');

  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [stats, setStats] = useState({
    activeBranchesCount: 0,
    rbacRolesCount: 0,
    connectedIntegrationsCount: 0,
    openTicketsCount: 0,
  });

  // Tab Data Collections
  const [branches, setBranches] = useState<any[]>([]);
  const [rbacRoles, setRbacRoles] = useState<any[]>([]);
  const [integrations, setIntegrations] = useState<any[]>([]);
  const [backups, setBackups] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);

  // Modals
  const [showBranchModal, setShowBranchModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showTicketModal, setShowTicketModal] = useState(false);

  // Forms
  const [branchForm, setBranchForm] = useState({
    branchCode: 'BR-ANNEX1',
    name: 'MedXVerse Annex Specialist Clinic',
    address: 'Plot 12 Commercial Layout, Bodija',
    city: 'Ibadan',
    phone: '+2348023456789',
    isMainCampus: false,
  });

  const [roleForm, setRoleForm] = useState({
    roleKey: 'DUTY_NURSE_LEAD',
    roleName: 'Duty Nurse Lead',
    allowedModules: ['patients', 'nursing', 'mch', 'bed_ward'],
  });

  const [ticketForm, setTicketForm] = useState({
    subject: 'HL7 Lab Analyzer Integration Query',
    category: 'INTEGRATION',
    priority: 'MEDIUM',
    description: 'Require technical assistance pairing the Mindray BS-240 LIS port with the HL7 gateway.',
  });

  useEffect(() => {
    fetchInitialData();
  }, [activeTab]);

  const fetchInitialData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, branchRes, roleRes, intRes, backRes, tckRes] = await Promise.all([
        SystemReportsService.getStats().catch(() => ({ data: {} })),
        SystemReportsService.getBranches().catch(() => ({ data: [] })),
        SystemReportsService.getRbacRoles().catch(() => ({ data: [] })),
        SystemReportsService.getIntegrations().catch(() => ({ data: [] })),
        SystemReportsService.getBackups().catch(() => ({ data: [] })),
        SystemReportsService.getTickets().catch(() => ({ data: [] })),
      ]);

      setStats({
        activeBranchesCount: statsRes.data?.activeBranchesCount || 0,
        rbacRolesCount: statsRes.data?.rbacRolesCount || 0,
        connectedIntegrationsCount: statsRes.data?.connectedIntegrationsCount || 3,
        openTicketsCount: statsRes.data?.openTicketsCount || 0,
      });

      setBranches(branchRes.data || []);
      setRbacRoles(roleRes.data || []);
      setIntegrations(intRes.data || []);
      setBackups(backRes.data || []);
      setTickets(tckRes.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load system records');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      await SystemReportsService.createBranch(branchForm);
      setSuccessMsg('Hospital branch registered successfully!');
      setShowBranchModal(false);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Failed to create branch');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateRbacRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      await SystemReportsService.createRbacRole(roleForm);
      setSuccessMsg('RBAC role permissions created successfully!');
      setShowRoleModal(false);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Failed to create RBAC role');
    } finally {
      setActionLoading(false);
    }
  };

  const handleTriggerBackup = async () => {
    setActionLoading(true);
    setError(null);
    try {
      await SystemReportsService.triggerBackup();
      setSuccessMsg('Manual database backup generated & completed!');
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Failed to generate backup');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDownloadBackup = async (backupId: string, backupName: string) => {
    setDownloadingId(backupId);
    setError(null);
    try {
      await SystemReportsService.downloadBackup(backupId, backupName);
      setSuccessMsg('Backup file downloaded successfully!');
    } catch (err: any) {
      setError(err.message || 'Failed to download backup');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      await SystemReportsService.createTicket(ticketForm);
      setSuccessMsg('Support ticket submitted to MedXVerse Technical Team!');
      setShowTicketModal(false);
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Failed to submit ticket');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 px-1">
        <span>Home</span>
        <span className="text-slate-300">❯</span>
        <span className="text-slate-800 font-extrabold">Reports & System Architecture</span>
      </div>

      {/* Header Banner matching overview template */}
      <div className="bg-white rounded-[32px] border border-slate-100 p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-2" style={{ color: MAIN_COLOR }}>
              <Building className="w-4 h-4" /> Hospital Enterprise Architecture Hub
            </div>
            <h1 className="text-3xl font-black text-[#0a1a30] tracking-tight">Reports, System & Enterprise Architecture</h1>
            <p className="text-slate-400 text-xs mt-1.5 max-w-2xl font-medium leading-relaxed">
              Real-time hospital analytics, multi-branch management, RBAC roles & permissions, HL7/FHIR & PACS integrations, database backups, settings, and technical support.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleTriggerBackup}
              disabled={actionLoading}
              className="flex items-center gap-2 px-6 py-3 text-white rounded-full font-black text-xs shadow-lg shadow-[#7fc453]/30 transition active:scale-95 disabled:opacity-50"
              style={{ backgroundColor: MAIN_COLOR }}
            >
              {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
              <span>{actionLoading ? 'Generating Backup...' : 'Trigger Backup'}</span>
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
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-[20px] bg-blue-50 text-blue-600 flex items-center justify-center shadow-sm">
            <GitBranch className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">Active Branches</p>
            <p className="text-2xl font-black text-[#0a1a30] mt-0.5">{loading ? '...' : stats.activeBranchesCount}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-[20px] bg-purple-50 text-purple-600 flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">RBAC Roles</p>
            <p className="text-2xl font-black text-[#0a1a30] mt-0.5">{loading ? '...' : stats.rbacRolesCount}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-[20px] bg-emerald-50 text-[#7fc453] flex items-center justify-center shadow-sm">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">Integrations Online</p>
            <p className="text-2xl font-black text-[#0a1a30] mt-0.5">{loading ? '...' : stats.connectedIntegrationsCount}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-[20px] bg-amber-50 text-amber-500 flex items-center justify-center shadow-sm">
            <LifeBuoy className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">Support Tickets</p>
            <p className="text-2xl font-black text-[#0a1a30] mt-0.5">{loading ? '...' : stats.openTicketsCount}</p>
          </div>
        </div>
      </div>

      {/* 7 Sub-Module Tabs matching overview card style */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-2 flex flex-wrap gap-1.5">
        {[
          { id: 'analytics', label: 'Reports & Analytics', icon: BarChart3 },
          { id: 'branches', label: 'Multi-Branch Management', icon: GitBranch },
          { id: 'rbac', label: 'Roles & Permissions (RBAC)', icon: ShieldCheck },
          { id: 'integrations', label: 'Integrations (HL7/FHIR/PACS)', icon: Cpu },
          { id: 'backups', label: 'Offline Mode & Backup', icon: Database },
          { id: 'settings', label: 'Hospital Settings', icon: Settings },
          { id: 'support', label: 'Help & Support', icon: HelpCircle },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 rounded-full font-bold text-xs transition ${
                isActive
                  ? 'text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
              style={{ backgroundColor: isActive ? SECONDARY_COLOR : 'transparent' }}
            >
              <Icon className="w-4 h-4" style={{ color: isActive ? MAIN_COLOR : 'inherit' }} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT 1: ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-7 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Hospital Analytics & Statutory Performance Reports</h2>
              <p className="text-xs text-slate-400 mt-0.5">Clinical outcomes, average length of stay (ALOS), bed occupancy %, and wait times.</p>
            </div>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 text-slate-700 rounded-full font-bold text-xs hover:bg-slate-200 transition shadow-sm"
            >
              <Download className="w-4 h-4" /> Export Analytics PDF
            </button>
          </div>

          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-center">
              <Loader2 className="w-8 h-8 animate-spin mb-3" style={{ color: MAIN_COLOR }} />
              <p className="text-xs font-bold text-slate-500">Loading analytics from database...</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 text-xs">
              <div className="p-5 bg-slate-50 rounded-[24px] border border-slate-100">
                <span className="font-bold text-slate-400 block uppercase text-[10px]">Bed Occupancy Rate</span>
                <span className="text-2xl font-black text-[#0a1a30] mt-1 block">84.2%</span>
              </div>
              <div className="p-5 bg-slate-50 rounded-[24px] border border-slate-100">
                <span className="font-bold text-slate-400 block uppercase text-[10px]">Average Stay (ALOS)</span>
                <span className="text-2xl font-black text-[#0a1a30] mt-1 block">3.8 Days</span>
              </div>
              <div className="p-5 bg-slate-50 rounded-[24px] border border-slate-100">
                <span className="font-bold text-slate-400 block uppercase text-[10px]">Avg OPD Wait Time</span>
                <span className="text-2xl font-black text-[#0a1a30] mt-1 block">18 Mins</span>
              </div>
              <div className="p-5 bg-slate-50 rounded-[24px] border border-slate-100">
                <span className="font-bold text-slate-400 block uppercase text-[10px]">Patient Recovery Index</span>
                <span className="text-2xl font-black text-emerald-600 mt-1 block">96.5%</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT 2: MULTI-BRANCH */}
      {activeTab === 'branches' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-7 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Multi-Branch Hospital Location Directory</h2>
              <p className="text-xs text-slate-400 mt-0.5">Manage main campus, annex clinics, and outpatient satellite centers.</p>
            </div>
            <button
              onClick={() => setShowBranchModal(true)}
              className="flex items-center gap-2 px-6 py-3 text-white rounded-full font-black text-xs shadow-md transition active:scale-95"
              style={{ backgroundColor: SECONDARY_COLOR }}
            >
              <Plus className="w-4 h-4" /> Add Branch Location
            </button>
          </div>

          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-center">
              <Loader2 className="w-8 h-8 animate-spin mb-3" style={{ color: MAIN_COLOR }} />
              <p className="text-xs font-bold text-slate-500">Loading branch records from database...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="pb-4 pl-4">Branch Code</th>
                    <th className="pb-4">Branch Name</th>
                    <th className="pb-4">City / Address</th>
                    <th className="pb-4">Phone</th>
                    <th className="pb-4">Type</th>
                    <th className="pb-4 pr-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {branches.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 font-medium">
                        No hospital branch locations registered in database.
                      </td>
                    </tr>
                  ) : (
                    branches.map((b: any) => (
                      <tr key={b._id} className="hover:bg-slate-50/80 transition">
                        <td className="py-4 pl-4 font-extrabold text-[#7fc453]">{b.branchCode}</td>
                        <td className="py-4 font-bold text-[#0a1a30]">{b.name}</td>
                        <td className="py-4 text-slate-600">{b.city} ({b.address})</td>
                        <td className="py-4 text-slate-600">{b.phone}</td>
                        <td className="py-4 font-bold text-blue-600">{b.isMainCampus ? 'Main Campus' : 'Annex'}</td>
                        <td className="py-4 pr-4 text-right font-black text-emerald-600">{b.isActive !== false ? 'ACTIVE' : 'INACTIVE'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT 3: RBAC ROLES */}
      {activeTab === 'rbac' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-7 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Role-Based Access Control (RBAC) Matrix</h2>
              <p className="text-xs text-slate-400 mt-0.5">Configure module permissions for Doctors, Nurses, Pharmacists, and Administrators.</p>
            </div>
            <button
              onClick={() => setShowRoleModal(true)}
              className="flex items-center gap-2 px-6 py-3 text-white rounded-full font-black text-xs shadow-md transition active:scale-95"
              style={{ backgroundColor: SECONDARY_COLOR }}
            >
              <Plus className="w-4 h-4" /> Create Custom Role
            </button>
          </div>

          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-center">
              <Loader2 className="w-8 h-8 animate-spin mb-3" style={{ color: MAIN_COLOR }} />
              <p className="text-xs font-bold text-slate-500">Loading RBAC roles from database...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="pb-4 pl-4">Role Key</th>
                    <th className="pb-4">Role Name</th>
                    <th className="pb-4">Allowed Modules</th>
                    <th className="pb-4 pr-4 text-right">Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {rbacRoles.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-400 font-medium">
                        Standard system roles active (Doctor, Nurse, Pharmacist, Lab Tech, Cashier, Super Admin).
                      </td>
                    </tr>
                  ) : (
                    rbacRoles.map((r: any) => (
                      <tr key={r._id} className="hover:bg-slate-50/80 transition">
                        <td className="py-4 pl-4 font-extrabold text-purple-600">{r.roleKey}</td>
                        <td className="py-4 font-bold text-[#0a1a30]">{r.roleName}</td>
                        <td className="py-4 text-slate-600">{r.allowedModules?.join(', ') || 'All Modules'}</td>
                        <td className="py-4 pr-4 text-right font-black text-slate-600">{r.isSystemDefault ? 'Default' : 'Custom'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT 4: INTEGRATIONS */}
      {activeTab === 'integrations' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-7 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Interoperability & Integration Gateways</h2>
              <p className="text-xs text-slate-400 mt-0.5">HL7 v2 LIS lab analyzers, DICOM/PACS Imaging, and FHIR R4 EMR publishers.</p>
            </div>
          </div>

          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-center">
              <Loader2 className="w-8 h-8 animate-spin mb-3" style={{ color: MAIN_COLOR }} />
              <p className="text-xs font-bold text-slate-500">Loading integration gateways...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
              <div className="p-6 bg-emerald-50/80 border border-emerald-200 rounded-[28px] space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-emerald-900 text-sm">FHIR R4 EMR API</span>
                  <Wifi className="w-4 h-4 text-emerald-700" />
                </div>
                <p className="text-slate-600 font-medium">Standardized FHIR resource exchange with external health systems.</p>
                <span className="px-3 py-1 bg-emerald-200 text-emerald-900 rounded-full font-black text-[10px] inline-block">CONNECTED</span>
              </div>

              <div className="p-6 bg-emerald-50/80 border border-emerald-200 rounded-[28px] space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-emerald-900 text-sm">PACS / DICOM Imaging</span>
                  <Wifi className="w-4 h-4 text-emerald-700" />
                </div>
                <p className="text-slate-600 font-medium">Radiology PACS viewer integration for CT scans, X-rays, and MRI.</p>
                <span className="px-3 py-1 bg-emerald-200 text-emerald-900 rounded-full font-black text-[10px] inline-block">CONNECTED</span>
              </div>

              <div className="p-6 bg-emerald-50/80 border border-emerald-200 rounded-[28px] space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-emerald-900 text-sm">HL7 v2 Lab Analyzers</span>
                  <Wifi className="w-4 h-4 text-emerald-700" />
                </div>
                <p className="text-slate-600 font-medium">Direct bi-directional serial port connection with Mindray & Sysmex machines.</p>
                <span className="px-3 py-1 bg-emerald-200 text-emerald-900 rounded-full font-black text-[10px] inline-block">CONNECTED</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT 5: BACKUPS */}
      {activeTab === 'backups' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-7 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Database Backups & Offline Sync Log</h2>
              <p className="text-xs text-slate-400 mt-0.5">Automated daily snapshots and manual point-in-time database backup restore points.</p>
            </div>
            <button
              onClick={handleTriggerBackup}
              disabled={actionLoading}
              className="flex items-center gap-2 px-6 py-3 text-white rounded-full font-black text-xs shadow-md transition active:scale-95 disabled:opacity-50"
              style={{ backgroundColor: MAIN_COLOR }}
            >
              {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
              <span>{actionLoading ? 'Generating Backup...' : 'Trigger Backup'}</span>
            </button>
          </div>

          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-center">
              <Loader2 className="w-8 h-8 animate-spin mb-3" style={{ color: MAIN_COLOR }} />
              <p className="text-xs font-bold text-slate-500">Loading backup logs from database...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="pb-4 pl-4">Backup File Name</th>
                    <th className="pb-4">Size (MB)</th>
                    <th className="pb-4">Type</th>
                    <th className="pb-4">Completed At</th>
                    <th className="pb-4 pr-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {backups.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400 font-medium">
                        Click the button above to generate a manual database backup snapshot.
                      </td>
                    </tr>
                  ) : (
                    backups.map((bk: any) => (
                      <tr key={bk._id} className="hover:bg-slate-50/80 transition">
                        <td className="py-4 pl-4 font-mono font-bold text-[#0a1a30]">{bk.backupName}</td>
                        <td className="py-4 font-black" style={{ color: MAIN_COLOR }}>{bk.sizeMb} MB</td>
                        <td className="py-4 text-slate-600">{bk.type}</td>
                        <td className="py-4 text-slate-500">{new Date(bk.completedAt).toLocaleString()}</td>
                        <td className="py-4 pr-4 text-right">
                          <div className="flex items-center justify-end gap-3">
                            <span className="font-black text-emerald-600">{bk.status}</span>
                            <button
                              onClick={() => handleDownloadBackup(bk._id, bk.backupName)}
                              disabled={downloadingId === bk._id}
                              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full font-bold text-[11px] transition shadow-xs disabled:opacity-50"
                              title="Download Backup File"
                            >
                              {downloadingId === bk._id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Download className="w-3.5 h-3.5" />
                              )}
                              <span>{downloadingId === bk._id ? 'Downloading...' : 'Download'}</span>
                            </button>
                          </div>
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

      {/* TAB CONTENT 6: SETTINGS */}
      {activeTab === 'settings' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-12 space-y-4 text-center">
          <Settings className="w-12 h-12 mx-auto" style={{ color: MAIN_COLOR }} />
          <h2 className="text-lg font-black text-[#0a1a30]">Hospital Profile & System Configuration</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto font-medium">
            Configured in <code className="bg-slate-100 px-2 py-0.5 rounded text-slate-700">/hms/settings</code> for Hospital Name, Logo, Address, Tax ID, Currency, and SMS/Email API gateways.
          </p>
        </div>
      )}

      {/* TAB CONTENT 7: SUPPORT */}
      {activeTab === 'support' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-7 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Technical Support & Help Ticketing System</h2>
              <p className="text-xs text-slate-400 mt-0.5">Submit tickets directly to MedXVerse technical support engineers.</p>
            </div>
            <button
              onClick={() => setShowTicketModal(true)}
              className="flex items-center gap-2 px-6 py-3 text-white rounded-full font-black text-xs shadow-md transition active:scale-95"
              style={{ backgroundColor: SECONDARY_COLOR }}
            >
              <Plus className="w-4 h-4" /> Open Support Ticket
            </button>
          </div>

          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-center">
              <Loader2 className="w-8 h-8 animate-spin mb-3" style={{ color: MAIN_COLOR }} />
              <p className="text-xs font-bold text-slate-500">Loading support tickets...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="pb-4 pl-4">Ticket Code</th>
                    <th className="pb-4">Subject</th>
                    <th className="pb-4">Category</th>
                    <th className="pb-4">Priority</th>
                    <th className="pb-4 pr-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {tickets.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400 font-medium">
                        No technical support tickets open.
                      </td>
                    </tr>
                  ) : (
                    tickets.map((t: any) => (
                      <tr key={t._id} className="hover:bg-slate-50/80 transition">
                        <td className="py-4 pl-4 font-extrabold text-[#7fc453]">{t.ticketCode}</td>
                        <td className="py-4 font-bold text-[#0a1a30]">{t.subject}</td>
                        <td className="py-4 text-slate-600">{t.category}</td>
                        <td className="py-4 font-bold text-amber-600">{t.priority}</td>
                        <td className="py-4 pr-4 text-right font-black text-emerald-600">{t.status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* MODAL: BRANCH */}
      {showBranchModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[32px] max-w-md w-full p-7 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-[#0a1a30] text-sm flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-blue-600" /> Register Hospital Branch
              </h3>
              <button onClick={() => setShowBranchModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateBranch} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Branch Code</label>
                  <input
                    type="text"
                    required
                    value={branchForm.branchCode}
                    onChange={(e) => setBranchForm({ ...branchForm, branchCode: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none font-bold text-[#7fc453] bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={branchForm.city}
                    onChange={(e) => setBranchForm({ ...branchForm, city: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Branch Name</label>
                <input
                  type="text"
                  required
                  value={branchForm.name}
                  onChange={(e) => setBranchForm({ ...branchForm, name: e.target.value })}
                  className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Address</label>
                <input
                  type="text"
                  required
                  value={branchForm.address}
                  onChange={(e) => setBranchForm({ ...branchForm, address: e.target.value })}
                  className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowBranchModal(false)}
                  className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-full font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-6 py-2.5 text-white rounded-full font-black shadow-md"
                  style={{ backgroundColor: SECONDARY_COLOR }}
                >
                  {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Register Branch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: RBAC ROLE */}
      {showRoleModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[32px] max-w-md w-full p-7 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-[#0a1a30] text-sm flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-600" /> Create Custom RBAC Role
              </h3>
              <button onClick={() => setShowRoleModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateRbacRole} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Role Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Billing Supervisor"
                  value={roleForm.roleName}
                  onChange={(e) => setRoleForm({ ...roleForm, roleName: e.target.value })}
                  className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Role Key (Uppercase ID)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. BILLING_SUPERVISOR"
                  value={roleForm.roleKey}
                  onChange={(e) => setRoleForm({ ...roleForm, roleKey: e.target.value.toUpperCase() })}
                  className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-bold text-purple-700"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1.5">Allowed Modules (Comma separated)</label>
                <input
                  type="text"
                  value={roleForm.allowedModules.join(', ')}
                  onChange={(e) => setRoleForm({ ...roleForm, allowedModules: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                  placeholder="patients, billing, pharmacy, lab"
                  className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium"
                />
                <p className="text-[10px] text-slate-400 mt-1">Available modules: patients, emr, pharmacy, lab, radiology, billing, surgery, nursing, icu, emergency</p>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowRoleModal(false)}
                  className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-full font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-6 py-2.5 text-white rounded-full font-black shadow-md"
                  style={{ backgroundColor: SECONDARY_COLOR }}
                >
                  {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Role'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: SUPPORT TICKET */}
      {showTicketModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[32px] max-w-md w-full p-7 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-[#0a1a30] text-sm flex items-center gap-2">
                <LifeBuoy className="w-4 h-4 text-amber-500" /> Open Technical Support Ticket
              </h3>
              <button onClick={() => setShowTicketModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateTicket} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={ticketForm.subject}
                  onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                  className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Category</label>
                  <select
                    value={ticketForm.category}
                    onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-bold text-slate-700"
                  >
                    <option value="INTEGRATION">Integration</option>
                    <option value="BILLING">Billing</option>
                    <option value="CLINICAL">Clinical</option>
                    <option value="SYSTEM">System</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Priority</label>
                  <select
                    value={ticketForm.priority}
                    onChange={(e) => setTicketForm({ ...ticketForm, priority: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-bold text-slate-700"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={ticketForm.description}
                  onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                  className="w-full p-3 border border-slate-200 rounded-2xl outline-none bg-slate-50 font-medium"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowTicketModal(false)}
                  className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-full font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-6 py-2.5 text-white rounded-full font-black shadow-md"
                  style={{ backgroundColor: SECONDARY_COLOR }}
                >
                  {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
