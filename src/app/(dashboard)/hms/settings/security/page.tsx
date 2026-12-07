'use client';

export default function SecurityPage() {
  return (
    <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white">
      <div className="text-center">
        <h3 className="text-sm font-semibold text-slate-900">Security</h3>
        <p className="mt-1 text-sm text-slate-500">Manage password policies, MFA, session timeout, and IP rules.</p>
      </div>
    </div>
  );
}