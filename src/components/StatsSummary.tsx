import React from 'react';
import {
  FileText,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
  TrendingUp,
  RotateCcw
} from 'lucide-react';
import { DocumentoItem } from '../types';
import { getSemaforoInfo } from '../utils/dateUtils';

interface StatsSummaryProps {
  documents: DocumentoItem[];
  onFilterSemaforo?: (semaforo: string) => void;
  activeSemaforoFilter?: string;
}

export const StatsSummary: React.FC<StatsSummaryProps> = ({
  documents,
  onFilterSemaforo,
  activeSemaforoFilter = 'TODOS',
}) => {
  const total = documents.length;

  let verdes = 0;
  let ambars = 0;
  let rojos = 0;
  let respondidos = 0;
  let observados = 0;

  documents.forEach((doc) => {
    if (doc.estado === 'observado') {
      observados++;
    }
    const sem = getSemaforoInfo(doc);
    if (doc.estado === 'respondido') {
      respondidos++;
    } else {
      if (sem.tipo === 'VERDE') verdes++;
      else if (sem.tipo === 'AMBAR') ambars++;
      else if (sem.tipo === 'ROJO') rojos++;
    }
  });

  // Calculate SLA %
  const pendientes = total - respondidos;
  const enPlazoTotales = respondidos + verdes + ambars;
  const slaPercent = total > 0 ? Math.round((enPlazoTotales / total) * 100) : 100;

  const cardStyle = (filterType: string) => `
    bg-white p-4 rounded-xl border border-slate-200 shadow-sm transition-all cursor-pointer relative overflow-hidden select-none
    ${activeSemaforoFilter === filterType
      ? 'ring-2 ring-blue-600 shadow-md scale-[1.01]'
      : 'hover:shadow-md hover:border-slate-300'
    }
  `;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
      
      {/* Total Card */}
      <div
        onClick={() => onFilterSemaforo && onFilterSemaforo('TODOS')}
        className={cardStyle('TODOS')}
      >
        <p className="text-xs font-semibold text-slate-500 uppercase">Total Trámites</p>
        <div className="flex items-end gap-2 mt-2">
          <span className="text-2xl font-bold text-slate-900">{total}</span>
          <span className="text-xs text-slate-400 font-medium mb-1">Docs</span>
        </div>
        <p className="text-[11px] text-slate-500 mt-2 font-medium">
          {pendientes} pendientes de atención
        </p>
      </div>

      {/* Vencidos (Rojo) */}
      <div
        onClick={() => onFilterSemaforo && onFilterSemaforo('ROJO')}
        className={cardStyle('ROJO')}
      >
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-slate-500 uppercase">Vencidos (Rojo)</p>
          <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-ping"></span>
        </div>
        <div className="flex items-end gap-2 mt-2">
          <span className="text-2xl font-bold text-red-600">{rojos < 10 ? `0${rojos}` : rojos}</span>
          <span className="text-xs text-red-500 font-medium mb-1">Acción Req.</span>
        </div>
        <p className="text-[11px] text-red-600 font-medium mt-2">
          Plazo vencido
        </p>
      </div>

      {/* Por Vencer (Ámbar) */}
      <div
        onClick={() => onFilterSemaforo && onFilterSemaforo('AMBAR')}
        className={cardStyle('AMBAR')}
      >
        <p className="text-xs font-semibold text-slate-500 uppercase">Por Vencer (Ámbar)</p>
        <div className="flex items-end gap-2 mt-2">
          <span className="text-2xl font-bold text-amber-600">{ambars < 10 ? `0${ambars}` : ambars}</span>
          <span className="text-xs text-amber-600 font-medium mb-1">≤ 3 días</span>
        </div>
        <p className="text-[11px] text-amber-600 font-medium mt-2">
          Atención prioritaria
        </p>
      </div>

      {/* En Plazo (Verde) */}
      <div
        onClick={() => onFilterSemaforo && onFilterSemaforo('VERDE')}
        className={cardStyle('VERDE')}
      >
        <p className="text-xs font-semibold text-slate-500 uppercase">En Plazo (Verde)</p>
        <div className="flex items-end gap-2 mt-2">
          <span className="text-2xl font-bold text-emerald-600">{verdes < 10 ? `0${verdes}` : verdes}</span>
          <span className="text-xs text-emerald-500 font-medium mb-1">Normal</span>
        </div>
        <p className="text-[11px] text-slate-500 mt-2 font-medium">
          Dentro de cronograma
        </p>
      </div>

      {/* Respondidos */}
      <div
        onClick={() => onFilterSemaforo && onFilterSemaforo('RESPONDIDO_A_TIEMPO')}
        className={cardStyle('RESPONDIDO_A_TIEMPO')}
      >
        <p className="text-xs font-semibold text-slate-500 uppercase">Respondidos</p>
        <div className="flex items-end gap-2 mt-2">
          <span className="text-2xl font-bold text-slate-900">{respondidos}</span>
          <span className="text-xs text-emerald-500 font-medium mb-1">Finalizados</span>
        </div>
        <p className="text-[11px] text-slate-500 mt-2 font-medium">
          {observados} observados
        </p>
      </div>

      {/* SLA Cumplimiento - Dark Sleek Highlight Card */}
      <div className="bg-slate-900 p-4 rounded-xl shadow-md text-white relative overflow-hidden flex flex-col justify-between select-none">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">% Cumplimiento SLA</p>
          <div className="flex items-end gap-2 mt-1">
            <span className="text-2xl font-bold text-white">{slaPercent}%</span>
            <span className="text-xs text-emerald-400 font-medium mb-1">↑ Excelente</span>
          </div>
        </div>
        <p className="text-[10px] text-slate-400 mt-2">
          Nivel de servicio institucional
        </p>
        <div className="absolute -bottom-4 -right-4 opacity-20 w-20 h-20 bg-blue-500 rounded-full blur-xl pointer-events-none"></div>
      </div>

    </div>
  );
};
