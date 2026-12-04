'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Check, User, Phone, Tag } from 'lucide-react';

export interface PatientOption {
  _id?: string;
  id?: string;
  firstName: string;
  lastName: string;
  mrn?: string;
  phone?: string;
}

interface SearchablePatientSelectProps {
  patients: PatientOption[];
  selectedPatientId: string;
  onSelectPatient: (patientId: string) => void;
  placeholder?: string;
  required?: boolean;
}

export default function SearchablePatientSelect({
  patients,
  selectedPatientId,
  onSelectPatient,
  placeholder = 'Search by Name, MRN code, or Phone...',
  required = false,
}: SearchablePatientSelectProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedPatient = patients.find(
    (p) => (p._id || p.id) === selectedPatientId
  );

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const filteredPatients = patients.filter((p) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    const fullName = `${p.firstName} ${p.lastName}`.toLowerCase();
    const mrn = (p.mrn || '').toLowerCase();
    const phone = (p.phone || '').toLowerCase();
    return fullName.includes(q) || mrn.includes(q) || phone.includes(q);
  });

  return (
    <div ref={containerRef} className="relative w-full font-sans">
      {/* Hidden native select for HTML form validation */}
      {required && (
        <select
          tabIndex={-1}
          required={required}
          value={selectedPatientId}
          onChange={() => {}}
          className="sr-only"
        >
          <option value="">Select Patient</option>
          {patients.map((p) => (
            <option key={p._id || p.id} value={p._id || p.id}>
              {p.firstName} {p.lastName}
            </option>
          ))}
        </select>
      )}

      {selectedPatient ? (
        // Selected Patient Card Display
        <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#1b7b68] text-white flex items-center justify-center font-bold text-xs shrink-0 uppercase">
              {selectedPatient.firstName?.substring(0, 1)}
              {selectedPatient.lastName?.substring(0, 1)}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-slate-800 text-xs truncate">
                {selectedPatient.firstName} {selectedPatient.lastName}
              </p>
              <div className="flex items-center gap-2 text-[10px] text-slate-500 font-semibold">
                <span className="text-[#1b7b68] font-mono font-bold">
                  {selectedPatient.mrn || 'NO MRN'}
                </span>
                {selectedPatient.phone && <span>• {selectedPatient.phone}</span>}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onSelectPatient('');
              setQuery('');
              setIsOpen(true);
            }}
            className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-700 transition"
            title="Change Patient Selection"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        // Search Filter Input
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            placeholder={placeholder}
            className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#1b7b68] focus:ring-1 focus:ring-[#1b7b68]/20 transition"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Dropdown Options Popup List */}
      {isOpen && !selectedPatient && (
        <div className="absolute left-0 right-0 top-[calc(100%+4px)] bg-white border border-slate-200 rounded-xl shadow-xl z-50 max-h-56 overflow-y-auto divide-y divide-slate-100 font-sans">
          {filteredPatients.length === 0 ? (
            <div className="p-3 text-center text-xs text-slate-400 font-medium">
              No registered patients match &quot;{query}&quot;
            </div>
          ) : (
            filteredPatients.map((p) => {
              const pid = p._id || p.id || '';
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => {
                    onSelectPatient(pid);
                    setIsOpen(false);
                  }}
                  className="w-full text-left p-2.5 flex items-center justify-between hover:bg-[#1b7b68]/5 transition group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-md bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center text-[10px] font-bold uppercase shrink-0">
                      {p.firstName?.substring(0, 1)}
                      {p.lastName?.substring(0, 1)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-800 text-xs truncate group-hover:text-[#1b7b68]">
                        {p.firstName} {p.lastName}
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono">
                        {p.mrn ? <span className="font-bold text-[#1b7b68]">{p.mrn}</span> : 'No MRN'}
                        {p.phone ? ` • ${p.phone}` : ''}
                      </p>
                    </div>
                  </div>
                  <Check className="w-4 h-4 text-[#1b7b68] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
