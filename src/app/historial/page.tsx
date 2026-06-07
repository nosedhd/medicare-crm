import React from 'react';
import db from '@/lib/db';
import Link from 'next/link';
import { ClipboardList, User, ChevronRight, Search } from 'lucide-react';

interface PageProps {
  searchParams: Promise<{ search?: string }>;
}

export default async function HistorialPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const search = params.search || '';

  let patients;
  if (search.trim()) {
    const pattern = `%${search}%`;
    patients = db
      .prepare('SELECT * FROM patients WHERE name LIKE ? OR document LIKE ? ORDER BY name ASC')
      .all(pattern, pattern) as any[];
  } else {
    patients = db.prepare('SELECT * FROM patients ORDER BY name ASC').all() as any[];
  }

  // Count history entries per patient
  const historyCounts = db
    .prepare('SELECT patient_id, COUNT(*) as count FROM clinical_histories GROUP BY patient_id')
    .all() as { patient_id: number; count: number }[];
  const historyCountMap = new Map(historyCounts.map((h) => [h.patient_id, h.count]));

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Historial Clínico</h2>
        <p className="text-slate-500 text-sm">
          Selecciona un paciente para visualizar y gestionar su historial clínico completo.
        </p>
      </div>

      {/* Search */}
      <form method="GET" action="/historial" className="flex items-center bg-white border border-slate-200 px-4 py-2.5 rounded-2xl shadow-sm max-w-md">
        <input
          name="search"
          type="text"
          defaultValue={search}
          placeholder="Buscar paciente por nombre o documento..."
          className="flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder-slate-400"
        />
        <button type="submit" className="text-slate-400 hover:text-[#10B981] transition-colors cursor-pointer">
          <Search size={18} />
        </button>
      </form>

      {/* Patient cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {patients.length === 0 ? (
          <div className="col-span-3 bg-white rounded-2xl border border-slate-100 shadow-sm py-16 text-center text-slate-400">
            <User size={40} className="mx-auto text-slate-300 stroke-[1.5] mb-2" />
            <p className="font-medium">No se encontraron pacientes</p>
          </div>
        ) : (
          patients.map((pat: any) => {
            const entryCount = historyCountMap.get(pat.id) || 0;
            return (
              <Link
                key={pat.id}
                href={`/historial/${pat.id}`}
                className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5 flex items-center gap-4 hover:border-[#10B981]/40 hover:shadow-md transition-all duration-200 group"
              >
                {/* Avatar */}
                <div className="w-12 h-12 rounded-full bg-[#10B981]/10 border border-[#10B981]/20 flex items-center justify-center text-[#10B981] font-bold text-sm shrink-0">
                  {pat.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-800 text-sm truncate">{pat.name}</p>
                  <p className="text-xs text-slate-400 font-medium">Doc: {pat.document}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="flex items-center gap-1 text-[10px] font-semibold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full">
                      <ClipboardList size={10} />
                      {entryCount} {entryCount === 1 ? 'entrada' : 'entradas'}
                    </span>
                    {pat.active === 1 ? (
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                        Activo
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-full">
                        Inactivo
                      </span>
                    )}
                  </div>
                </div>

                {/* Arrow */}
                <ChevronRight size={18} className="text-slate-300 group-hover:text-[#10B981] transition-colors shrink-0" />
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
