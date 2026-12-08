'use client';

import React, { useEffect, useState } from 'react';
import { Activity, Droplet, Plus, RefreshCw, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://medxverse-backend.onrender.com/api/v1';

export default function DialysisPage() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSessions = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/dialysis`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
      });
      const json = await res.json();
      if (json.success) {
        setSessions(json.data || []);
      } else {
        setError(json.message || 'Failed to fetch dialysis sessions');
      }
    } catch (err: any) {
      setError('Unable to connect to dialysis service.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  return (
    <div className="space-y-6 font-sans antialiased text-slate-800">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2.5">
            <Droplet className="h-6 w-6 text-[#1b7b68]" /> Dialysis & Renal Unit
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage hemodialysis, peritoneal dialysis, ultrafiltration, and renal station telemetry.
          </p>
        </div>
        <button
          onClick={fetchSessions}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#1b7b68] text-white text-xs font-bold rounded-xl hover:bg-[#166657] transition shadow-sm"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Telemetry
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-rose-50 text-rose-700 border border-rose-100 text-xs">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center p-12 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <Loader2 className="h-6 w-6 animate-spin text-[#1b7b68]" />
        </div>
      ) : sessions.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-100 shadow-sm space-y-3">
          <Activity className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">No active dialysis sessions found.</p>
          <p className="text-xs text-slate-400">Schedule new hemodialysis or peritoneal sessions to begin tracking.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sessions.map((s) => (
            <div key={s._id} className="p-5 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#1b7b68] uppercase tracking-wider bg-[#e8f5f3] px-2.5 py-1 rounded-lg">
                  Station {s.stationNumber}
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase">{s.status}</span>
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {s.patientId?.firstName} {s.patientId?.lastName}
                </p>
                <p className="text-xs text-slate-400">MRN: {s.patientId?.mrn || 'N/A'}</p>
              </div>
              <div className="text-xs space-y-1 text-slate-600 border-t border-slate-50 pt-2">
                <p>Access Type: <span className="font-bold">{s.accessType}</span></p>
                <p>UF Goal: <span className="font-bold">{s.targetUltrafiltrationMl} mL</span></p>
                <p>Blood Flow: <span className="font-bold">{s.bloodFlowRateMlMin} mL/min</span></p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
