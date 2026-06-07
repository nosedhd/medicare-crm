import React from 'react';
import db from '@/lib/db';
import AddClinicalHistoryModal from '@/components/AddClinicalHistoryModal';
import Link from 'next/link';
import { ChevronLeft, User, Phone, Mail, Calendar, FileText, Activity, ShieldAlert, Award } from 'lucide-react';
import { notFound } from 'next/navigation';

interface ProfilePageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function PatientDetailPage({ params }: ProfilePageProps) {
  const resolvedParams = await params;
  const patientId = parseInt(resolvedParams.id, 10);

  if (isNaN(patientId)) {
    return notFound();
  }

  // 1. Fetch Patient
  const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(patientId) as any;

  if (!patient) {
    return (
      <div className="max-w-3xl mx-auto text-center py-16 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <ShieldAlert size={48} className="mx-auto text-rose-500" />
        <h3 className="text-lg font-bold text-slate-800">Paciente no encontrado</h3>
        <p className="text-slate-500 text-sm">El paciente solicitado no existe en la base de datos.</p>
        <Link href="/patients" className="inline-block text-[#10B981] hover:underline font-medium text-sm">
          Volver a Pacientes
        </Link>
      </div>
    );
  }

  // Calculate age
  const calculateAge = (birthDateStr: string) => {
    try {
      const birthDate = new Date(birthDateStr);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      return age;
    } catch {
      return 'N/A';
    }
  };

  const patientAge = calculateAge(patient.birth_date);

  // 2. Fetch Clinical History Timeline
  const history = db
    .prepare(
      `SELECT ch.*, d.name as doctor_name, d.specialty as doctor_specialty 
       FROM clinical_histories ch 
       JOIN doctors d ON ch.doctor_id = d.id 
       WHERE ch.patient_id = ? 
       ORDER BY ch.date DESC`
    )
    .all(patientId) as any[];

  // 3. Fetch Doctors list for creation modal
  const doctors = db.prepare('SELECT id, name, specialty FROM doctors ORDER BY name ASC').all() as any[];

  // 4. Fetch Upcoming Appointments
  const todayDate = '2026-06-05';
  const appointments = db
    .prepare(
      `SELECT a.*, d.name as doctor_name, d.specialty as doctor_specialty 
       FROM appointments a 
       JOIN doctors d ON a.doctor_id = d.id 
       WHERE a.patient_id = ? AND a.date >= ? AND a.status != 'cancelled'
       ORDER BY a.date ASC, a.time ASC`
    )
    .all(patientId, todayDate) as any[];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Back navigation */}
      <div>
        <Link
          href="/patients"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#10B981] transition-colors"
        >
          <ChevronLeft size={16} />
          Volver al Listado de Pacientes
        </Link>
      </div>

      {/* Main Profile Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Patient Details Card */}
        <div className="space-y-6">
          {/* Main Info Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
            <div className="flex flex-col items-center text-center space-y-3 pb-6 border-b border-slate-100">
              <div className="w-20 h-20 rounded-full bg-[#10B981]/10 border border-[#10B981]/20 flex items-center justify-center text-[#10B981] font-bold text-2xl shadow-inner">
                {patient.name
                  .split(' ')
                  .map((n: string) => n[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div>
                <h3 className="font-extrabold text-slate-800 text-lg">{patient.name}</h3>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-0.5">
                  Doc: {patient.document}
                </p>
              </div>
              <div>
                {patient.active === 1 ? (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200">
                    Paciente Activo
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold text-slate-500 bg-slate-50 border border-slate-200">
                    Paciente Inactivo
                  </span>
                )}
              </div>
            </div>

            {/* Demographics details */}
            <div className="space-y-4 text-sm">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-50 text-slate-400 rounded-lg">
                  <User size={16} />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Género y Edad</p>
                  <p className="text-slate-700 font-medium">
                    {patient.gender} • {patientAge} años
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-50 text-slate-400 rounded-lg">
                  <Calendar size={16} />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">F. Nacimiento</p>
                  <p className="text-slate-700 font-medium">{patient.birth_date}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-50 text-slate-400 rounded-lg">
                  <Phone size={16} />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Teléfono</p>
                  <p className="text-slate-700 font-medium">{patient.phone}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-50 text-slate-400 rounded-lg">
                  <Mail size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Correo Electrónico</p>
                  <p className="text-slate-700 font-medium truncate" title={patient.email}>
                    {patient.email}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Upcoming appointments list */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Activity size={16} className="text-[#10B981]" />
              Próximas Citas
            </h4>
            <div className="space-y-3">
              {appointments.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No hay próximas citas programadas</p>
              ) : (
                appointments.map((appt) => (
                  <div key={appt.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-[#10B981]">{appt.date}</span>
                      <span className="text-[10px] text-slate-500 font-medium bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-md">
                        {appt.time}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-700">{appt.doctor_name}</p>
                      <p className="text-[10px] text-slate-400 font-semibold">{appt.doctor_specialty}</p>
                      <p className="text-[10px] text-slate-500 italic mt-1 truncate">"{appt.reason}"</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Clinical History Timeline */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col">
          {/* Header area */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
            <div>
              <h3 className="font-bold text-slate-800">Historial Clínico Cronológico</h3>
              <p className="text-xs text-slate-400">Consultas, diagnósticos y tratamientos registrados.</p>
            </div>
            {/* Modal button */}
            <AddClinicalHistoryModal patientId={patient.id} doctors={doctors} />
          </div>

          {/* Timeline */}
          <div className="flex-1 space-y-6 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100 pl-8">
            {history.length === 0 ? (
              <div className="py-16 text-center text-slate-400 pl-0 before:hidden">
                <FileText size={40} className="mx-auto text-slate-300 stroke-[1.5] mb-2" />
                <p className="font-medium">No hay registros clínicos en el historial</p>
                <p className="text-xs">Usa el botón "Registrar Consulta" para crear el primero.</p>
              </div>
            ) : (
              history.map((record) => (
                <div key={record.id} className="relative group">
                  {/* Timeline dot */}
                  <div className="absolute -left-8 top-1.5 w-3.5 h-3.5 bg-white border-[3px] border-[#10B981] rounded-full group-hover:bg-[#10B981] transition-colors z-10" />

                  {/* Record Details */}
                  <div className="bg-slate-50 border border-slate-100 hover:border-slate-200 p-5 rounded-2xl space-y-4 transition-all duration-200">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/50 pb-2">
                      <div className="flex items-center gap-2">
                        <Award size={16} className="text-[#10B981]" />
                        <div>
                          <p className="text-xs font-extrabold text-slate-800">{record.doctor_name}</p>
                          <p className="text-[10px] text-slate-400 font-semibold">{record.doctor_specialty}</p>
                        </div>
                      </div>
                      <div className="text-[10px] font-bold text-slate-400 bg-white border border-slate-200 px-2 py-0.5 rounded-full self-start sm:self-auto">
                        {record.date}
                      </div>
                    </div>

                    {/* Details content grid */}
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Diagnóstico
                        </h4>
                        <p className="text-sm font-semibold text-slate-800 leading-relaxed">
                          {record.diagnosis}
                        </p>
                      </div>

                      {record.prescription && (
                        <div>
                          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            Tratamiento / Receta
                          </h4>
                          <p className="text-xs text-slate-700 leading-relaxed bg-white border border-slate-100 p-2.5 rounded-xl whitespace-pre-line font-mono">
                            {record.prescription}
                          </p>
                        </div>
                      )}

                      {record.exams && (
                        <div>
                          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            Exámenes Solicitados
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed bg-blue-50/30 border border-blue-50 p-2.5 rounded-xl">
                            {record.exams}
                          </p>
                        </div>
                      )}

                      {record.notes && (
                        <div>
                          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            Notas Adicionales
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed italic">
                            "{record.notes}"
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
