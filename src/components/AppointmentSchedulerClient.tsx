'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Calendar, Plus, ChevronLeft, ChevronRight, Clock, User, Stethoscope, FileText, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { createAppointment, updateAppointmentStatus, AppointmentInput } from '@/lib/actions';

interface Appointment {
  id: number;
  patient_id: number;
  patient_name: string;
  patient_document: string;
  doctor_id: number;
  doctor_name: string;
  doctor_specialty: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  reason: string;
  status: string; // pending, in_progress, completed, cancelled
}

interface Doctor {
  id: number;
  name: string;
  specialty: string;
}

interface Patient {
  id: number;
  name: string;
  document: string;
}

interface AppointmentSchedulerClientProps {
  appointments: Appointment[];
  doctors: Doctor[];
  patients: Patient[];
}

export default function AppointmentSchedulerClient({
  appointments,
  doctors,
  patients,
}: AppointmentSchedulerClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Selected doctor filter from URL
  const selectedDoctorId = searchParams.get('doctorId') || '';

  // Calendar month/year navigation state
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(5); // June is 5 (0-indexed)

  // Selected date highlights
  const [selectedDateStr, setSelectedDateStr] = useState('2026-06-05');

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [patientId, setPatientId] = useState(patients[0]?.id || 0);
  const [doctorId, setDoctorId] = useState(doctors[0]?.id || 0);
  const [apptDate, setApptDate] = useState('2026-06-05');
  const [apptTime, setApptTime] = useState('08:00');
  const [reason, setReason] = useState('');

  const monthsList = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  // Calculate calendar days
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay(); // 0 is Sunday, 1 is Monday...

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const handleDoctorFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    const params = new URLSearchParams(searchParams.toString());
    if (val) {
      params.set('doctorId', val);
    } else {
      params.delete('doctorId');
    }
    router.push(`/appointments?${params.toString()}`);
  };

  // Filter appointments in memory for the calendar display
  const getApptsForDate = (dateStr: string) => {
    return appointments.filter((app) => app.date === dateStr);
  };

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsSubmitting(true);

    const inputData: AppointmentInput = {
      patient_id: Number(patientId),
      doctor_id: Number(doctorId),
      date: apptDate,
      time: apptTime,
      reason,
    };

    try {
      const res = await createAppointment(inputData);
      if (res.success) {
        setIsModalOpen(false);
        setReason('');
        router.refresh();
      } else {
        setFormError(res.error || 'Error al programar la cita.');
      }
    } catch (err) {
      console.error(err);
      setFormError('Ocurrió un error inesperado.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChangeStatus = async (apptId: number, status: string) => {
    try {
      const res = await updateAppointmentStatus(apptId, status);
      if (res.success) {
        router.refresh();
      } else {
        alert(res.error || 'Error al actualizar el estado de la cita.');
      }
    } catch (err) {
      console.error(err);
      alert('Error al intentar cambiar el estado.');
    }
  };

  // Get status color coding
  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'cancelled':
        return 'text-rose-700 bg-rose-50 border-rose-200';
      case 'in_progress':
        return 'text-blue-700 bg-blue-50 border-blue-200';
      default:
        return 'text-amber-700 bg-amber-50 border-amber-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed': return 'Completada';
      case 'cancelled': return 'Cancelada';
      case 'in_progress': return 'En Curso';
      default: return 'Pendiente';
    }
  };

  // Calendar cells generation
  const calendarCells = [];
  
  // Fill preceding empty cells (previous month overlap)
  for (let i = 0; i < firstDayIndex; i++) {
    calendarCells.push({ key: `empty-${i}`, dayNum: null, dateStr: '' });
  }

  // Fill current month cells
  for (let day = 1; day <= daysInMonth; day++) {
    const formattedDay = day.toString().padStart(2, '0');
    const formattedMonth = (currentMonth + 1).toString().padStart(2, '0');
    const dateStr = `${currentYear}-${formattedMonth}-${formattedDay}`;
    calendarCells.push({ key: `day-${day}`, dayNum: day, dateStr });
  }

  // Selected date agenda list
  const selectedDayAppts = getApptsForDate(selectedDateStr);

  return (
    <div className="space-y-6">
      {/* Filters & Actions Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Doctor filter dropdown */}
        <div className="flex items-center gap-3 w-full md:max-w-xs">
          <label className="text-xs font-bold text-slate-500 uppercase shrink-0">Médico:</label>
          <select
            value={selectedDoctorId}
            onChange={handleDoctorFilterChange}
            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] text-slate-800"
          >
            <option value="">Todos los médicos</option>
            {doctors.map((doc) => (
              <option key={doc.id} value={doc.id}>
                {doc.name} ({doc.specialty})
              </option>
            ))}
          </select>
        </div>

        {/* Schedule Button */}
        <button
          onClick={() => {
            setApptDate(selectedDateStr);
            setFormError(null);
            setIsModalOpen(true);
          }}
          className="px-5 py-2.5 bg-[#10B981] hover:bg-[#0d9468] text-white text-sm font-semibold rounded-2xl shadow-md shadow-[#10B981]/25 flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer self-start md:self-auto"
        >
          <Plus size={18} />
          Agendar Nueva Cita
        </button>
      </div>

      {/* Main Grid: Calendar + Agenda */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Grid card */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col">
          {/* Calendar Header with navigation */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Calendar size={18} className="text-[#10B981]" />
              {monthsList[currentMonth]} {currentYear}
            </h3>
            <div className="flex items-center gap-1">
              <button
                onClick={handlePrevMonth}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={handleNextMonth}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          {/* Weekday labels */}
          <div className="grid grid-cols-7 text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            <div>Dom</div>
            <div>Lun</div>
            <div>Mar</div>
            <div>Mié</div>
            <div>Jue</div>
            <div>Vie</div>
            <div>Sáb</div>
          </div>

          {/* Monthly grid */}
          <div className="grid grid-cols-7 gap-1 border-t border-l border-slate-100 bg-slate-50 rounded-xl overflow-hidden shadow-inner">
            {calendarCells.map((cell) => {
              const isSelected = cell.dateStr === selectedDateStr;
              const hasAppts = cell.dateStr ? getApptsForDate(cell.dateStr) : [];
              
              // Status counts for dots
              const pendingCount = hasAppts.filter(a => a.status === 'pending').length;
              const progressCount = hasAppts.filter(a => a.status === 'in_progress').length;
              const completedCount = hasAppts.filter(a => a.status === 'completed').length;

              return (
                <div
                  key={cell.key}
                  onClick={() => cell.dayNum && setSelectedDateStr(cell.dateStr)}
                  className={`min-h-[80px] bg-white p-2 border-r border-b border-slate-100 flex flex-col justify-between transition-all select-none ${
                    cell.dayNum
                      ? 'cursor-pointer hover:bg-slate-50/70'
                      : 'bg-slate-50/40 cursor-default'
                  } ${isSelected ? 'bg-emerald-50/50 ring-2 ring-[#10B981] ring-inset z-10' : ''}`}
                >
                  <div className="flex justify-between items-start">
                    <span
                      className={`text-xs font-semibold ${
                        cell.dayNum
                          ? isSelected
                            ? 'text-[#10B981] font-extrabold'
                            : 'text-slate-700'
                          : 'text-slate-300'
                      }`}
                    >
                      {cell.dayNum}
                    </span>
                    {cell.dayNum && hasAppts.length > 0 && (
                      <span className="text-[9px] font-bold px-1 py-0.25 bg-[#10B981]/15 text-[#10B981] rounded-md">
                        {hasAppts.length}
                      </span>
                    )}
                  </div>

                  {/* Indicator dots for appointments status */}
                  {cell.dayNum && hasAppts.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {pendingCount > 0 && (
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" title={`${pendingCount} Pendiente(s)`} />
                      )}
                      {progressCount > 0 && (
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" title={`${progressCount} En Curso`} />
                      )}
                      {completedCount > 0 && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" title={`${completedCount} Completada(s)`} />
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Date Agenda Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col h-full">
          <div className="border-b border-slate-100 pb-3 mb-4 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Agenda del Día</h3>
              <p className="text-[11px] text-slate-400 font-semibold">{selectedDateStr}</p>
            </div>
            <span className="text-xs font-bold text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-full">
              {selectedDayAppts.length} cita(s)
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 max-h-[460px] pr-1">
            {selectedDayAppts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 py-16">
                <Clock size={36} className="text-slate-300 stroke-[1.5] mb-2" />
                <p className="text-xs font-medium">No hay citas agendadas</p>
                <p className="text-[10px] text-slate-400">Presione "Agendar Nueva Cita" para programar.</p>
              </div>
            ) : (
              selectedDayAppts.map((appt) => (
                <div
                  key={appt.id}
                  className="p-4 bg-slate-50 border border-slate-100 rounded-2xl hover:border-slate-200 hover:shadow-xs transition-all duration-200 space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1">
                      <Clock size={12} className="text-[#10B981]" />
                      {appt.time}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${getStatusBadgeClass(appt.status)}`}>
                      {getStatusLabel(appt.status)}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-700">
                    <p className="font-bold text-slate-800 flex items-center gap-1.5">
                      <User size={13} className="text-slate-400" />
                      {appt.patient_name}
                    </p>
                    <p className="text-[10px] text-slate-400 font-semibold pl-5">Doc: {appt.patient_document}</p>
                    <p className="font-semibold text-slate-600 flex items-center gap-1.5">
                      <Stethoscope size={13} className="text-slate-400" />
                      {appt.doctor_name} ({appt.doctor_specialty})
                    </p>
                    <div className="bg-white border border-slate-200/50 p-2 rounded-xl flex gap-1.5 items-start">
                      <FileText size={12} className="text-slate-400 shrink-0 mt-0.5" />
                      <p className="text-[10px] text-slate-500 leading-normal italic">"{appt.reason}"</p>
                    </div>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex items-center gap-1.5 pt-2 border-t border-slate-200/50">
                    {appt.status !== 'completed' && appt.status !== 'cancelled' && (
                      <>
                        <button
                          onClick={() => handleChangeStatus(appt.id, 'in_progress')}
                          className="flex-1 py-1 px-1 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-[10px] font-bold transition-colors cursor-pointer"
                        >
                          Atender
                        </button>
                        <button
                          onClick={() => handleChangeStatus(appt.id, 'completed')}
                          className="flex-1 py-1 px-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-[10px] font-bold transition-colors cursor-pointer"
                        >
                          Completar
                        </button>
                      </>
                    )}
                    {appt.status !== 'cancelled' && appt.status !== 'completed' && (
                      <button
                        onClick={() => handleChangeStatus(appt.id, 'cancelled')}
                        className="py-1 px-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-[10px] font-bold transition-colors cursor-pointer"
                      >
                        Cancelar
                      </button>
                    )}
                    {(appt.status === 'completed' || appt.status === 'cancelled') && (
                      <div className="text-[10px] text-slate-400 flex items-center gap-1">
                        <CheckCircle2 size={12} className="text-[#10B981]" />
                        <span>Cita concluida</span>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800">Programar Nueva Cita</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleScheduleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
              {formError && (
                <div className="p-3 bg-rose-50 text-rose-700 text-xs font-semibold rounded-xl border border-rose-100 flex items-start gap-2">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Patient Selection */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Paciente *</label>
                <select
                  value={patientId}
                  onChange={(e) => setPatientId(Number(e.target.value))}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] text-slate-800"
                >
                  {patients.map((pat) => (
                    <option key={pat.id} value={pat.id}>
                      {pat.name} (Doc: {pat.document})
                    </option>
                  ))}
                </select>
              </div>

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

              {/* Date & Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Fecha *</label>
                  <input
                    type="date"
                    required
                    value={apptDate}
                    onChange={(e) => setApptDate(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] text-slate-800"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Hora de la Cita *</label>
                  <input
                    type="time"
                    required
                    value={apptTime}
                    onChange={(e) => setApptTime(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] text-slate-800"
                  />
                </div>
              </div>

              {/* Reason */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Motivo de la Consulta *</label>
                <textarea
                  required
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Ej. Chequeo anual, revisión de dolor torácico, lectura de exámenes..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] text-slate-800 placeholder-slate-400 resize-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 bg-[#10B981] hover:bg-[#0d9468] disabled:opacity-50 text-white text-sm font-semibold rounded-xl shadow-md transition-colors cursor-pointer"
                >
                  {isSubmitting ? 'Agendando...' : 'Confirmar Cita'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
