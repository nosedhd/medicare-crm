import React from 'react';
import db from '@/lib/db';
import DateFilter from '@/components/DateFilter';
import DashboardCharts from '@/components/DashboardCharts';
import { Users, Calendar, CheckCircle, Award, Clock, Activity, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

interface PageProps {
  searchParams: Promise<{
    startDate?: string;
    endDate?: string;
  }>;
}

export default async function DashboardPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const startDate = params.startDate || '2026-06-01';
  const endDate = params.endDate || '2026-06-30';

  // 1. Total patients
  const totalPatientsRaw = db.prepare('SELECT COUNT(*) as count FROM patients').get() as { count: number };
  const activePatientsRaw = db.prepare('SELECT COUNT(*) as count FROM patients WHERE active = 1').get() as { count: number };

  // 2. Total appointments in range
  const totalApptsRaw = db.prepare(
    'SELECT COUNT(*) as count FROM appointments WHERE date >= ? AND date <= ?'
  ).get(startDate, endDate) as { count: number };

  // 3. Status rates
  const statuses = db.prepare(
    'SELECT status, COUNT(*) as count FROM appointments WHERE date >= ? AND date <= ? GROUP BY status'
  ).all(startDate, endDate) as { status: string; count: number }[];

  let completed = 0;
  let cancelled = 0;
  let pending = 0;
  let inProgress = 0;

  statuses.forEach((s) => {
    if (s.status === 'completed') completed = s.count;
    if (s.status === 'cancelled') cancelled = s.count;
    if (s.status === 'pending') pending = s.count;
    if (s.status === 'in_progress') inProgress = s.count;
  });

  const totalApptsWithStatus = completed + cancelled;
  const completionRate = totalApptsWithStatus > 0 ? Math.round((completed / totalApptsWithStatus) * 100) : 0;

  // 4. Doctor with most consultas
  const topDoctorRaw = db.prepare(`
    SELECT d.name, d.specialty, COUNT(a.id) as count 
    FROM appointments a 
    JOIN doctors d ON a.doctor_id = d.id 
    WHERE a.date >= ? AND a.date <= ? AND a.status = 'completed'
    GROUP BY d.id 
    ORDER BY count DESC 
    LIMIT 1
  `).get(startDate, endDate) as { name: string; specialty: string; count: number } | undefined;

  // Fallback if no completed appointments: get doctor with most appointments overall in range
  const topDoc =
    topDoctorRaw ||
    (db.prepare(`
      SELECT d.name, d.specialty, COUNT(a.id) as count 
      FROM appointments a 
      JOIN doctors d ON a.doctor_id = d.id 
      WHERE a.date >= ? AND a.date <= ?
      GROUP BY d.id 
      ORDER BY count DESC 
      LIMIT 1
    `).get(startDate, endDate) as { name: string; specialty: string; count: number } | undefined);

  // 5. Chart data
  const chartData = db.prepare(`
    SELECT date, 
           COUNT(*) as total,
           SUM(case when status='completed' then 1 else 0 end) as completed,
           SUM(case when status='cancelled' then 1 else 0 end) as cancelled
    FROM appointments 
    WHERE date >= ? AND date <= ?
    GROUP BY date 
    ORDER BY date ASC
  `).all(startDate, endDate) as { date: string; total: number; completed: number; cancelled: number }[];

  // 6. Today's appointments (June 5, 2026) to make the dashboard look alive
  const todayDate = '2026-06-05';
  const todayAppts = db.prepare(`
    SELECT a.id, a.time, a.status, a.reason, p.name as patient_name, d.name as doctor_name 
    FROM appointments a
    JOIN patients p ON a.patient_id = p.id
    JOIN doctors d ON a.doctor_id = d.id
    WHERE a.date = ?
    ORDER BY a.time ASC
  `).all(todayDate) as {
    id: number;
    time: string;
    status: string;
    reason: string;
    patient_name: string;
    doctor_name: string;
  }[];

  // Helper function to render status badges
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200">
            Completada
          </span>
        );
      case 'cancelled':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200">
            Cancelada
          </span>
        );
      case 'in_progress':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 animate-pulse">
            En Curso
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200">
            Pendiente
          </span>
        );
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Title section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Dashboard General</h2>
          <p className="text-slate-500 text-sm">Resumen de operaciones y métricas clave de la clínica.</p>
        </div>
        <div className="text-xs font-semibold text-slate-600 bg-white border border-slate-200 px-4 py-2 rounded-2xl shadow-sm flex items-center gap-2 self-start md:self-auto">
          <Calendar size={14} className="text-[#10B981]" />
          <span>Hoy es Viernes, 5 de Junio de 2026</span>
        </div>
      </div>

      {/* Date Filter */}
      <DateFilter />

      {/* KPIs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* KPI 1: Total Patients */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Pacientes Registrados</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-3xl font-extrabold text-slate-800">{totalPatientsRaw.count}</h3>
              <span className="text-xs text-emerald-600 font-medium">({activePatientsRaw.count} activos)</span>
            </div>
            <p className="text-[10px] text-slate-400">Total acumulado en el CRM</p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Users size={20} />
          </div>
        </div>

        {/* KPI 2: Total Appointments */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Citas en el Período</p>
            <h3 className="text-3xl font-extrabold text-slate-800">{totalApptsRaw.count}</h3>
            <p className="text-[10px] text-slate-400">Del {startDate} al {endDate}</p>
          </div>
          <div className="p-3 bg-[#10B981]/10 text-[#10B981] rounded-xl">
            <Calendar size={20} />
          </div>
        </div>

        {/* KPI 3: Rate */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-start justify-between">
          <div className="space-y-2 flex-1">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Tasa de Efectividad</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-3xl font-extrabold text-slate-800">{completionRate}%</h3>
              <span className="text-[10px] text-slate-400 font-medium">completadas</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-2">
              <div
                className="bg-[#10B981] h-full rounded-full transition-all duration-500"
                style={{ width: `${completionRate}%` }}
              ></div>
            </div>
            <p className="text-[9px] text-slate-400 flex justify-between pt-0.5">
              <span>{completed} completadas</span>
              <span>{cancelled} canceladas</span>
            </p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl ml-4">
            <CheckCircle size={20} />
          </div>
        </div>

        {/* KPI 4: Top Doctor */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-start justify-between">
          <div className="space-y-2 min-w-0 flex-1">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Médico con más Consultas</p>
            {topDoc ? (
              <>
                <h3 className="text-base font-bold text-slate-800 truncate" title={topDoc.name}>
                  {topDoc.name}
                </h3>
                <p className="text-xs text-[#10B981] font-semibold truncate">{topDoc.specialty}</p>
                <p className="text-[10px] text-slate-400 font-medium mt-1">
                  {topDoc.count} consultas completadas
                </p>
              </>
            ) : (
              <p className="text-xs text-slate-400 italic">Sin consultas en rango</p>
            )}
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl ml-4">
            <Award size={20} />
          </div>
        </div>
      </div>

      {/* Main Charts & Side Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Appointments Over Time */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-2 min-w-0 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Citas por Día</h3>
              <p className="text-xs text-slate-400">Tendencia diaria de consultas programadas y completadas.</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Activity size={14} className="text-blue-500 animate-pulse" />
              <span>Tiempo real</span>
            </div>
          </div>
          <DashboardCharts data={chartData} />
        </div>

        {/* Today's Agenda */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col h-full space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-800">Agenda de Hoy</h3>
              <p className="text-xs text-slate-400">Pacientes agendados para hoy (Viernes 5).</p>
            </div>
            <Link
              href="/appointments"
              className="text-[#10B981] hover:text-[#0d9468] text-xs font-semibold flex items-center gap-0.5 transition-colors"
            >
              Ver agenda <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[280px] space-y-3 pr-1">
            {todayAppts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 py-12">
                <Clock size={32} className="stroke-[1.5] mb-2 text-slate-300" />
                <p className="text-xs font-medium">No hay citas registradas para hoy</p>
              </div>
            ) : (
              todayAppts.map((appt) => (
                <div
                  key={appt.id}
                  className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-2 hover:border-slate-200 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                      <Clock size={12} className="text-[#10B981]" />
                      {appt.time}
                    </span>
                    {getStatusBadge(appt.status)}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">{appt.patient_name}</h4>
                    <p className="text-[10px] text-slate-500">Médico: {appt.doctor_name}</p>
                    <p className="text-[10px] text-slate-400 italic truncate mt-1">"{appt.reason}"</p>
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
