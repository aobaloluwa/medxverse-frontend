'use client';

import { useState } from 'react';
import { useState, useEffect } from 'react';
import { Download, Search, Plus, Loader2 } from 'lucide-react';
import { apiClient } from '@/lib/api-client';

export default function IntegrationConnectionsPage() {
  const [search, setSearch] = useState('');
  const [connections, setConnections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    const fetchConnections = async () => {
      try {
        const response = await apiClient.get<any, any>('/integration/connections');
        if (mounted) setConnections(response.data || []);
      } catch (err: any) {
        if (mounted) setError(err.message || 'Failed to load connections.');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchConnections();
    return () => { mounted = false; };
  }, []);

  const filteredConnections = connections.filter(conn =>
    conn.name?.toLowerCase().includes(search.toLowerCase()) ||
    conn.type?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-4">
          <div className="relative max-w-md flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search connections..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#1b7b68] focus:ring-1 focus:ring-[#1b7b68]"
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <Download className="h-4 w-4" />
            Export
          </button>
          <button className="inline-flex items-center gap-2 rounded-xl bg-[#1b7b68] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#166657]">
            <Plus className="h-4 w-4" />
            Add Connection
          </button>
        </div>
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
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Connection</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Type</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Messages</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Errors</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {filteredConnections.map((conn) => (
                <tr key={conn._id} className="hover:bg-slate-50 cursor-pointer">
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-900">{conn.name}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">{conn.type}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">{conn.messages || 0}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-rose-600 font-medium">{conn.errors || 0}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                    <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                      conn.status === 'UP' ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' :
                      conn.status === 'DOWN' ? 'bg-rose-50 text-rose-700 ring-rose-600/20' :
                      'bg-blue-50 text-blue-700 ring-blue-600/20'
                    }`}>
                      {conn.status}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredConnections.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-500">No connections found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-200 px-6 py-4">
          <p className="text-sm text-slate-500">Showing {filteredConnections.length} connections</p>
        </div>
        </>
        )}
      </div>
    </div>
  );
}