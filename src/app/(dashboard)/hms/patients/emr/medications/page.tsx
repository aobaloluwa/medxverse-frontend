'use client';

export default function EMRMedicationsPage() {
  return (
    <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white">
      <div className="text-center">
        <h3 className="text-sm font-semibold text-slate-900">Medications</h3>
        <p className="mt-1 text-sm text-slate-500">Current and historical prescriptions, eMAR, and reconciliation.</p>
      </div>
    </div>
  );
}