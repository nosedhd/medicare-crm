'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, X, FileText } from 'lucide-react';
import { createClinicalHistory, ClinicalHistoryInput } from '@/lib/actions';

interface Doctor {
  id: number;
  name: string;
  specialty: string;
}

interface AddClinicalHistoryModalProps {
  patientId: number;
  doctors: Doctor[];
}

export default function AddClinicalHistoryModal({ patientId, doctors }: AddClinicalHistoryModalProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [doctorId, setDoctorId] = useState(doctors[0]?.id || 0);
  const [diagnosis, setDiagnosis] = useState('');
  const [prescription, setPrescription] = useState('');
  const [notes, setNotes] = useState('');
  const [exams, setExams] = useState('');

  const openModal = () => {
    setDiagnosis('');
    setPrescription('');
    setNotes('');
    setExams('');
    setFormError(null);
    if (doctors.length > 0) setDoctorId(doctors[0].id);
    setIsOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsSubmitting(true);

    if (!doctorId) {
      setFormError('Debe seleccionar un médico.');
      setIsSubmitting(false);
      return;
    }

    const inputData: ClinicalHistoryInput = {
      patient_id: patientId,
      doctor_id: doctorId,
      diagnosis,
      prescription,
      notes,
      exams,
    };

    try {
      const res = await createClinicalHistory(inputData);
      if (res.success) {
        setIsOpen(false);
        router.refresh();
      } else {
        setFormError(res.error || 'Error al guardar el historial clínico.');
      }
    } catch (err) {
      console.error(err);
      setFormError('Ocurrió un error inesperado.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button
        onClick={openModal}
        className="px-4 py-2 bg-[#10B981] hover:bg-[#0d9468] text-white text-xs font-semibold rounded-xl shadow-md shadow-[#10B981]/10 flex items-center gap-1.5 transition-colors duration-200 cursor-pointer"
      >
        <Plus size={16} />
        Registrar Consulta
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-800">
                <FileText size={18} className="text-[#10B981]" />
                <h3 className="font-bold">Registrar Entrada Historial Clínico</h3>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
              {formError && (
                <div className="p-3 bg-rose-50 text-rose-700 text-xs font-semibold rounded-xl border border-rose-100">
                  {formError}
                </div>
              )}

              {/* Doctor Selection */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Médico Tratante *</label>
                <select
                  value={doctorId}
                  onChange={(e) => setDoctorId(Number(e.target.value))}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] text-slate-800"
                >
                  {doctors.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.name} ({doc.specialty})
                    </option>
                  ))}
                </select>
              </div>

              {/* Diagnosis */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Diagnóstico Principal *</label>
                <textarea
                  required
                  rows={2}
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="Ej. Otitis media aguda bilateral. Presenta congestión y dolor..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] text-slate-800 placeholder-slate-400 resize-none"
                />
              </div>

              {/* Prescription */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Tratamiento y Receta (Prescripción)</label>
                <textarea
                  rows={3}
                  value={prescription}
                  onChange={(e) => setPrescription(e.target.value)}
                  placeholder="Ej. Amoxicilina 500mg - 1 tableta cada 8 horas por 7 días. Paracetamol 500mg - 1 tableta cada 6 horas en caso de dolor o fiebre."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] text-slate-800 placeholder-slate-400 resize-none"
                />
              </div>

              {/* Exams */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Exámenes e Indicaciones Solicitadas</label>
                <textarea
                  rows={2}
                  value={exams}
                  onChange={(e) => setExams(e.target.value)}
                  placeholder="Ej. Audiometría tonal, cuadro hemático."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] text-slate-800 placeholder-slate-400 resize-none"
                />
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Notas Adicionales / Observaciones</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ej. Cita de control programada en 10 días. Reposo absoluto por 3 días."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] text-slate-800 placeholder-slate-400 resize-none"
                />
              </div>

              {/* Action Buttons */}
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
                  disabled={isSubmitting}
                  className="px-5 py-2.5 bg-[#10B981] hover:bg-[#0d9468] disabled:opacity-50 text-white text-sm font-semibold rounded-xl shadow-md transition-colors cursor-pointer"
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
