'use client';

import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

interface ChartDataPoint {
  date: string;
  total: number;
  completed: number;
  cancelled: number;
}

interface DashboardChartsProps {
  data: ChartDataPoint[];
}

export default function DashboardCharts({ data }: DashboardChartsProps) {
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  // Format date for display (e.g. "2026-06-05" -> "05 Jun")
  const formattedData = data.map((d) => {
    try {
      const [, month, day] = d.date.split('-');
      const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
      const monthIndex = parseInt(month, 10) - 1;
      return {
        ...d,
        name: `${day} ${months[monthIndex] || month}`
      };
    } catch {
      return { ...d, name: d.date };
    }
  });

  if (!isMounted) {
    return <div className="w-full h-80 bg-slate-50 rounded-2xl animate-pulse" />;
  }

  if (formattedData.length === 0) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-slate-400 bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
        <p className="font-medium">No hay datos de citas para el rango seleccionado</p>
        <p className="text-xs">Prueba seleccionando otro rango de fechas</p>
      </div>
    );
  }

  return (
    <div className="w-full" style={{ minHeight: '300px', height: '320px' }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={formattedData}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0}/>
            </linearGradient>
            <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
              <stop offset="95%" stopColor="#10B981" stopOpacity={0.0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey="name" 
            axisLine={false} 
            tickLine={false} 
            stroke="#94a3b8" 
            fontSize={11} 
            tickMargin={10}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            stroke="#94a3b8" 
            fontSize={11} 
            tickMargin={10}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#fff', 
              border: 'none', 
              borderRadius: '12px', 
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' 
            }} 
            labelStyle={{ fontWeight: 'bold', color: '#1e293b', fontSize: '12px' }}
            itemStyle={{ fontSize: '12px', padding: '2px 0' }}
          />
          <Legend 
            verticalAlign="top" 
            height={36} 
            iconType="circle" 
            iconSize={8}
            wrapperStyle={{ fontSize: '12px', color: '#64748b' }}
          />
          <Area
            type="monotone"
            dataKey="total"
            name="Citas Totales"
            stroke="#3b82f6"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorTotal)"
          />
          <Area
            type="monotone"
            dataKey="completed"
            name="Citas Completadas"
            stroke="#10B981"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorCompleted)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
