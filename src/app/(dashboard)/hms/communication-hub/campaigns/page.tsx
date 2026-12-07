'use client';

import { useState } from 'react';
import { Download, Search, Plus } from 'lucide-react';

const MOCK_CAMPAIGNS = [
  { id: 1, name: 'Flu Shot Reminder', channel: 'SMS', target: 'All Patients', status: 'Running', sent: '1,200', date: 'Today' },
  { id: 2, name: 'System Maintenance', channel: 'Email', target: 'Staff', status: 'Scheduled', sent: '0', date: 'Tomorrow' },
];

export default function CommunicationCampaignsPage() {
  const [search, setSearch] = useState('');

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-4">
          <div className="relative max-w-md flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search campaigns..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#1b7b68] focus:ring-1 focus:ring-[#1b7b68]"
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="inline-flex items-center gap-2 rounded-xl bg-[#1b7b68] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#166657]">
            <Plus className="h-4 w-4" />
            New Campaign
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Campaign</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Channel</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Target Audience</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Sent</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {MOCK_CAMPAIGNS.map((camp) => (
                <tr key={camp.id} className="hover:bg-slate-50 cursor-pointer">
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-900">{camp.name}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">{camp.channel}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">{camp.target}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-slate-700">{camp.sent}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                    <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                      camp.status === 'Running' ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' :
                      'bg-blue-50 text-blue-700 ring-blue-600/20'
                    }`}>
                      {camp.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}