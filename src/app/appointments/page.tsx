import React from 'react';
import db from '@/lib/db';
import AppointmentSchedulerClient from '@/components/AppointmentSchedulerClient';

interface PageProps {
  searchParams: Promise<{
    doctorId?: string;
  }>;
}

export default async function AppointmentsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const doctorId = params.doctorId ? parseInt(params.doctorId, 10) : null;

  // 1. Fetch filtered appointments
  let appointmentsQuery = `
    SELECT a.*, 
           p.name as patient_name, 
           p.document as patient_document, 
           d.name as doctor_name, 
           d.specialty as doctor_specialty 
    FROM appointments a
    JOIN patients p ON a.patient_id = p.id
    JOIN doctors d ON a.doctor_id = d.id
  `;

  let appointments;
  if (doctorId && !isNaN(doctorId)) {
    appointmentsQuery += ` WHERE a.doctor_id = ? ORDER BY a.date ASC, a.time ASC`;
    appointments = db.prepare(appointmentsQuery).all(doctorId) as any[];
  } else {
    appointmentsQuery += ` ORDER BY a.date ASC, a.time ASC`;
    appointments = db.prepare(appointmentsQuery).all() as any[];
  }

  // 2. Fetch doctors
  const doctors = db.prepare('SELECT id, name, specialty FROM doctors ORDER BY name ASC').all() as any[];

  // 3. Fetch active patients
  const patients = db.prepare('SELECT id, name, document FROM patients WHERE active = 1 ORDER BY name ASC').all() as any[];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Agenda de Citas Médicas</h2>
        <p className="text-slate-500 text-sm">
          Visualiza las citas en el calendario, gestiona su estado y programa consultas sin solapamientos.
        </p>
      </div>
      <AppointmentSchedulerClient
        appointments={appointments}
        doctors={doctors}
        patients={patients}
      />
    </div>
  );
}
