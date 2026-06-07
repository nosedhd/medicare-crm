import React from 'react';
import db from '@/lib/db';
import PatientListClient from '@/components/PatientListClient';

interface PageProps {
  searchParams: Promise<{
    search?: string;
  }>;
}

export default async function PatientsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const search = params.search || '';

  let patients;
  if (search.trim()) {
    const searchPattern = `%${search}%`;
    patients = db
      .prepare('SELECT * FROM patients WHERE name LIKE ? OR document LIKE ? ORDER BY name ASC')
      .all(searchPattern, searchPattern) as any[];
  } else {
    patients = db.prepare('SELECT * FROM patients ORDER BY name ASC').all() as any[];
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Gestión de Pacientes</h2>
        <p className="text-slate-500 text-sm">
          Registra, edita, busca y administra el estado de los pacientes de la clínica.
        </p>
      </div>
      <PatientListClient patients={patients} />
    </div>
  );
}
