'use client';

import React, { useEffect, useState } from 'react';
import { ShieldCheck, Flame, RefreshCw, Loader2, AlertCircle } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://medxverse-backend.onrender.com/api/v1';

export default function CssdPage() {
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBatches = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/cssd`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
      });
      const json = await res.json();
      if (json.success) {
        setBatches(json.data || []);
      } else {
        setError(json.message || 'Failed to fetch CSSD sterilization batches');
      }
    } catch (err: any) {
      setError('Unable to connect to CSSD sterile service.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  return (
    <div className="space-y-6 font-sans antialiased text-slate-800">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2.5">
            <Flame className="h-6 w-6 text-[#1b7b68]" /> CSSD Sterile Services
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Central Sterile Supply Department: Autoclave batch tracking, biological indicator verification, and release control.
          </p>
        </div>
        <button
          onClick={fetchBatches}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#1b7b68] text-white text-xs font-bold rounded-xl hover:bg-[#166657] transition shadow-sm"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Batches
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
      ) : batches.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-100 shadow-sm space-y-3">
          <ShieldCheck className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">No CSSD sterilization batches recorded.</p>
          <p className="text-xs text-slate-400">Queue autoclave and sterilizer cycles for surgical tray sets.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {batches.map((b) => (
            <div key={b._id} className="p-5 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#1b7b68] uppercase tracking-wider bg-[#e8f5f3] px-2.5 py-1 rounded-lg">
                  Batch #{b.batchNumber}
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase">{b.status}</span>
              </div>
              <div className="text-xs space-y-1 text-slate-600 border-t border-slate-50 pt-2">
                <p>Sterilizer: <span className="font-bold">{b.sterilizerId}</span></p>
                <p>Type: <span className="font-bold">{b.sterilizationType}</span></p>
                <p>Temp: <span className="font-bold">{b.temperatureC}°C</span> ({b.cycleDurationMin} mins)</p>
                <p>Biological Indicator: <span className="font-bold text-emerald-600">{b.biologicalIndicatorPassed ? 'PASSED' : 'FAILED'}</span></p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
