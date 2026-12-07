'use client';

export default function TemplatesPage() {
  return (
    <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white">
      <div className="text-center">
        <h3 className="text-sm font-semibold text-slate-900">Message Templates</h3>
        <p className="mt-1 text-sm text-slate-500">Manage SMS, Email, and Push notification templates.</p>
      </div>
    </div>
  );
}