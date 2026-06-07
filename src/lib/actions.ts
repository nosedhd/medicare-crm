'use server';

import { revalidatePath } from 'next/cache';
import db from './db';

// Helper to convert HH:MM to minutes from midnight
function timeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

// Check for valid email format
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Interface types
export interface PatientInput {
  name: string;
  document: string;
  email: string;
  phone: string;
  birth_date: string;
  gender: string;
  active?: number;
}

export interface AppointmentInput {
  patient_id: number;
  doctor_id: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  reason: string;
}

export interface ClinicalHistoryInput {
  patient_id: number;
  doctor_id: number;
  diagnosis: string;
  prescription: string;
  notes: string;
  exams: string;
}

/**
 * PATIENTS ACTIONS
 */

export async function createPatient(data: PatientInput) {
  // Validations
  if (!data.name.trim()) return { success: false, error: 'El nombre es requerido.' };
  if (!data.document.trim()) return { success: false, error: 'El documento es requerido.' };
  if (!data.email.trim() || !isValidEmail(data.email)) {
    return { success: false, error: 'Debe ingresar un correo electrónico válido.' };
  }
  if (!data.phone.trim()) return { success: false, error: 'El teléfono es requerido.' };
  if (!data.birth_date) return { success: false, error: 'La fecha de nacimiento es requerida.' };
  if (!data.gender) return { success: false, error: 'El género es requerido.' };

  try {
    // Check unique document
    const existing = db.prepare('SELECT id FROM patients WHERE document = ?').get(data.document);
    if (existing) {
      return { success: false, error: 'Ya existe un paciente registrado con este documento.' };
    }

    const insert = db.prepare(
      'INSERT INTO patients (name, document, email, phone, birth_date, gender, active) VALUES (?, ?, ?, ?, ?, ?, 1)'
    );
    insert.run(data.name, data.document, data.email, data.phone, data.birth_date, data.gender);

    revalidatePath('/patients');
    return { success: true };
  } catch (err: any) {
    console.error('Error creating patient:', err);
    return { success: false, error: 'Ocurrió un error al guardar el paciente.' };
  }
}

export async function updatePatient(id: number, data: PatientInput) {
  // Validations
  if (!data.name.trim()) return { success: false, error: 'El nombre es requerido.' };
  if (!data.document.trim()) return { success: false, error: 'El documento es requerido.' };
  if (!data.email.trim() || !isValidEmail(data.email)) {
    return { success: false, error: 'Debe ingresar un correo electrónico válido.' };
  }
  if (!data.phone.trim()) return { success: false, error: 'El teléfono es requerido.' };
  if (!data.birth_date) return { success: false, error: 'La fecha de nacimiento es requerida.' };
  if (!data.gender) return { success: false, error: 'El género es requerido.' };

  try {
    // Check unique document excluding current patient
    const existing = db.prepare('SELECT id FROM patients WHERE document = ? AND id != ?').get(data.document, id);
    if (existing) {
      return { success: false, error: 'Ya existe otro paciente registrado con este documento.' };
    }

    const update = db.prepare(
      'UPDATE patients SET name = ?, document = ?, email = ?, phone = ?, birth_date = ?, gender = ? WHERE id = ?'
    );
    update.run(data.name, data.document, data.email, data.phone, data.birth_date, data.gender, id);

    revalidatePath('/patients');
    revalidatePath(`/patients/${id}`);
    return { success: true };
  } catch (err: any) {
    console.error('Error updating patient:', err);
    return { success: false, error: 'Ocurrió un error al actualizar el paciente.' };
  }
}

export async function togglePatientStatus(id: number, currentActive: number) {
  try {
    const newStatus = currentActive === 1 ? 0 : 1;
    const update = db.prepare('UPDATE patients SET active = ? WHERE id = ?');
    update.run(newStatus, id);

    revalidatePath('/patients');
    revalidatePath(`/patients/${id}`);
    return { success: true };
  } catch (err: any) {
    console.error('Error toggling patient status:', err);
    return { success: false, error: 'Error al cambiar el estado del paciente.' };
  }
}

/**
 * APPOINTMENTS ACTIONS
 */

export async function createAppointment(data: AppointmentInput) {
  if (!data.patient_id) return { success: false, error: 'Debe seleccionar un paciente.' };
  if (!data.doctor_id) return { success: false, error: 'Debe seleccionar un médico.' };
  if (!data.date) return { success: false, error: 'Debe seleccionar la fecha.' };
  if (!data.time) return { success: false, error: 'Debe seleccionar la hora.' };
  if (!data.reason.trim()) return { success: false, error: 'El motivo de la consulta es requerido.' };

  try {
    // Overlapping validation
    // Check if the doctor has any non-cancelled appointment at the same date
    const existingAppts = db.prepare(
      "SELECT id, time FROM appointments WHERE doctor_id = ? AND date = ? AND status != 'cancelled'"
    ).all(data.doctor_id, data.date) as { id: number; time: string }[];

    const proposedMinutes = timeToMinutes(data.time);

    // Overlap if differences is less than 30 minutes
    for (const appt of existingAppts) {
      const existingMinutes = timeToMinutes(appt.time);
      if (Math.abs(proposedMinutes - existingMinutes) < 30) {
        return {
          success: false,
          error: `El médico ya tiene una cita programada a las ${appt.time}. Por favor, elija un horario con al menos 30 minutos de diferencia.`,
        };
      }
    }

    const insert = db.prepare(
      "INSERT INTO appointments (patient_id, doctor_id, date, time, reason, status) VALUES (?, ?, ?, ?, ?, 'pending')"
    );
    insert.run(data.patient_id, data.doctor_id, data.date, data.time, data.reason);

    revalidatePath('/appointments');
    revalidatePath('/');
    return { success: true };
  } catch (err: any) {
    console.error('Error creating appointment:', err);
    return { success: false, error: 'Ocurrió un error al programar la cita.' };
  }
}

export async function updateAppointmentStatus(id: number, status: string) {
  const allowedStatuses = ['pending', 'in_progress', 'completed', 'cancelled'];
  if (!allowedStatuses.includes(status)) {
    return { success: false, error: 'Estado no válido.' };
  }

  try {
    const update = db.prepare('UPDATE appointments SET status = ? WHERE id = ?');
    update.run(status, id);

    revalidatePath('/appointments');
    revalidatePath('/');
    return { success: true };
  } catch (err: any) {
    console.error('Error updating appointment status:', err);
    return { success: false, error: 'Error al actualizar el estado de la cita.' };
  }
}

/**
 * CLINICAL HISTORY ACTIONS
 */

export async function createClinicalHistory(data: ClinicalHistoryInput) {
  if (!data.patient_id) return { success: false, error: 'ID de paciente no válido.' };
  if (!data.doctor_id) return { success: false, error: 'Debe seleccionar un médico.' };
  if (!data.diagnosis.trim()) return { success: false, error: 'El diagnóstico es requerido.' };

  try {
    // Current date and time in YYYY-MM-DD HH:MM format (local)
    const now = new Date();
    // Offset correction to local time
    const offset = now.getTimezoneOffset();
    const localNow = new Date(now.getTime() - offset * 60000);
    const dateStr = localNow.toISOString().slice(0, 16).replace('T', ' ');

    const insert = db.prepare(
      'INSERT INTO clinical_histories (patient_id, doctor_id, date, diagnosis, prescription, notes, exams) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    insert.run(
      data.patient_id,
      data.doctor_id,
      dateStr,
      data.diagnosis,
      data.prescription || null,
      data.notes || null,
      data.exams || null
    );

    revalidatePath(`/patients/${data.patient_id}`);
    return { success: true };
  } catch (err: any) {
    console.error('Error creating clinical history entry:', err);
    return { success: false, error: 'Ocurrió un error al guardar la historia clínica.' };
  }
}
