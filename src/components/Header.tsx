import React from 'react';
import {
  FilePlus,
  FileSpreadsheet,
  ShieldCheck,
  Building2,
  Calendar,
  Layers,
  Filter,
  Download,
  Printer
} from 'lucide-react';
import { SubUnidad, UserContext, SERVICIOS_POR_SUBUNIDAD } from '../types';

interface HeaderProps {
  userContext: UserContext;
  onUserContextChange: (newContext: UserContext) => void;
  onOpenNuevoModal: () => void;
  onOpenSheetsModal: () => void;
  onExportExcel: () => void;
  onOpenPrintReport: () => void;
  totalDocs: number;
  vencidosCount: number;
  proximosCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  userContext,
  onUserContextChange,
  onOpenNuevoModal,
  onOpenSheetsModal,
  onExportExcel,
  onOpenPrintReport,
  totalDocs,
  vencidosCount,
  proximosCount,
}) => {
  const subUnidadesList: SubUnidad[] = [
    'Sub Unidad de Soporte al Diagnóstico',
    'Sub Unidad de Soporte al Tratamiento',
    'Sub Unidad de Atención al Servicio del Paciente',
  ];

  const handleRoleChange = (role: 'ADMIN' | 'JEFE_SUBUNIDAD') => {
    if (role === 'ADMIN') {
      onUserContextChange({
        role: 'ADMIN',
        nombre: 'Dra. Carmen Rosa - Jefatura USDT',
        cargo: 'Jefa de la Unidad de Soporte de Diagnóstico y Tratamiento',
      });
    } else {
      onUserContextChange({
        role: 'JEFE_SUBUNIDAD',
        nombre: 'Dr. Fernando Alva',
        cargo: 'Jefe de Sub Unidad de Soporte al Diagnóstico',
        subUnidadAsignada: 'Sub Unidad de Soporte al Diagnóstico',
        servicioAsignado: 'Diagnóstico por Imágenes',
      });
    }
  };

  const handleSubUnidadAssign = (subUnidad: SubUnidad) => {
    onUserContextChange({
      ...userContext,
      subUnidadAsignada: subUnidad,
      servicioAsignado: SERVICIOS_POR_SUBUNIDAD[subUnidad][0],
    });
  };

  return (
    <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-30">
      {/* Top Peruvian Government & Ministry Health Institutional Banner */}
      <div className="bg-slate-900 text-slate-300 text-xs py-1.5 px-6 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800">
        <div className="flex items-center gap-3 font-medium">
          <span className="inline-flex items-center gap-1.5 bg-blue-600/20 text-blue-400 px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider">
            Gobierno del Perú
          </span>
          <span className="hidden sm:inline text-slate-600">•</span>
          <span className="hidden sm:inline text-slate-300">Ministerio de Salud</span>
          <span className="text-slate-600">•</span>
          <span className="font-semibold text-white">Instituto Nacional de Salud del Niño San Borja (INSNSB)</span>
        </div>
        <div className="flex items-center gap-4 text-slate-400 text-[11px]">
          <span className="hidden md:flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-blue-400" />
            {new Date().toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
          <span className="bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 rounded-full border border-emerald-500/20 font-medium text-[10px] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Sistema USDT En Línea
          </span>
        </div>
      </div>

      {/* Main Header Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          
          {/* Logo and Entity Info */}
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-700 rounded-lg flex items-center justify-center text-white shadow-xs shrink-0">
              <div className="w-6 h-6 border-2 border-white rounded-full flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg font-bold text-slate-900 leading-none">
                  USDT - INSNSB
                </h1>
                <span className="px-3 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 rounded-full text-xs font-semibold">
                  {userContext.role === 'ADMIN' ? 'Administración Central' : 'Jefatura Subunidad'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                Gestión y Seguimiento Documental • Unidad de Soporte de Diagnóstico y Tratamiento
              </p>
            </div>
          </div>

          {/* User Role Switcher & Action Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            
            {/* Role Switcher Box */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-1 flex items-center gap-1.5 text-xs">
              <div className="flex items-center gap-1 text-slate-500 font-medium px-1.5">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                <span className="hidden sm:inline">Rol:</span>
              </div>
              <div className="flex rounded-md bg-slate-200/60 p-0.5">
                <button
                  type="button"
                  onClick={() => handleRoleChange('ADMIN')}
                  className={`px-3 py-1 rounded-md font-semibold text-xs transition-all ${
                    userContext.role === 'ADMIN'
                      ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Admin Central
                </button>
                <button
                  type="button"
                  onClick={() => handleRoleChange('JEFE_SUBUNIDAD')}
                  className={`px-3 py-1 rounded-md font-semibold text-xs transition-all ${
                    userContext.role === 'JEFE_SUBUNIDAD'
                      ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Subunidad
                </button>
              </div>

              {/* Subunidad Selector if Jefe */}
              {userContext.role === 'JEFE_SUBUNIDAD' && (
                <div className="border-l border-slate-200 pl-2">
                  <select
                    value={userContext.subUnidadAsignada}
                    onChange={(e) => handleSubUnidadAssign(e.target.value as SubUnidad)}
                    className="text-xs bg-white border border-slate-300 rounded-md py-1 px-2 text-slate-800 font-medium focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  >
                    {subUnidadesList.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub.replace('Sub Unidad de ', '')}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 ml-auto lg:ml-0">
              <button
                type="button"
                onClick={onOpenSheetsModal}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-2xs transition-colors"
                title="Sincronizar o importar datos desde Google Sheets"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span className="hidden sm:inline">Google Sheets</span>
              </button>

              <button
                type="button"
                onClick={onExportExcel}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-2xs transition-colors"
                title="Exportar archivo Excel (.xlsx)"
              >
                <Download className="w-4 h-4 text-slate-500" />
                <span className="hidden sm:inline">Excel</span>
              </button>

              <button
                type="button"
                onClick={onOpenPrintReport}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-2xs transition-colors"
                title="Generar vista imprimible o PDF institucional"
              >
                <Printer className="w-4 h-4 text-slate-500" />
                <span className="hidden sm:inline">Imprimir PDF</span>
              </button>

              <button
                type="button"
                onClick={onOpenNuevoModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 shadow-xs rounded-lg transition-colors"
              >
                <FilePlus className="w-4 h-4" />
                <span>+ Nuevo Documento</span>
              </button>
            </div>

          </div>

        </div>

        {/* Sub-bar showing active role filter alert if restricted */}
        {userContext.role === 'JEFE_SUBUNIDAD' && (
          <div className="mt-3 bg-blue-50/80 border border-blue-100 rounded-lg py-2 px-3.5 text-xs text-blue-900 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-blue-600" />
              <span>
                <strong>Vista de Subunidad:</strong> Mostrando únicamente trámites asignados a <strong>{userContext.subUnidadAsignada}</strong>.
              </span>
            </div>
            <span className="text-[11px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded-md font-semibold">Jefatura Filtrada</span>
          </div>
        )}
      </div>
    </header>
  );
};
