import type { Metadata } from 'next';
import './globals.css';
import Sidebar from '@/components/Sidebar';
import Chatbot from '@/components/Chatbot';

export const metadata: Metadata = {
  title: 'MediCare CRM - Gestión para Clínicas Médicas',
  description: 'Prototipo funcional de CRM médico para gestión de pacientes, citas e historiales clínicos.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full">
      <body className="min-h-screen flex bg-[#F8FAFC]">
        {/* Sidebar fixed menu */}
        <Sidebar />

        {/* Content container */}
        <main className="flex-1 pl-64 min-h-screen flex flex-col">
          {/* Header Bar */}
          <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 sticky top-0 z-30 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">Panel de Control</span>
              <span className="text-slate-300">/</span>
              <span className="text-xs text-slate-800 font-semibold uppercase tracking-wider">MediCare CRM</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-xs text-right">
                <p className="font-semibold text-slate-700">Dr. Alejandro Gómez</p>
                <p className="text-slate-400 font-medium">Director Médico</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-[#10B981]/15 text-[#10B981] font-bold text-xs flex items-center justify-center border border-[#10B981]/30 shadow-sm">
                AG
              </div>
            </div>
          </header>

          {/* Core views */}
          <div className="flex-1 p-8 overflow-auto">
            {children}
          </div>
        </main>

        {/* Floating AI Chatbot overlay */}
        <Chatbot />
      </body>
    </html>
  );
}
