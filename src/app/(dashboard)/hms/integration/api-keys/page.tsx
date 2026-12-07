'use client';

export default function ApiKeysPage() {
  return (
    <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white">
      <div className="text-center">
        <h3 className="text-sm font-semibold text-slate-900">API Keys</h3>
        <p className="mt-1 text-sm text-slate-500">Manage OAuth clients, API keys, and rate limits.</p>
      </div>
    </div>
  );
}