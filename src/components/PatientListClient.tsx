'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, Plus, Edit2, UserMinus, UserCheck, Eye, X, User, ClipboardList } from 'lucide-react';
import { createPatient, updatePatient, togglePatientStatus, PatientInput } from '@/lib/actions';
import Link from 'next/link';

interface Patient {
  id: number;
  name: string;
  document: string;
  email: string;
  phone: string;
  birth_date: string;
  gender: string;
  active: number;
}

interface PatientListClientProps {
  patients: Patient[];
}

export default function PatientListClient({ patients }: PatientListClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchValue, setSearchValue] = useState(searchParams.get('search') || '');
  
  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [document, setDocument] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState('Masculino');

  // Trigger search on query string
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (searchValue.trim()) {
      params.set('search', searchValue.trim());
    } else {
      params.delete('search');
    }
    router.push(`/patients?${params.toString()}`);
  };

  const openCreateModal = () => {
    setEditingPatient(null);
    setName('');
    setDocument('');
    setEmail('');
    setPhone('');
    setBirthDate('');
    setGender('Masculino');
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (patient: Patient) => {
    setEditingPatient(patient);
    setName(patient.name);
    setDocument(patient.document);
    setEmail(patient.email);
    setPhone(patient.phone);
    setBirthDate(patient.birth_date);
    setGender(patient.gender);
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsSubmitting(true);

    const inputData: PatientInput = {
      name,
      document,
      email,
      phone,
      birth_date: birthDate,
      gender,
    };

    try {
      let res;
      if (editingPatient) {
        res = await updatePatient(editingPatient.id, inputData);
      } else {
        res = await createPatient(inputData);
      }

      if (res.success) {
        setIsModalOpen(false);
        // Refresh list
        router.refresh();
      } else {
        setFormError(res.error || 'Error al procesar la solicitud.');
      }
    } catch (err) {
      console.error(err);
      setFormError('Ocurrió un error inesperado.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (patient: Patient) => {
    if (confirm(`¿Está seguro que desea ${patient.active === 1 ? 'desactivar' : 'activar'} al paciente ${patient.name}?`)) {
      try {
        const res = await togglePatientStatus(patient.id, patient.active);
        if (res.success) {
          router.refresh();
        } else {
          alert(res.error || 'Error al cambiar el estado del paciente.');
        }
      } catch (err) {
        console.error(err);
        alert('Error al intentar cambiar el estado.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex items-center bg-white border border-slate-200 px-4 py-2 rounded-2xl shadow-sm max-w-md w-full">
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Buscar por nombre o documento..."
            className="flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder-slate-400"
          />
          <button type="submit" className="text-slate-400 hover:text-[#10B981] transition-colors cursor-pointer">
            <Search size={18} />
          </button>
        </form>

        <button
          onClick={openCreateModal}
          className="px-5 py-2.5 bg-[#10B981] hover:bg-[#0d9468] text-white text-sm font-semibold rounded-2xl shadow-md shadow-[#10B981]/25 flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer self-start md:self-auto"
        >
          <Plus size={18} />
          Nuevo Paciente
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold text-xs uppercase tracking-wider">
                <th className="px-6 py-4">Paciente</th>
                <th className="px-6 py-4">Documento</th>
                <th className="px-6 py-4">Contacto</th>
                <th className="px-6 py-4">F. Nacimiento</th>
                <th className="px-6 py-4">Estado</th>
                <th className="px-6 py-4 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {patients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    <User size={36} className="mx-auto text-slate-300 stroke-[1.5] mb-2" />
                    No se encontraron pacientes registrados
                  </td>
                </tr>
              ) : (
                patients.map((pat) => (
                  <tr key={pat.id} className="hover:bg-slate-50/50 transition-colors">
                    {/* Name & Gender */}
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-800">{pat.name}</div>
                      <div className="text-xs text-slate-400 font-medium">{pat.gender}</div>
                    </td>
                    {/* Document */}
                    <td className="px-6 py-4 text-slate-700 font-medium">{pat.document}</td>
                    {/* Contact details */}
                    <td className="px-6 py-4">
                      <div className="text-slate-700 font-medium">{pat.email}</div>
                      <div className="text-xs text-slate-400 font-medium">{pat.phone}</div>
                    </td>
                    {/* Birth Date */}
                    <td className="px-6 py-4 text-slate-600">{pat.birth_date}</td>
                    {/* Active Status */}
                    <td className="px-6 py-4">
                      {pat.active === 1 ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200">
                          Activo
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold text-slate-500 bg-slate-50 border border-slate-200">
                          Inactivo
                        </span>
                      )}
                    </td>
                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <Link
                          href={`/patients/${pat.id}`}
                          className="p-1.5 hover:bg-emerald-50 hover:text-[#10B981] text-slate-400 rounded-lg transition-all"
                          title="Ver Perfil"
                        >
                          <Eye size={16} />
                        </Link>
                        <Link
                          href={`/historial/${pat.id}`}
                          className="p-1.5 hover:bg-indigo-50 hover:text-indigo-600 text-slate-400 rounded-lg transition-all"
                          title="Ver Historial Clínico"
                        >
                          <ClipboardList size={16} />
                        </Link>
                        <button
                          onClick={() => openEditModal(pat)}
                          className="p-1.5 hover:bg-blue-50 hover:text-blue-600 text-slate-400 rounded-lg transition-all cursor-pointer"
                          title="Editar"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleToggleStatus(pat)}
                          className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                            pat.active === 1
                              ? 'hover:bg-rose-50 hover:text-rose-600 text-slate-400'
                              : 'hover:bg-slate-100 hover:text-slate-700 text-slate-400'
                          }`}
                          title={pat.active === 1 ? 'Desactivar Paciente' : 'Activar Paciente'}
                        >
                          {pat.active === 1 ? <UserMinus size={16} /> : <UserCheck size={16} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800">
                {editingPatient ? 'Editar Paciente' : 'Nuevo Paciente'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
              {formError && (
                <div className="p-3 bg-rose-50 text-rose-700 text-xs font-semibold rounded-xl border border-rose-100">
                  {formError}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Nombre Completo *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Juan Pérez"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] text-slate-800"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Documento de Identidad *</label>
                  <input
                    type="text"
                    required
                    value={document}
                    onChange={(e) => setDocument(e.target.value)}
                    placeholder="Ej. 10101010"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] text-slate-800"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Género *</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] text-slate-800"
                  >
                    <option value="Masculino">Masculino</option>
                    <option value="Femenino">Femenino</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Teléfono *</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Ej. 3001234567"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] text-slate-800"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">F. Nacimiento *</label>
                  <input
                    type="date"
                    required
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] text-slate-800"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Correo Electrónico *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="juan.perez@email.com"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] text-slate-800"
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
                  {isSubmitting ? 'Guardando...' : 'Guardar Paciente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
