'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Filter, RefreshCw } from 'lucide-react';

export default function DateFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [startDate, setStartDate] = useState(searchParams.get('startDate') || '2026-06-01');
  const [endDate, setEndDate] = useState(searchParams.get('endDate') || '2026-06-30');

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    params.set('startDate', startDate);
    params.set('endDate', endDate);
    router.push(`/?${params.toString()}`);
  };

  const handleClear = () => {
    setStartDate('2026-06-01');
    setEndDate('2026-06-30');
    router.push('/');
  };

  return (
    <form
      onSubmit={handleFilter}
      className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-wrap items-center justify-between gap-4"
    >
      <div className="flex items-center gap-2 text-slate-800">
        <Filter size={18} className="text-[#10B981]" />
        <span className="text-sm font-semibold">Filtrar por rango de fechas</span>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
          <label className="text-[10px] font-bold text-slate-500 uppercase">Desde</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="bg-transparent text-sm font-medium text-slate-700 outline-none cursor-pointer"
          />
        </div>
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
          <label className="text-[10px] font-bold text-slate-500 uppercase">Hasta</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="bg-transparent text-sm font-medium text-slate-700 outline-none cursor-pointer"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 bg-[#10B981] hover:bg-[#0d9468] text-white rounded-xl text-xs font-semibold shadow-sm transition-all duration-200 cursor-pointer flex items-center gap-1.5"
        >
          Aplicar
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-all duration-200 cursor-pointer flex items-center justify-center"
          title="Restablecer"
        >
          <RefreshCw size={14} />
        </button>
      </div>
    </form>
  );
}
