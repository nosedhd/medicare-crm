'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClinicalHistory, ClinicalHistoryInput } from '@/lib/actions';
import {
  Plus, X, FileText, AlertCircle, CheckCircle, Stethoscope,
  FlaskConical, NotebookPen, Pill
} from 'lucide-react';

interface Doctor {
  id: number;
  name: string;
  specialty: string;
}

interface AddHistoryFormProps {
  patientId: number;
  doctors: Doctor[];
}

export default function AddHistoryForm({ patientId, doctors }: AddHistoryFormProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [doctorId, setDoctorId] = useState(doctors[0]?.id || 0);
  const [diagnosis, setDiagnosis] = useState('');
  const [prescription, setPrescription] = useState('');
  const [notes, setNotes] = useState('');
  const [exams, setExams] = useState('');

  const resetForm = () => {
    setDiagnosis('');
    setPrescription('');
    setNotes('');
    setExams('');
    setFormError(null);
    setSuccess(false);
    if (doctors.length > 0) setDoctorId(doctors[0].id);
  };

  const openModal = () => {
    resetForm();
    setIsOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!diagnosis.trim()) {
      setFormError('El diagnóstico es obligatorio.');
      return;
    }
    setFormError(null);
    setIsSubmitting(true);

    const data: ClinicalHistoryInput = {
      patient_id: patientId,
      doctor_id: doctorId,
      diagnosis,
      prescription,
      notes,
      exams,
    };

    try {
      const res = await createClinicalHistory(data);
      if (res.success) {
        setSuccess(true);
        setTimeout(() => {
          setIsOpen(false);
          resetForm();
          router.refresh();
        }, 1200);
      } else {
        setFormError(res.error || 'Error al guardar la entrada.');
      }
    } catch {
      setFormError('Error inesperado. Intente nuevamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={openModal}
        className="flex items-center gap-2 px-5 py-2.5 bg-[#10B981] hover:bg-[#0d9468] text-white text-sm font-semibold rounded-2xl shadow-md shadow-[#10B981]/20 transition-all duration-200 cursor-pointer"
      >
        <Plus size={18} />
        Nueva Entrada al Historial
      </button>

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-800">
                <FileText size={18} className="text-[#10B981]" />
                <h3 className="font-bold">Registrar Nueva Entrada Clínica</h3>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Success state */}
              {success && (
                <div className="flex items-center gap-2 p-3 bg-emerald-50 text-emerald-700 text-sm font-semibold rounded-xl border border-emerald-200">
                  <CheckCircle size={16} />
                  Entrada guardada exitosamente.
                </div>
              )}

              {/* Error state */}
              {formError && (
                <div className="flex items-start gap-2 p-3 bg-rose-50 text-rose-700 text-sm font-semibold rounded-xl border border-rose-100">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  {formError}
                </div>
              )}

              {/* Doctor */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wide">
                  <Stethoscope size={13} className="text-slate-400" />
                  Médico Tratante *
                </label>
                <select
                  value={doctorId}
                  onChange={(e) => setDoctorId(Number(e.target.value))}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981]"
                >
                  {doctors.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.name} — {doc.specialty}
                    </option>
                  ))}
                </select>
              </div>

              {/* Diagnosis — required */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wide">
                  <FileText size={13} className="text-slate-400" />
                  Diagnóstico *
                </label>
                <textarea
                  required
                  rows={3}
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="Ej. Hipertensión arterial estadio 1. Paciente refiere cefalea frecuente..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] placeholder-slate-400 resize-none"
                />
              </div>

              {/* Prescription */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wide">
                  <Pill size={13} className="text-slate-400" />
                  Receta / Tratamiento Prescrito
                </label>
                <textarea
                  rows={3}
                  value={prescription}
                  onChange={(e) => setPrescription(e.target.value)}
                  placeholder="Ej. Losartán 50mg — 1 tableta cada 24h. Hidroclorotiazida 25mg — 1 tableta en la mañana..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] placeholder-slate-400 resize-none"
                />
              </div>

              {/* Exams */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wide">
                  <FlaskConical size={13} className="text-slate-400" />
                  Exámenes Solicitados
                </label>
                <textarea
                  rows={2}
                  value={exams}
                  onChange={(e) => setExams(e.target.value)}
                  placeholder="Ej. Creatinina sérica, Potasio, Sodio, Hemograma completo..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] placeholder-slate-400 resize-none"
                />
              </div>

              {/* Notes */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wide">
                  <NotebookPen size={13} className="text-slate-400" />
                  Notas Adicionales / Observaciones
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ej. Paciente tolera bien el medicamento. Control en 30 días..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] placeholder-slate-400 resize-none"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || success}
                  className="px-6 py-2.5 bg-[#10B981] hover:bg-[#0d9468] disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-md transition-colors cursor-pointer"
                >
                  {isSubmitting ? 'Guardando...' : 'Guardar en Historial'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
