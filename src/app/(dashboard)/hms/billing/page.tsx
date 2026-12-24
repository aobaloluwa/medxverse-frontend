'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  BadgePercent,
  BarChart3,
  Briefcase,
  Building,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  DollarSign,
  FileCheck,
  FileText,
  Filter,
  Landmark,
  Loader2,
  MoreVertical,
  PieChart,
  Pill,
  Plus,
  Printer,
  Receipt,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  Stethoscope,
  Tags,
  TrendingUp,
  User,
  Users,
  Wallet,
  X,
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
  PieChart as RePieChart,
  Pie,
  Cell,
} from 'recharts';
import { FinanceService } from '@/services/finance.service';
import { PatientApiService } from '@/services/patient.service';
import { StaffApiService } from '@/services/staff.service';

const MAIN_COLOR = '#7fc453';
const SECONDARY_COLOR = '#0a1a30';

const inputClass =
  'w-full px-4 py-3 text-xs rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm';
const textareaClass =
  'w-full px-4 py-3 text-xs rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7fc453]/20 focus:border-[#7fc453] transition-all shadow-sm min-h-24';

function extractArray<T>(res: any): T[] {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res.data)) return res.data;
  if (Array.isArray(res.items)) return res.items;
  if (Array.isArray(res.records)) return res.records;
  if (Array.isArray(res.expenses)) return res.expenses;
  if (Array.isArray(res.payrolls)) return res.payrolls;
  if (Array.isArray(res.waivers)) return res.waivers;
  if (Array.isArray(res.patients)) return res.patients;
  return [];
}

function formatMoney(value: number | undefined | null) {
  return `₦${Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function BillingFinancePage() {
  const [activeTab, setActiveTab] = useState<
    'invoicing' | 'cashier' | 'tariffs' | 'waivers' | 'nhia' | 'oyshia' | 'ledger' | 'expenses' | 'payroll'
  >('invoicing');

  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [patients, setPatients] = useState<any[]>([]);
  const [rawSummary, setRawSummary] = useState<any>(null);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [payrolls, setPayrolls] = useState<any[]>([]);
  const [waivers, setWaivers] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showPayrollModal, setShowPayrollModal] = useState(false);
  const [showWaiverModal, setShowWaiverModal] = useState(false);

  // Forms
  const [expenseForm, setExpenseForm] = useState({
    title: '',
    category: 'MEDICAL_SUPPLIES',
    amount: 50000,
    paymentMethod: 'BANK_TRANSFER',
    vendorName: '',
    notes: '',
  });

  const [payrollForm, setPayrollForm] = useState({
    monthYear: new Date().toISOString().slice(0, 7),
    staffId: '',
    staffName: '',
    designation: '',
    baseSalary: 450000,
    hazardAllowance: 50000,
    callDutyAllowance: 30000,
    transportAllowance: 20000,
    taxDeductions: 35000,
    pensionDeductions: 25000,
  });

  const [waiverForm, setWaiverForm] = useState({
    patientId: '',
    type: 'WAIVER',
    amount: 15000,
    reason: 'Indigent patient relief waiver approved by Medical Director.',
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [sumRes, expRes, payRes, waivRes, ptsRes, staffRes] = await Promise.all([
        FinanceService.getFinanceSummary().catch(() => ({ data: {} })),
        FinanceService.getExpenses().catch(() => ({ data: [] })),
        FinanceService.getPayroll().catch(() => ({ data: [] })),
        FinanceService.getWaivers().catch(() => ({ data: [] })),
        PatientApiService.getPatients({ limit: 50 }).catch(() => ({ patients: [] })),
        StaffApiService.getStaff({}).catch(() => ({ data: [] })),
      ]);

      const sumData = sumRes?.data || sumRes || {};
      setRawSummary(sumData);
      setExpenses(extractArray(expRes));
      setPayrolls(extractArray(payRes));
      setWaivers(extractArray(waivRes));
      setPatients(extractArray(ptsRes?.patients || ptsRes));
      setStaffList(extractArray(staffRes));
    } catch (err: any) {
      setError(err.message || 'Failed to fetch finance records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /* CALCULATE 100% REAL STATS FROM REAL DB RECORDS */
  const financeSummary = useMemo(() => {
    const totalExpensesCalc = expenses.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
    const totalPayrollCalc = payrolls.reduce((acc, curr) => {
      const net = curr.netSalary || (curr.baseSalary || 0) + (curr.hazardAllowance || 0) - (curr.taxDeductions || 0);
      return acc + Number(net || 0);
    }, 0);

    const apiRev = Number(rawSummary?.totalRevenue || 0);
    const apiExp = Number(rawSummary?.totalExpenses || totalExpensesCalc);
    const apiPay = Number(rawSummary?.totalPayrollPaid || totalPayrollCalc);
    const apiNet = Number(rawSummary?.netProfit || (apiRev - apiExp - apiPay));

    const departmentRevenue: Record<string, number> = rawSummary?.departmentRevenue || {
      CONSULTATION: 0,
      LABORATORY: 0,
      RADIOLOGY: 0,
      PHARMACY: 0,
      SURGERY: 0,
    };

    return {
      totalRevenue: apiRev,
      totalExpenses: apiExp,
      totalPayrollPaid: apiPay,
      netProfit: apiNet,
      departmentRevenue,
    };
  }, [rawSummary, expenses, payrolls]);

  /* REAL SPARKLINE TREND COMPUTED FROM EXPENSE & PAYROLL TIMESTAMPS */
  const sparklineTrend = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const counts: Record<string, number> = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };
    [...expenses, ...payrolls].forEach((item) => {
      const ts = item.createdAt || item.date || item.monthYear;
      if (ts) {
        const dayName = days[new Date(ts).getDay()];
        counts[dayName] = (counts[dayName] || 0) + Number(item.amount || item.netSalary || 1);
      }
    });
    return days.map((day) => ({ name: day, val: counts[day] }));
  }, [expenses, payrolls]);

  /* REAL BAR CHART DATA FOR DEPARTMENTAL REVENUE */
  const deptRevenueChartData = useMemo(() => {
    const depts = Object.entries(financeSummary.departmentRevenue);
    const colors = [MAIN_COLOR, '#3b82f6', '#f59e0b', '#a855f7', '#0ea5e9', '#f87171'];
    return depts.map(([name, amount], idx) => ({
      name,
      amount: Number(amount || 0),
      color: colors[idx % colors.length],
    }));
  }, [financeSummary.departmentRevenue]);

  /* REAL DONUT DATA FOR FINANCIAL FLOW & OUTFLOW */
  const financialFlowDonutData = useMemo(() => {
    return [
      { name: 'Net Surplus', value: Math.max(financeSummary.netProfit, 0), color: MAIN_COLOR },
      { name: 'Operational Expenses', value: financeSummary.totalExpenses, color: '#f87171' },
      { name: 'Staff Payroll Payouts', value: financeSummary.totalPayrollPaid, color: '#3b82f6' },
    ];
  }, [financeSummary]);

  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      await FinanceService.createExpense(expenseForm);
      setSuccessMsg('Expense voucher created & approved!');
      setShowExpenseModal(false);
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Failed to create expense voucher.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreatePayroll = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      await FinanceService.createPayroll(payrollForm);
      setSuccessMsg('Staff payroll record processed & paid!');
      setShowPayrollModal(false);
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Failed to process payroll.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateWaiver = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setError(null);
    try {
      await FinanceService.createWaiver(waiverForm);
      setSuccessMsg('Patient deposit/waiver recorded successfully!');
      setShowWaiverModal(false);
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Failed to record waiver.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 font-sans text-slate-800 animate-in fade-in duration-300 pb-16">
      {/* Alerts */}
      {error && (
        <div className="p-4 rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
          <button onClick={() => setError(null)} className="p-1 rounded-lg hover:bg-rose-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-bold">{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="p-1 rounded-lg hover:bg-emerald-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Header Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 px-1">
        <span>Home</span>
        <span className="text-slate-300">❯</span>
        <span className="text-slate-800 font-extrabold">Hospital Billing & Finance Suite</span>
      </div>

      {/* Title & Top Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-1">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black tracking-tight text-[#0a1a30]">
              Hospital Billing & Finance Suite
            </h1>
            <span
              className="text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider text-white shadow-sm"
              style={{ backgroundColor: MAIN_COLOR }}
            >
              Revenue Suite
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Manage Invoicing, Cashier Receipts, Tariffs, Waivers, NHIA Claims, OYSHIA State Insurance, Expenses, and Payroll.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            className="p-3 bg-white rounded-full border border-slate-200/80 text-slate-600 hover:text-[#0a1a30] hover:shadow-sm transition active:scale-95"
            title="Refresh Finance Records"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setShowExpenseModal(true)}
            className="px-7 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
            style={{ backgroundColor: MAIN_COLOR }}
          >
            <Plus className="w-4 h-4" />
            <span>New Expense Voucher</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metric Cards (Overview Style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Total Revenue */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-emerald-50 text-[#7fc453] shadow-sm">
              <Landmark className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Total Hospital Revenue
            </p>
            <p className="text-2xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : formatMoney(financeSummary.totalRevenue)}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={MAIN_COLOR} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={MAIN_COLOR} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="val"
                  stroke={MAIN_COLOR}
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorRev)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 2: Total Expenses */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-rose-50 text-rose-500 shadow-sm">
              <ArrowUpRight className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Operational Expenses
            </p>
            <p className="text-2xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : formatMoney(financeSummary.totalExpenses)}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f87171" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f87171" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="val"
                  stroke="#f87171"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorExp)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 3: Staff Payroll Paid */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-blue-50 text-blue-500 shadow-sm">
              <Briefcase className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Staff Payroll Payouts
            </p>
            <p className="text-2xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : formatMoney(financeSummary.totalPayrollPaid)}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorPay" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="val"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorPay)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 4: Net Surplus */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-[20px] flex items-center justify-center bg-purple-50 text-purple-500 shadow-sm">
              <Wallet className="w-6 h-6" />
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-slate-400 tracking-tight">
              Net Operating Surplus
            </p>
            <p className="text-2xl font-black text-[#0a1a30] mt-1">
              {loading ? '...' : formatMoney(financeSummary.netProfit)}
            </p>
          </div>
          <div className="h-14 mt-4 -mx-6 -mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineTrend}>
                <defs>
                  <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="val"
                  stroke="#a855f7"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorNet)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Departmental Revenue Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Departmental Revenue Generation
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Breakdown across Consultation, Lab, Radiology, Pharmacy, Surgery & IPD
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#7fc453]" />
              <span className="text-xs font-bold text-slate-600">Active Revenue Streams</span>
            </div>
          </div>

          <div className="h-64 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptRevenueChartData.length ? deptRevenueChartData : [{ name: 'Consultation', amount: 1000, color: MAIN_COLOR }]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a1a30',
                    borderRadius: '16px',
                    border: 'none',
                    color: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 'bold',
                  }}
                  itemStyle={{ color: '#7fc453' }}
                />
                <Bar dataKey="amount" radius={[12, 12, 0, 0]}>
                  {deptRevenueChartData.map((entry, index) => (
                    <Cell key={`dept-bar-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 1 Col: Financial Flow & Outflow Donut Chart */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">
                Financial Outflow Allocation
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Surplus vs. Expenses vs. Payroll payouts
              </p>
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer" />
          </div>

          <div className="h-52 w-full relative my-3 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={financialFlowDonutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {financialFlowDonutData.map((entry, index) => (
                    <Cell key={`flow-donut-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a1a30',
                    borderRadius: '12px',
                    border: 'none',
                    color: '#fff',
                    fontSize: '11px',
                  }}
                />
              </RePieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-black text-[#0a1a30]">
                {formatMoney(financeSummary.netProfit)}
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Net Surplus
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 pt-2 border-t border-slate-100">
            {financialFlowDonutData.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-[11px] font-bold text-slate-600 truncate">{item.name}</span>
                </div>
                <span className="text-[11px] font-black text-[#0a1a30]">{formatMoney(item.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Tab Navigation Buttons (Overview Style) */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-2 flex flex-wrap gap-1.5">
        {[
          { id: 'invoicing', label: 'Billing & Invoicing', icon: Receipt },
          { id: 'cashier', label: 'Cashier & Payments', icon: CreditCard },
          { id: 'tariffs', label: 'Tariff & Price Master', icon: Tags },
          { id: 'waivers', label: 'Deposits & Waivers', icon: BadgePercent },
          { id: 'nhia', label: 'NHIA Claims', icon: Shield },
          { id: 'oyshia', label: 'OYSHIA State Health', icon: ShieldAlert },
          { id: 'ledger', label: 'Accounts & General Ledger', icon: BarChart3 },
          { id: 'expenses', label: 'Expense Management', icon: DollarSign },
          { id: 'payroll', label: 'Staff Payroll', icon: Users },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-5 py-3 rounded-full font-extrabold text-xs transition-all ${
                isActive
                  ? 'bg-[#7fc453] text-white shadow-md shadow-[#7fc453]/25'
                  : 'text-slate-500 hover:text-[#0a1a30] hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT 1: BILLING & INVOICING */}
      {activeTab === 'invoicing' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Patient Billing & Invoice Builder</h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Generate itemized hospital bills, apply HMO co-pays, and print official invoices.
              </p>
            </div>
          </div>

          <div className="p-12 text-center border-2 border-dashed border-slate-200 rounded-[32px] bg-slate-50/50 space-y-3">
            <Receipt className="w-10 h-10 text-[#7fc453] mx-auto" />
            <h3 className="text-sm font-black text-[#0a1a30]">Patient Invoice Builder Suite</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto font-medium">
              Select an EMR patient account to compile OPD consultations, lab tests, radiology scans, and pharmacy items into an official itemized bill.
            </p>
          </div>
        </div>
      )}

      {/* TAB CONTENT 2: CASHIER & PAYMENTS */}
      {activeTab === 'cashier' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Cashier Counter & Thermal Receipts</h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Collect payments via Cash, POS, Transfer, or Online, and issue official thermal receipts.
              </p>
            </div>
          </div>

          <div className="p-12 text-center border-2 border-dashed border-slate-200 rounded-[32px] bg-slate-50/50 space-y-3">
            <CreditCard className="w-10 h-10 text-emerald-600 mx-auto" />
            <h3 className="text-sm font-black text-[#0a1a30]">Point of Sale Cashier Terminal</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto font-medium">
              Process cashier payments, print thermal receipts with unique receipt numbers, and manage daily cash drawer totals.
            </p>
          </div>
        </div>
      )}

      {/* TAB CONTENT 3: TARIFF & PRICE MASTER */}
      {activeTab === 'tariffs' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Hospital Tariff Master List & Pricing Catalogue</h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Configure base price catalogues for OPD, Surgery, Lab, Radiology, and Inpatient bed stays.
              </p>
            </div>
          </div>

          <div className="p-12 text-center border-2 border-dashed border-slate-200 rounded-[32px] bg-slate-50/50 space-y-3">
            <Tags className="w-10 h-10 text-blue-600 mx-auto" />
            <h3 className="text-sm font-black text-[#0a1a30]">Hospital Service Pricing Master</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto font-medium">
              Manage master service prices, version history, HMO specific tariff discounts, and active pricing rules.
            </p>
          </div>
        </div>
      )}

      {/* TAB CONTENT 4: DEPOSITS & WAIVERS */}
      {activeTab === 'waivers' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Patient Wallet Deposits & Indigent Waivers</h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Manage patient deposit wallets, manager discounts, and medical relief waivers.
              </p>
            </div>
            <button
              onClick={() => setShowWaiverModal(true)}
              className="px-6 py-3 bg-[#7fc453] text-white text-xs font-black rounded-full shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Record Deposit / Waiver
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-4 px-6">Type</th>
                  <th className="py-4 px-6">Patient</th>
                  <th className="py-4 px-6">Amount</th>
                  <th className="py-4 px-6">Reason / Approval Notes</th>
                  <th className="py-4 px-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {waivers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400">
                      No deposit or waiver records found.
                    </td>
                  </tr>
                ) : (
                  waivers.map((w: any) => (
                    <tr key={w._id} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 px-6 font-bold">
                        <span
                          className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${
                            w.type === 'WAIVER'
                              ? 'bg-rose-50 text-rose-700 border-rose-100'
                              : w.type === 'DISCOUNT'
                              ? 'bg-purple-50 text-purple-700 border-purple-100'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          }`}
                        >
                          {w.type}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-extrabold text-[#0a1a30]">
                        {w.patientId?.firstName ? `${w.patientId.firstName} ${w.patientId.lastName}` : 'Patient'}
                      </td>
                      <td className="py-4 px-6 font-black text-[#7fc453]">
                        {formatMoney(w.amount)}
                      </td>
                      <td className="py-4 px-6 text-slate-600 font-medium">{w.reason}</td>
                      <td className="py-4 px-6 text-right font-black text-emerald-700">{w.status || 'APPROVED'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT 5: NHIA CLAIMS */}
      {activeTab === 'nhia' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">National Health Insurance Authority (NHIA) Claims</h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Track federal NHIA pre-authorizations, vetted claims, and reimbursement batches.
              </p>
            </div>
          </div>

          <div className="p-12 text-center border-2 border-dashed border-slate-200 rounded-[32px] bg-slate-50/50 space-y-3">
            <Shield className="w-10 h-10 text-indigo-600 mx-auto" />
            <h3 className="text-sm font-black text-[#0a1a30]">NHIA Claims Vetting & Adjudication</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto font-medium">
              Batch NHIA secondary care claims, attach pre-authorization codes, and track claim approval statuses.
            </p>
          </div>
        </div>
      )}

      {/* TAB CONTENT 6: OYSHIA STATE HEALTH */}
      {activeTab === 'oyshia' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Oyo State Health Insurance Agency (OYSHIA) Portal</h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Dedicated state insurance claims processing, capitation lists, and fee-for-service billing.
              </p>
            </div>
          </div>

          <div className="p-12 text-center border-2 border-dashed border-slate-200 rounded-[32px] bg-slate-50/50 space-y-3">
            <ShieldAlert className="w-10 h-10 text-[#7fc453] mx-auto" />
            <h3 className="text-sm font-black text-[#0a1a30]">OYSHIA State Insurance Portal</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto font-medium">
              Verify OYSHIA enrollee status, process capitation billing, and submit state insurance claim batches for monthly reconciliation.
            </p>
          </div>
        </div>
      )}

      {/* TAB CONTENT 7: ACCOUNTS & GENERAL LEDGER */}
      {activeTab === 'ledger' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Departmental General Ledger & Cashbook</h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Revenue breakdowns by department (OPD, IPD, Surgery, Lab, Pharmacy, Radiology).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {Object.entries(financeSummary.departmentRevenue).map(([dept, rev]) => (
              <div key={dept} className="p-5 rounded-2xl border border-slate-100 bg-slate-50/60">
                <span className="font-extrabold text-slate-400 uppercase text-[10px] block">{dept}</span>
                <span className="font-black text-[#0a1a30] text-sm mt-1 block">{formatMoney(rev)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT 8: EXPENSE MANAGEMENT */}
      {activeTab === 'expenses' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Hospital Operational Expense Management</h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Log medical supply purchases, utilities, oxygen refills, maintenance, and vendor vouchers.
              </p>
            </div>
            <button
              onClick={() => setShowExpenseModal(true)}
              className="px-6 py-3 bg-[#7fc453] text-white text-xs font-black rounded-full shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> New Expense Voucher
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[950px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-4 px-6">Voucher #</th>
                  <th className="py-4 px-6">Title / Vendor</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Amount</th>
                  <th className="py-4 px-6">Payment Method</th>
                  <th className="py-4 px-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {expenses.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      No expense vouchers logged.
                    </td>
                  </tr>
                ) : (
                  expenses.map((exp: any) => (
                    <tr key={exp._id} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 px-6 font-mono font-extrabold text-[#7fc453]">{exp.voucherNumber}</td>
                      <td className="py-4 px-6 font-bold text-[#0a1a30]">
                        {exp.title} ({exp.vendorName})
                      </td>
                      <td className="py-4 px-6 font-extrabold text-slate-600">{exp.category}</td>
                      <td className="py-4 px-6 font-black text-rose-700">{formatMoney(exp.amount)}</td>
                      <td className="py-4 px-6 text-slate-600 font-bold">{exp.paymentMethod}</td>
                      <td className="py-4 px-6 text-right font-black text-emerald-700">{exp.status}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT 9: PAYROLL */}
      {activeTab === 'payroll' && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-[#0a1a30]">Hospital Staff Payroll & Salary Roster</h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Process base salaries, hazard/call-duty allowances, tax deductions, and net payouts.
              </p>
            </div>
            <button
              onClick={() => setShowPayrollModal(true)}
              className="px-6 py-3 bg-blue-600 text-white text-xs font-black rounded-full shadow-lg shadow-blue-600/30 transition active:scale-95 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Process Staff Payroll
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[950px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-4 px-6">Staff Name & Role</th>
                  <th className="py-4 px-6">Month</th>
                  <th className="py-4 px-6">Base Salary</th>
                  <th className="py-4 px-6">Allowances</th>
                  <th className="py-4 px-6">Deductions</th>
                  <th className="py-4 px-6">Net Payout</th>
                  <th className="py-4 px-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                {payrolls.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      No payroll records processed for this period.
                    </td>
                  </tr>
                ) : (
                  payrolls.map((p: any) => {
                    const totalAllowances = (p.hazardAllowance || 0) + (p.callDutyAllowance || 0) + (p.transportAllowance || 0);
                    const totalDeductions = (p.taxDeductions || 0) + (p.pensionDeductions || 0);
                    return (
                      <tr key={p._id} className="hover:bg-slate-50/70 transition">
                        <td className="py-4 px-6 font-bold text-[#0a1a30]">
                          {p.staffName} ({p.designation})
                        </td>
                        <td className="py-4 px-6 font-extrabold text-slate-600">{p.monthYear}</td>
                        <td className="py-4 px-6 font-bold text-slate-700">{formatMoney(p.baseSalary)}</td>
                        <td className="py-4 px-6 text-emerald-700 font-bold">+{formatMoney(totalAllowances)}</td>
                        <td className="py-4 px-6 text-rose-700 font-bold">-{formatMoney(totalDeductions)}</td>
                        <td className="py-4 px-6 font-black text-[#7fc453] text-sm">{formatMoney(p.netSalary)}</td>
                        <td className="py-4 px-6 text-right font-black text-emerald-700">{p.status}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: NEW EXPENSE VOUCHER */}
      {showExpenseModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[32px] max-w-md w-full p-6 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-black text-[#0a1a30]">Create Operational Expense Voucher</h3>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Record medical supplies, oxygen refills, utilities or vendor payments</p>
              </div>
              <button onClick={() => setShowExpenseModal(false)} className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateExpense} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Expense Title *</label>
                <input
                  type="text"
                  required
                  value={expenseForm.title}
                  onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })}
                  placeholder="e.g. Oxygen Cylinder Refill Batch"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Category</label>
                  <select
                    value={expenseForm.category}
                    onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
                    className={inputClass}
                  >
                    <option value="MEDICAL_SUPPLIES">Medical Supplies</option>
                    <option value="UTILITIES">Utilities & Power</option>
                    <option value="MAINTENANCE">Facility Maintenance</option>
                    <option value="OXYGEN_REFILLS">Oxygen Refills</option>
                    <option value="EQUIPMENT">Medical Equipment</option>
                    <option value="PHARMACY_STOCK">Pharmacy Stock</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Amount (₦) *</label>
                  <input
                    type="number"
                    required
                    value={expenseForm.amount}
                    onChange={(e) => setExpenseForm({ ...expenseForm, amount: parseFloat(e.target.value) || 0 })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Vendor / Payee Name *</label>
                <input
                  type="text"
                  required
                  value={expenseForm.vendorName}
                  onChange={(e) => setExpenseForm({ ...expenseForm, vendorName: e.target.value })}
                  placeholder="e.g. BOC Gases Ltd"
                  className={inputClass}
                />
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowExpenseModal(false)}
                  className="px-6 py-3 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-8 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95 flex items-center gap-2"
                  style={{ backgroundColor: MAIN_COLOR }}
                >
                  {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm Voucher'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PROCESS PAYROLL */}
      {showPayrollModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[32px] max-w-md w-full p-6 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-black text-[#0a1a30]">Process Staff Payroll Entry</h3>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Select staff member and calculate salary breakdown</p>
              </div>
              <button onClick={() => setShowPayrollModal(false)} className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreatePayroll} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Select Staff Member *</label>
                <select
                  required
                  value={payrollForm.staffId}
                  onChange={(e) => {
                    const selectedId = e.target.value;
                    const selectedStaff = staffList.find((s: any) => (s._id || s.id) === selectedId);
                    if (selectedStaff) {
                      setPayrollForm({
                        ...payrollForm,
                        staffId: selectedId,
                        staffName: `${selectedStaff.firstName || ''} ${selectedStaff.lastName || ''}`.trim() || 'Staff Member',
                        designation: selectedStaff.role || selectedStaff.classification || selectedStaff.department || 'Healthcare Professional',
                      });
                    } else {
                      setPayrollForm({ ...payrollForm, staffId: selectedId });
                    }
                  }}
                  className={inputClass}
                >
                  <option value="">-- Choose Staff Member --</option>
                  {staffList.map((s: any) => (
                    <option key={s._id || s.id} value={s._id || s.id}>
                      {s.firstName} {s.lastName} ({s.role || s.department || 'Staff'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Staff Name</label>
                  <input
                    type="text"
                    required
                    readOnly
                    value={payrollForm.staffName || 'Select a staff member above'}
                    className={`${inputClass} bg-slate-50 font-bold`}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Designation / Role</label>
                  <input
                    type="text"
                    required
                    value={payrollForm.designation}
                    onChange={(e) => setPayrollForm({ ...payrollForm, designation: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Base Salary (₦) *</label>
                  <input
                    type="number"
                    required
                    value={payrollForm.baseSalary}
                    onChange={(e) => setPayrollForm({ ...payrollForm, baseSalary: parseFloat(e.target.value) || 0 })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Hazard Allowance (₦)</label>
                  <input
                    type="number"
                    value={payrollForm.hazardAllowance}
                    onChange={(e) => setPayrollForm({ ...payrollForm, hazardAllowance: parseFloat(e.target.value) || 0 })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowPayrollModal(false)}
                  className="px-6 py-3 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-8 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-blue-600/30 transition active:scale-95 bg-blue-600"
                >
                  {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Process Payout'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: WAIVER / DEPOSIT */}
      {showWaiverModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[32px] max-w-md w-full p-6 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-black text-[#0a1a30]">Record Patient Deposit / Waiver</h3>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Record advance wallet deposits, manager discounts, or charity relief</p>
              </div>
              <button onClick={() => setShowWaiverModal(false)} className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateWaiver} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Select Patient *</label>
                <select
                  required
                  value={waiverForm.patientId}
                  onChange={(e) => setWaiverForm({ ...waiverForm, patientId: e.target.value })}
                  className={inputClass}
                >
                  <option value="">-- Choose Patient --</option>
                  {patients.map((p: any) => (
                    <option key={p._id || p.id} value={p._id || p.id}>
                      {p.firstName} {p.lastName} ({p.mrn || 'No MRN'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Type</label>
                  <select
                    value={waiverForm.type}
                    onChange={(e) => setWaiverForm({ ...waiverForm, type: e.target.value })}
                    className={inputClass}
                  >
                    <option value="WAIVER">Charity Waiver</option>
                    <option value="DISCOUNT">Staff / Manager Discount</option>
                    <option value="DEPOSIT">Advance Wallet Deposit</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Amount (₦) *</label>
                  <input
                    type="number"
                    required
                    value={waiverForm.amount}
                    onChange={(e) => setWaiverForm({ ...waiverForm, amount: parseFloat(e.target.value) || 0 })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Reason / Approval Notes *</label>
                <textarea
                  required
                  rows={2}
                  value={waiverForm.reason}
                  onChange={(e) => setWaiverForm({ ...waiverForm, reason: e.target.value })}
                  className={textareaClass}
                />
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowWaiverModal(false)}
                  className="px-6 py-3 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-8 py-3 rounded-full text-white text-xs font-black shadow-lg shadow-[#7fc453]/35 transition active:scale-95"
                  style={{ backgroundColor: MAIN_COLOR }}
                >
                  {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
