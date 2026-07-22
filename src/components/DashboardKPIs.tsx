import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import {
  DocumentoItem,
  SubUnidad,
  Servicio,
  SERVICIOS_POR_SUBUNIDAD,
  ESTADOS_CONFIG
} from '../types';
import {
  calculateTurnaroundDays,
  getAgeDays,
  getSemaforoInfo
} from '../utils/dateUtils';
import {
  BarChart3,
  PieChart as PieIcon,
  Clock,
  AlertCircle,
  TrendingUp,
  Award,
  RotateCcw,
  Building,
  CheckCircle2,
  Calendar
} from 'lucide-react';

interface DashboardKPIsProps {
  documents: DocumentoItem[];
  userSubUnidadRestricted?: SubUnidad;
}

export const DashboardKPIs: React.FC<DashboardKPIsProps> = ({
  documents,
  userSubUnidadRestricted,
}) => {
  const [selectedSubUnidadChart, setSelectedSubUnidadChart] = useState<SubUnidad | 'TODAS'>('TODAS');

  const filteredDocs = useMemo(() => {
    if (userSubUnidadRestricted) {
      return documents.filter((d) =>
        (d.subUnidades && d.subUnidades.length > 0)
          ? d.subUnidades.includes(userSubUnidadRestricted)
          : d.subUnidad === userSubUnidadRestricted
      );
    }
    if (selectedSubUnidadChart !== 'TODAS') {
      return documents.filter((d) =>
        (d.subUnidades && d.subUnidades.length > 0)
          ? d.subUnidades.includes(selectedSubUnidadChart)
          : d.subUnidad === selectedSubUnidadChart
      );
    }
    return documents;
  }, [documents, userSubUnidadRestricted, selectedSubUnidadChart]);

  // 1. Average Turnaround Time per Subunidad
  const turnaroundBySubunidad = useMemo(() => {
    const map: Record<SubUnidad, { totalDays: number; count: number }> = {
      'Sub Unidad de Soporte al Diagnóstico': { totalDays: 0, count: 0 },
      'Sub Unidad de Soporte al Tratamiento': { totalDays: 0, count: 0 },
      'Sub Unidad de Atención al Servicio del Paciente': { totalDays: 0, count: 0 },
    };

    documents.forEach((d) => {
      const subs = d.subUnidades && d.subUnidades.length > 0 ? d.subUnidades : [d.subUnidad];
      const days = calculateTurnaroundDays(d.fechaRecepcion, d.fechaRespuesta);
      subs.forEach((s) => {
        if (map[s]) {
          map[s].totalDays += days;
          map[s].count += 1;
        }
      });
    });

    return Object.entries(map).map(([sub, val]) => ({
      name: sub.replace('Sub Unidad de ', 'SU '),
      fullName: sub,
      promedioDias: val.count > 0 ? Number((val.totalDays / val.count).toFixed(1)) : 0,
      totalTramites: val.count,
    }));
  }, [documents]);

  // 2. Average Turnaround Time per Service
  const turnaroundByServicio = useMemo(() => {
    const map: Record<string, { totalDays: number; count: number; subUnidad: string }> = {};

    filteredDocs.forEach((d) => {
      if (!map[d.servicio]) {
        map[d.servicio] = { totalDays: 0, count: 0, subUnidad: d.subUnidad };
      }
      const days = calculateTurnaroundDays(d.fechaRecepcion, d.fechaRespuesta);
      map[d.servicio].totalDays += days;
      map[d.servicio].count += 1;
    });

    return Object.entries(map).map(([serv, val]) => ({
      servicio: serv,
      promedioDias: val.count > 0 ? Number((val.totalDays / val.count).toFixed(1)) : 0,
      total: val.count,
    })).sort((a, b) => b.total - a.total);
  }, [filteredDocs]);

  // 3. Pending Documents Grouped by Age Range (0-3, 4-7, 8-15, +15 días)
  const ageDistribution = useMemo(() => {
    let r0_3 = 0;
    let r4_7 = 0;
    let r8_15 = 0;
    let r15_plus = 0;

    documents.forEach((d) => {
      if (d.estado !== 'respondido') {
        const age = getAgeDays(d.fechaRecepcion);
        if (age <= 3) r0_3++;
        else if (age <= 7) r4_7++;
        else if (age <= 15) r8_15++;
        else r15_plus++;
      }
    });

    return [
      { rango: '0 - 3 días', cantidad: r0_3, color: '#10b981' },
      { rango: '4 - 7 días', cantidad: r4_7, color: '#3b82f6' },
      { rango: '8 - 15 días', cantidad: r8_15, color: '#f59e0b' },
      { rango: '+15 días (Crítico)', cantidad: r15_plus, color: '#ef4444' },
    ];
  }, [documents]);

  // 4. Volume by Service
  const volumeByService = useMemo(() => {
    const map: Record<string, number> = {};
    filteredDocs.forEach((d) => {
      map[d.servicio] = (map[d.servicio] || 0) + 1;
    });

    return Object.entries(map).map(([servicio, cantidad]) => ({
      servicio,
      cantidad,
    })).sort((a, b) => b.cantidad - a.cantidad);
  }, [filteredDocs]);

  // 5. Reprocess / Returns Rate (% Observados)
  const reprocessStats = useMemo(() => {
    const total = filteredDocs.length;
    const observados = filteredDocs.filter((d) => d.estado === 'observado' || d.esReproceso).length;
    const tasa = total > 0 ? Number(((observados / total) * 100).toFixed(1)) : 0;
    return { observados, total, tasa };
  }, [filteredDocs]);

  // 6. SLA Compliance by Subunidad
  const slaBySubunidad = useMemo(() => {
    const subUnidadesList: SubUnidad[] = [
      'Sub Unidad de Soporte al Diagnóstico',
      'Sub Unidad de Soporte al Tratamiento',
      'Sub Unidad de Atención al Servicio del Paciente',
    ];

    return subUnidadesList.map((sub) => {
      const docs = documents.filter((d) =>
        d.subUnidades && d.subUnidades.length > 0 ? d.subUnidades.includes(sub) : d.subUnidad === sub
      );
      const total = docs.length;
      let enPlazo = 0;

      docs.forEach((d) => {
        const sem = getSemaforoInfo(d);
        if (d.estado === 'respondido') {
          if (sem.tipo !== 'RESPONDIDO_FORA_PLAZO') enPlazo++;
        } else {
          if (sem.tipo === 'VERDE' || sem.tipo === 'AMBAR') enPlazo++;
        }
      });

      const sla = total > 0 ? Math.round((enPlazo / total) * 100) : 100;
      return {
        subunidad: sub.replace('Sub Unidad de ', ''),
        fullName: sub,
        sla,
        enPlazo,
        total,
      };
    });
  }, [documents]);

  const COLORS = ['#003B70', '#0284c7', '#0d9488', '#f59e0b', '#dc2626', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-6 mb-10">
      
      {/* Top Banner Filter */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#003B70]" />
            Panel de Indicadores y Métricas de Gestión (USDT)
          </h2>
          <p className="text-xs text-slate-500">
            Seguimiento de tiempos de atención, nivel de servicio (SLA) y trámites pendientes.
          </p>
        </div>

        {!userSubUnidadRestricted && (
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-600">Filtrar Subunidad:</span>
            <select
              value={selectedSubUnidadChart}
              onChange={(e) => setSelectedSubUnidadChart(e.target.value as any)}
              className="bg-slate-50 border border-slate-300 rounded-lg py-1.5 px-3 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#003B70]"
            >
              <option value="TODAS">Todas las Sub Unidades</option>
              <option value="Sub Unidad de Soporte al Tratamiento">Soporte al Tratamiento</option>
              <option value="Sub Unidad de Soporte al Diagnóstico">Soporte al Diagnóstico</option>
              <option value="Sub Unidad de Atención de Servicios al Paciente">Atención a Pacientes</option>
            </select>
          </div>
        )}
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Tasa de Reproceso Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-200 shrink-0">
            <RotateCcw className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tasa de Observados / Reproceso</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-bold text-slate-900">{reprocessStats.tasa}%</span>
              <span className="text-xs text-rose-600 font-semibold">({reprocessStats.observados} docs)</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Trámites devueltos con observaciones</p>
          </div>
        </div>

        {/* SLA Global Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200 shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Cumplimiento Global Plazo</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-bold text-slate-900">
                {Math.round(slaBySubunidad.reduce((acc, curr) => acc + curr.sla, 0) / (slaBySubunidad.length || 1))}%
              </span>
              <span className="text-xs text-emerald-600 font-semibold">En fecha</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Porcentaje de respuestas a tiempo</p>
          </div>
        </div>

        {/* Tiempo Promedio Respuesta */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-sky-50 text-[#003B70] flex items-center justify-center border border-sky-200 shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tiempo Promedio de Respuesta</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-bold text-slate-900">
                {(turnaroundBySubunidad.reduce((acc, c) => acc + c.promedioDias, 0) / 3).toFixed(1)} días
              </span>
              <span className="text-xs text-sky-700 font-medium">promedio</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Desde recepción hasta dictamen</p>
          </div>
        </div>

      </div>

      {/* Charts Section 1: Turnaround Time & SLA by Subunidad */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Tiempo promedio de atención por Sub Unidad */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#003B70]" />
            Tiempo Promedio de Atención (días) por Sub Unidad
          </h3>
          <p className="text-xs text-slate-500 mb-4">Promedio de días requeridos para absolver documentos.</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={turnaroundBySubunidad} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip
                  formatter={(value: any) => [`${value} días`, 'Promedio Atencion']}
                  labelFormatter={(label, items) => items[0]?.payload?.fullName || label}
                />
                <Bar dataKey="promedioDias" fill="#003B70" radius={[6, 6, 0, 0]} name="Días Promedio" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: SLA Cumplimiento por Subunidad */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-600" />
            % de Cumplimiento dentro de Plazo (SLA) por Sub Unidad
          </h3>
          <p className="text-xs text-slate-500 mb-4">Meta institucional superior al 90%.</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={slaBySubunidad} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="subunidad" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip formatter={(val: any) => [`${val}%`, 'Cumplimiento SLA']} />
                <Bar dataKey="sla" fill="#059669" radius={[6, 6, 0, 0]} name="% Cumplimiento" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Charts Section 2: Antigüedad de Pendientes & Volumen por Servicio */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 3: Documentos Pendientes por Antigüedad */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-amber-600" />
            Documentos Pendientes Agrupados por Antigüedad
          </h3>
          <p className="text-xs text-slate-500 mb-4">Clasificación por días transcurridos desde su recepción.</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ageDistribution} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="rango" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="cantidad" name="Documentos" radius={[6, 6, 0, 0]}>
                  {ageDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Volumen de Trámites por Servicio */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
            <Building className="w-4 h-4 text-sky-600" />
            Volumen de Trámites por Servicio Específico
          </h3>
          <p className="text-xs text-slate-500 mb-4">Distribución total de documentos recibidos.</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={volumeByService.slice(0, 8)} layout="vertical" margin={{ top: 10, right: 20, left: 40, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#475569' }} allowDecimals={false} />
                <YAxis dataKey="servicio" type="category" tick={{ fontSize: 10, fill: '#334155' }} width={120} />
                <Tooltip />
                <Bar dataKey="cantidad" fill="#0284c7" radius={[0, 6, 6, 0]} name="Total Documentos" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
};
