'use client';

export default function ArrivalsBoardPage() {
  return (
    <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white">
      <div className="text-center">
        <h3 className="text-sm font-semibold text-slate-900">Arrivals Board</h3>
        <p className="mt-1 text-sm text-slate-500">Live view of patients checking in and waiting.</p>
      </div>
    </div>
  );
}