'use client';

import { useState } from 'react';
import { Download, Search, SlidersHorizontal } from 'lucide-react';

const MOCK_CHANGELOG = [
  { id: 1, setting: 'Session timeout', area: 'Security', value: '15 min', by: 'Admin', when: '2 Dec' },
  { id: 2, setting: 'MRN format', area: 'Numbering', value: 'CMC-######', by: 'Admin', when: '1 Dec' },
  { id: 3, setting: 'AI scribe', area: 'Feature flags', value: 'On (OPD, O&G)', by: 'Med. Director', when: '28 Nov' },
  { id: 4, setting: 'Default language', area: 'Localisation', value: 'English', by: 'Admin', when: '20 Nov' },
];

export default function SettingsOverviewPage() {
  const [search, setSearch] = useState('');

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
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Setting</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Area</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Value</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Changed By</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">When</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {MOCK_CHANGELOG.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 cursor-pointer">
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-900">{log.setting}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">{log.area}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-slate-700">{log.value}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">{log.by}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">{log.when}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-200 px-6 py-4">
          <p className="text-sm text-slate-500">Showing {MOCK_CHANGELOG.length} of {MOCK_CHANGELOG.length} &middot; sample data</p>
        </div>
      </div>
    </div>
  );
}