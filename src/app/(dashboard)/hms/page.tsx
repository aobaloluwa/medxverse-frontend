'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Building2,
  Users,
  Bed,
  Siren,
  HeartPulse,
  Receipt,
  Plus,
  ArrowUpRight,
  Clock,
  Activity,
  AlertCircle,
  CheckCircle2,
  Ambulance,
  Calendar,
  Search,
  Sparkles,
  TrendingUp,
  ChevronRight,
  Shield,
  Stethoscope,
  Pill,
  FlaskConical,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';

export default function HospitalOverviewDashboard() {
  const { account } = useAuthStore();
  const hospitalName = account?.name || 'MedXVerse Medical Center';

  const [timeString, setTimeString] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeString(
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* 1. Command Header Bar */}
      <div className="bg-white rounded-3xl border border-slate-100/80 p-6 shadow-sm relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-gradient-to-br from-[#1b7b68]/10 via-[#1b7b68]/5 to-transparent rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-[#1b7b68] text-xs font-extrabold uppercase tracking-wider mb-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>Hospital Central Operations Command</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
              {hospitalName}
            </h1>
            <p className="text-slate-500 text-xs mt-1.5 max-w-2xl font-medium">
              Real-time clinical workstation monitoring inpatient beds, emergency triage, ICU vitals, revenue, and active department queues.
            </p>
          </div>

          {/* Clock & Rapid Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2.5 bg-slate-50 border border-slate-200/60 rounded-2xl text-center hidden sm:block">
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Live System Time</p>
              <p className="text-sm font-mono font-black text-[#1b7b68]">{timeString || '10:45:00 AM'}</p>
            </div>

            <Link
              href="/hms/front-desk"
              className="flex items-center gap-2 px-4 py-2.5 bg-[#1b7b68] text-white rounded-2xl font-bold text-xs hover:bg-[#145e50] transition shadow-md shadow-[#1b7b68]/20"
            >
              <Plus className="w-4 h-4" /> Patient Access & Triage
            </Link>

            <Link
              href="/hms/emergency"
              className="flex items-center gap-2 px-4 py-2.5 bg-rose-600 text-white rounded-2xl font-bold text-xs hover:bg-rose-700 transition shadow-md shadow-rose-600/20"
            >
              <Siren className="w-4 h-4" /> ED Triage Board
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Real-time Clinical Vitals Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Bed Occupancy */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between relative overflow-hidden group hover:border-[#1b7b68]/30 transition-all">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Bed Occupancy Rate</p>
            <p className="text-2xl font-black text-slate-800">84.5%</p>
            <p className="text-[11px] font-bold text-[#1b7b68]">142 / 168 Beds Occupied</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#1b7b68]/10 text-[#1b7b68] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
            <Bed className="w-6 h-6" />
          </div>
        </div>

        {/* Active Emergency Triage */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between relative overflow-hidden group hover:border-rose-200 transition-all">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Active ED Queue</p>
            <p className="text-2xl font-black text-rose-600">14 Patients</p>
            <p className="text-[11px] font-bold text-rose-500">3 Critical | 5 Urgent</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
            <Siren className="w-6 h-6" />
          </div>
        </div>

        {/* ICU Vitals */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between relative overflow-hidden group hover:border-blue-200 transition-all">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">ICU Census</p>
            <p className="text-2xl font-black text-slate-800">8 / 10 Beds</p>
            <p className="text-[11px] font-bold text-blue-600">4 Ventilators Active</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
            <HeartPulse className="w-6 h-6" />
          </div>
        </div>

        {/* Today's Revenue */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between relative overflow-hidden group hover:border-emerald-200 transition-all">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Daily Collections</p>
            <p className="text-2xl font-black text-emerald-700">₦4,850,000</p>
            <p className="text-[11px] font-bold text-emerald-600">+12% vs Yesterday</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
            <Receipt className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* 3. Landscape Multi-Panel Workstation Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Panel A: Live ED & OPD Triage Ticker */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <Siren className="w-4 h-4 text-rose-600" /> Live Emergency Triage & Waiting List
              </h2>
              <p className="text-xs text-slate-400 font-medium">Real-time triage queue ordered by medical urgency index.</p>
            </div>
            <Link
              href="/hms/front-desk"
              className="text-[#1b7b68] hover:text-[#145e50] font-bold text-xs flex items-center gap-1"
            >
              View Full Queue <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-slate-50 text-slate-400 font-extrabold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="p-3 rounded-l-2xl">Patient Name / MRN</th>
                  <th className="p-3">Complaint</th>
                  <th className="p-3">Triage Category</th>
                  <th className="p-3">Wait Time</th>
                  <th className="p-3 text-right rounded-r-2xl">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  {
                    name: 'Olamide Adeleke',
                    mrn: 'MRN-2025-081',
                    complaint: 'Severe Chest Pain & Dyspnea',
                    triage: 'CRITICAL',
                    waitTime: '2 mins',
                    avatar: 'Olamide',
                  },
                  {
                    name: 'Kemi Adebayo',
                    mrn: 'MRN-2025-044',
                    complaint: 'High Fever & Convulsions (Pediatric)',
                    triage: 'URGENT',
                    waitTime: '8 mins',
                    avatar: 'Kemi',
                  },
                  {
                    name: 'Chidi Okafor',
                    mrn: 'MRN-2025-012',
                    complaint: 'Acute Abdominal Pain',
                    triage: 'URGENT',
                    waitTime: '14 mins',
                    avatar: 'Chidi',
                  },
                  {
                    name: 'Fatima Umar',
                    mrn: 'MRN-2025-099',
                    complaint: 'Routine Antenatal Checkup',
                    triage: 'ROUTINE',
                    waitTime: '22 mins',
                    avatar: 'Fatima',
                  },
                ].map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-3 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 overflow-hidden shrink-0">
                        <img
                          src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${row.avatar}`}
                          alt="Patient"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-extrabold text-slate-800">{row.name}</p>
                        <p className="text-[10px] font-mono text-[#1b7b68] font-bold">{row.mrn}</p>
                      </div>
                    </td>
                    <td className="p-3 text-slate-600 font-medium max-w-xs truncate">{row.complaint}</td>
                    <td className="p-3">
                      <span
                        className={`px-2.5 py-1 rounded-full font-extrabold text-[10px] ${
                          row.triage === 'CRITICAL'
                            ? 'bg-rose-100 text-rose-800 animate-pulse'
                            : row.triage === 'URGENT'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {row.triage}
                      </span>
                    </td>
                    <td className="p-3 text-slate-500 font-bold">{row.waitTime}</td>
                    <td className="p-3 text-right">
                      <Link
                        href="/hms/patients"
                        className="px-3 py-1.5 bg-[#1b7b68] text-white rounded-xl font-bold text-[11px] hover:bg-[#145e50] transition inline-block"
                      >
                        Attend
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Panel B: Inpatient Ward Bed Occupancy Matrix */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <Bed className="w-4 h-4 text-[#1b7b68]" /> Ward Bed Matrix
              </h2>
              <p className="text-xs text-slate-400 font-medium">Live occupancy map across wards.</p>
            </div>
            <Link href="/hms/bed-ward" className="text-[#1b7b68] font-bold text-xs hover:underline">
              Bed Board
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs font-sans">
            {[
              { ward: 'ICU Unit', occupied: 8, total: 10, status: 'HIGH' },
              { ward: 'Male Medical', occupied: 24, total: 30, status: 'NORMAL' },
              { ward: 'Female Surgical', occupied: 18, total: 25, status: 'NORMAL' },
              { ward: 'Maternity Ward', occupied: 28, total: 30, status: 'CRITICAL' },
              { ward: 'Pediatric Ward', occupied: 12, total: 20, status: 'NORMAL' },
              { ward: 'HDU Unit', occupied: 5, total: 6, status: 'HIGH' },
            ].map((w, i) => (
              <div key={i} className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-100 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-800 text-xs">{w.ward}</span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      w.status === 'CRITICAL' ? 'bg-rose-500 animate-ping' : 'bg-emerald-500'
                    }`}
                  />
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-[#1b7b68] h-full rounded-full transition-all duration-500"
                    style={{ width: `${(w.occupied / w.total) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 font-bold">
                  <span>{w.occupied} Occupied</span>
                  <span>{w.total - w.occupied} Available</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
