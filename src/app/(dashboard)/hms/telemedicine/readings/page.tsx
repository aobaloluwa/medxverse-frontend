'use client';

export default function RemoteReadingsPage() {
  return (
    <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white">
      <div className="text-center">
        <h3 className="text-sm font-semibold text-slate-900">Remote Readings</h3>
        <p className="mt-1 text-sm text-slate-500">Live data from BP cuffs, glucometers, and oximeters with alerts.</p>
      </div>
    </div>
  );
}