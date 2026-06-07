import React from 'react';
import db from '@/lib/db';
import AddHistoryForm from '@/components/AddHistoryForm';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ChevronLeft, User, Phone, Mail, Calendar,
  FileText, Stethoscope, Pill, FlaskConical, NotebookPen,
  ClipboardList, AlertCircle
} from 'lucide-react';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function HistorialDetailPage({ params }: PageProps) {
  const { id } = await params;
  const patientId = parseInt(id, 10);

  if (isNaN(patientId)) return notFound();

  const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(patientId) as any;
  if (!patient) return notFound();

  // All clinical history entries for this patient, newest first
  const histories = db
    .prepare(
      `SELECT ch.*, d.name AS doctor_name, d.specialty AS doctor_specialty
       FROM clinical_histories ch
       JOIN doctors d ON ch.doctor_id = d.id
       WHERE ch.patient_id = ?
       ORDER BY ch.date DESC`
    )
    .all(patientId) as any[];

  // Doctors for the add-form dropdown
  const doctors = db.prepare('SELECT id, name, specialty FROM doctors ORDER BY name ASC').all() as any[];

  // Helper
  const age = (() => {
    try {
      const b = new Date(patient.birth_date);
      const today = new Date();
      let a = today.getFullYear() - b.getFullYear();
      if (today.getMonth() < b.getMonth() || (today.getMonth() === b.getMonth() && today.getDate() < b.getDate())) a--;
      return a;
    } catch { return '—'; }
  })();

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/historial" className="flex items-center gap-1 hover:text-[#10B981] transition-colors font-semibold">
          <ChevronLeft size={14} />
          Historial Clínico
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700 font-semibold">{patient.name}</span>
      </div>

      {/* Patient summary card + actions */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center gap-5">
        {/* Avatar */}
        <div className="w-16 h-16 rounded-full bg-[#10B981]/10 border border-[#10B981]/20 flex items-center justify-center text-[#10B981] font-extrabold text-xl shrink-0">
          {patient.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
        </div>

        {/* Info */}
        <div className="flex-1 space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-lg font-extrabold text-slate-800">{patient.name}</h2>
            {patient.active === 1 ? (
              <span className="px-2 py-0.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full">Activo</span>
            ) : (
              <span className="px-2 py-0.5 text-[10px] font-bold text-slate-500 bg-slate-100 border border-slate-200 rounded-full">Inactivo</span>
            )}
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <User size={12} /> {patient.gender} · {age} años
            </span>
            <span className="flex items-center gap-1">
              <Calendar size={12} /> {patient.birth_date}
            </span>
            <span className="flex items-center gap-1">
              <Phone size={12} /> {patient.phone}
            </span>
            <span className="flex items-center gap-1">
              <Mail size={12} /> {patient.email}
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium">Documento: {patient.document}</p>
        </div>

        {/* Add-entry button */}
        <div className="shrink-0">
          <AddHistoryForm patientId={patient.id} doctors={doctors} />
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 text-center">
          <p className="text-2xl font-extrabold text-slate-800">{histories.length}</p>
          <p className="text-xs text-slate-400 font-semibold mt-0.5">Consultas registradas</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 text-center">
          <p className="text-2xl font-extrabold text-slate-800">
            {new Set(histories.map((h: any) => h.doctor_id)).size}
          </p>
          <p className="text-xs text-slate-400 font-semibold mt-0.5">Médicos distintos</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 text-center">
          <p className="text-2xl font-extrabold text-slate-800">
            {histories.filter((h: any) => h.prescription).length}
          </p>
          <p className="text-xs text-slate-400 font-semibold mt-0.5">Recetas emitidas</p>
        </div>
      </div>

      {/* Timeline header */}
      <div className="flex items-center gap-2">
        <ClipboardList size={18} className="text-[#10B981]" />
        <h3 className="font-bold text-slate-800 text-base">
          Historial Cronológico
        </h3>
        <span className="text-xs font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full ml-1">
          {histories.length} {histories.length === 1 ? 'entrada' : 'entradas'}
        </span>
      </div>

      {/* Timeline */}
      {histories.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 shadow-sm py-20 text-center text-slate-400 flex flex-col items-center gap-2">
          <AlertCircle size={40} className="text-slate-300 stroke-[1.5]" />
          <p className="font-semibold text-slate-500">No hay entradas en el historial clínico</p>
          <p className="text-xs">Haz clic en "Nueva Entrada al Historial" para registrar la primera consulta.</p>
        </div>
      ) : (
        <div className="relative space-y-6 pl-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100">
          {histories.map((record: any) => (
            <div key={record.id} className="relative group">
              {/* Timeline dot */}
              <div className="absolute -left-8 top-5 w-3.5 h-3.5 bg-white border-[3px] border-[#10B981] rounded-full group-hover:bg-[#10B981] transition-colors z-10" />

              {/* Card */}
              <div className="bg-white border border-slate-100 hover:border-slate-200 hover:shadow-sm rounded-2xl p-5 transition-all duration-200 space-y-4">
                {/* Card header: date + doctor */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-[#10B981]/10 rounded-lg text-[#10B981]">
                      <Stethoscope size={16} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 text-sm">{record.doctor_name}</p>
                      <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide">{record.doctor_specialty}</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-slate-500 bg-slate-50 border border-slate-200 px-3 py-1 rounded-full self-start sm:self-auto">
                    {record.date}
                  </span>
                </div>

                {/* Diagnosis */}
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    <FileText size={11} />
                    Diagnóstico
                  </div>
                  <p className="text-sm font-semibold text-slate-800 leading-relaxed">{record.diagnosis}</p>
                </div>

                {/* Grid of optional fields */}
                {(record.prescription || record.exams || record.notes) && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                    {record.prescription && (
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 space-y-1">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          <Pill size={11} className="text-indigo-400" />
                          Receta
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">{record.prescription}</p>
                      </div>
                    )}
                    {record.exams && (
                      <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-3 space-y-1">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-blue-400 uppercase tracking-wider">
                          <FlaskConical size={11} />
                          Exámenes
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">{record.exams}</p>
                      </div>
                    )}
                    {record.notes && (
                      <div className="bg-amber-50/40 border border-amber-100 rounded-xl p-3 space-y-1">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                          <NotebookPen size={11} />
                          Notas
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed italic">{record.notes}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
