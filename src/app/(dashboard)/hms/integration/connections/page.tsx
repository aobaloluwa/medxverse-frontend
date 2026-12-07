'use client';

import { useState } from 'react';
import { Download, Search, Plus } from 'lucide-react';

const MOCK_CONNECTIONS = [
  { id: 1, connection: 'Sysmex analyser', type: 'ASTM', messages: '3,210', errors: '0', status: 'Up' },
  { id: 2, connection: 'NIN service', type: 'REST', messages: '412', errors: '2', status: 'Up' },
  { id: 3, connection: 'DHIS2', type: 'REST', messages: '1', errors: '0', status: 'Monthly' },
  { id: 4, connection: 'Paystack', type: 'Webhook', messages: '880', errors: '12', status: 'Retrying' },
];

export default function IntegrationConnectionsPage() {
  const [search, setSearch] = useState('');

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
              {MOCK_CONNECTIONS.map((conn) => (
                <tr key={conn.id} className="hover:bg-slate-50 cursor-pointer">
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-900">{conn.connection}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">{conn.type}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">{conn.messages}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-rose-600 font-medium">{conn.errors}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                    <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                      conn.status === 'Up' ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' :
                      conn.status === 'Retrying' ? 'bg-amber-50 text-amber-700 ring-amber-600/20' :
                      'bg-blue-50 text-blue-700 ring-blue-600/20'
                    }`}>
                      {conn.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-200 px-6 py-4">
          <p className="text-sm text-slate-500">Showing {MOCK_CONNECTIONS.length} of {MOCK_CONNECTIONS.length} &middot; sample data</p>
        </div>
      </div>
    </div>
  );
}