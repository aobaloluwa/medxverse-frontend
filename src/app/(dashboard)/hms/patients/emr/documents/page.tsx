'use client';

export default function EMRDocumentsPage() {
  return (
    <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white">
      <div className="text-center">
        <h3 className="text-sm font-semibold text-slate-900">Documents</h3>
        <p className="mt-1 text-sm text-slate-500">Uploaded files, consents, and scanned records with OCR.</p>
      </div>
    </div>
  );
}