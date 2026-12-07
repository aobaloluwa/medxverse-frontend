'use client';

import { useState } from 'react';
import { useState, useEffect } from 'react';
import { Download, Search, SlidersHorizontal, Loader2 } from 'lucide-react';
import { apiClient } from '@/lib/api-client';

export default function SettingsOverviewPage() {
  const [search, setSearch] = useState('');
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    const fetchLogs = async () => {
      try {
        const response = await apiClient.get<any, any>('/administration/audit-logs?limit=50');
        if (mounted) setLogs(response.data?.logs || []);
      } catch (err: any) {
        if (mounted) setError(err.message || 'Failed to load audit logs.');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchLogs();
    return () => { mounted = false; };
  }, []);

  const filteredLogs = logs.filter(log =>
    log.action?.toLowerCase().includes(search.toLowerCase()) ||
    log.resource?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-4">
          <div className="relative max-w-md flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search changelog..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#1b7b68] focus:ring-1 focus:ring-[#1b7b68]"
            />
          </div>
          <button className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>
        </div>
        <button className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
          <Download className="h-4 w-4" />
          Export
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-[#1b7b68]" />
          </div>
        ) : error ? (
          <div className="flex h-32 items-center justify-center text-sm text-rose-600">
            {error}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Action</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Resource</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Value (Payload)</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">User</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {filteredLogs.map((log) => (
                <tr key={log._id || Math.random()} className="hover:bg-slate-50 cursor-pointer">
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-900">{log.action}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">{log.resource}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-slate-700">
                    <span className="truncate max-w-[200px] inline-block">{JSON.stringify(log.payload || {})}</span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">{log.userId?.firstName || log.userId?.name || 'System'}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">{new Date(log.timestamp).toLocaleString()}</td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-500">No logs found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-200 px-6 py-4">
          <p className="text-sm text-slate-500">Showing {filteredLogs.length} entries</p>
        </div>
        </>
        )}
      </div>
    </div>
  );
}