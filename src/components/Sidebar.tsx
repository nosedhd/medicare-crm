'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, Calendar, HeartPulse, Stethoscope, ClipboardList } from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();

  const menuItems = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Pacientes', href: '/patients', icon: Users },
    { name: 'Agenda de Citas', href: '/appointments', icon: Calendar },
    { name: 'Historial Clínico', href: '/historial', icon: ClipboardList },
  ];

  return (
    <aside className="w-64 bg-[#1E293B] text-slate-300 flex flex-col h-screen fixed left-0 top-0 border-r border-slate-800 shadow-xl">
      {/* Brand Logo */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="p-2 bg-[#10B981]/15 rounded-xl text-[#10B981]">
          <HeartPulse size={24} className="stroke-[2.5]" />
        </div>
        <div>
          <h1 className="font-extrabold text-white text-lg tracking-tight">MediCare</h1>
          <p className="text-[10px] text-[#10B981] font-semibold uppercase tracking-wider">Sistema CRM</p>
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 p-4 space-y-1.5 mt-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? 'bg-[#10B981] text-white shadow-lg shadow-[#10B981]/25 font-semibold'
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon
                size={18}
                className={`transition-colors duration-200 ${
                  isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'
                }`}
              />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Profile & Clinic Info Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/50">
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="w-9 h-9 bg-slate-800 rounded-full flex items-center justify-center border border-slate-700 text-[#10B981]">
            <Stethoscope size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate">Clínica MediCare</p>
            <p className="text-[10px] text-slate-400 truncate">Soporte CRM Activo</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
