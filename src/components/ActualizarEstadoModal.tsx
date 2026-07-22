import React, { useState } from 'react';
import {
  DocumentoItem,
  Estado,
  SubUnidad,
  Servicio,
  ESTADOS_CONFIG,
  SERVICIOS_POR_SUBUNIDAD
} from '../types';
import { formatDateFormatPE, getSemaforoInfo } from '../utils/dateUtils';
import {
  X,
  Edit3,
  Calendar,
  User,
  Clock,
  CheckCircle2,
  AlertTriangle,
  History,
  Send,
  Building,
  RotateCcw,
  Trash2
} from 'lucide-react';

interface ActualizarEstadoModalProps {
  document: DocumentoItem | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (updatedDoc: DocumentoItem) => void;
  onDelete?: (docId: string) => void;
  currentUserRoleName: string;
}

export const ActualizarEstadoModal: React.FC<ActualizarEstadoModalProps> = ({
  document,
  isOpen,
  onClose,
  onUpdate,
  onDelete,
  currentUserRoleName,
}) => {
  if (!isOpen || !document) return null;

  const todayStr = new Date().toISOString().split('T')[0];

  const subUnidadesList: SubUnidad[] = [
    'Sub Unidad de Soporte al Diagnóstico',
    'Sub Unidad de Soporte al Tratamiento',
    'Sub Unidad de Atención al Servicio del Paciente',
  ];

  const initialSubUnidades: SubUnidad[] = document.subUnidades && document.subUnidades.length > 0
    ? document.subUnidades
    : [document.subUnidad];

  const [selectedSubUnidades, setSelectedSubUnidades] = useState<SubUnidad[]>(initialSubUnidades);
  const [servicio, setServicio] = useState<Servicio>(document.servicio);
  const [estado, setEstado] = useState<Estado>(document.estado);
  const [fechaRespuesta, setFechaRespuesta] = useState<string>(
    document.fechaRespuesta || todayStr
  );
  const [responsable, setResponsable] = useState<string>(document.responsable);
  const [observaciones, setObservaciones] = useState<string>(document.observaciones || '');
  const [nuevoComentario, setNuevoComentario] = useState<string>('');
  const [esReproceso, setEsReproceso] = useState<boolean>(document.esReproceso || false);

  const semaforo = getSemaforoInfo(document);

  const handleToggleSubUnidad = (sub: SubUnidad) => {
    let updated: SubUnidad[];
    if (selectedSubUnidades.includes(sub)) {
      if (selectedSubUnidades.length === 1) return; // Keep at least 1
      updated = selectedSubUnidades.filter((s) => s !== sub);
    } else {
      if (selectedSubUnidades.length >= 3) return; // Max 3
      updated = [...selectedSubUnidades, sub];
    }
    setSelectedSubUnidades(updated);

    const availableServices = updated.flatMap((s) => SERVICIOS_POR_SUBUNIDAD[s] || []);
    if (!availableServices.includes(servicio)) {
      setServicio(availableServices[0] || 'Banco de Sangre');
    }
  };

  const handleEstadoChange = (newEst: Estado) => {
    setEstado(newEst);
    if (newEst === 'respondido' && !fechaRespuesta) {
      setFechaRespuesta(todayStr);
    }
    if (newEst === 'observado') {
      setEsReproceso(true);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    const nuevoHistorial = [...(document.historial || [])];
    
    // Add history log if state or commentary changed
    if (estado !== document.estado || nuevoComentario.trim() !== '') {
      nuevoHistorial.unshift({
        id: `H-${Date.now()}`,
        fecha: todayStr,
        usuario: currentUserRoleName,
        estadoAnterior: document.estado,
        estadoNuevo: estado,
        comentario: nuevoComentario.trim() || `Estado actualizado a ${ESTADOS_CONFIG[estado].label}`,
      });
    }

    const updatedDoc: DocumentoItem = {
      ...document,
      subUnidad: selectedSubUnidades[0],
      subUnidades: selectedSubUnidades,
      servicio,
      estado,
      responsable: responsable.trim(),
      observaciones: observaciones.trim(),
      fechaRespuesta: estado === 'respondido' ? fechaRespuesta : undefined,
      esReproceso: esReproceso || estado === 'observado',
      historial: nuevoHistorial,
    };

    onUpdate(updatedDoc);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-3xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-[#003B70] text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-800 rounded-lg">
              <Edit3 className="w-5 h-5 text-sky-200" />
            </div>
            <div>
              <h2 className="text-base font-bold">Gestión y Actualización de Trámite</h2>
              <p className="text-xs text-blue-200">{document.numeroDoc}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-blue-200 hover:text-white p-1 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 space-y-5 text-xs max-h-[80vh] overflow-y-auto">
          
          {/* Document Summary Card */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-2">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase">Procedencia</span>
                <p className="font-bold text-slate-900 text-sm">{document.procedencia}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold border ${semaforo.badgeClass}`}>
                  {semaforo.label}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                  document.prioridad === 'alta' ? 'bg-red-100 text-red-800' : 'bg-slate-200 text-slate-800'
                }`}>
                  {document.prioridad}
                </span>
              </div>
            </div>

            <p className="text-slate-800 font-medium leading-relaxed text-xs">
              <strong>Asunto:</strong> {document.asunto}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-slate-600">
              <div>
                <span className="block text-[10px] text-slate-400">Recepción</span>
                <strong className="text-slate-800">{formatDateFormatPE(document.fechaRecepcion)}</strong>
              </div>
              <div>
                <span className="block text-[10px] text-slate-400">Plazo Límite</span>
                <strong className="text-slate-800">{formatDateFormatPE(document.plazoRespuesta)}</strong>
              </div>
              <div>
                <span className="block text-[10px] text-slate-400">Sub Unidad</span>
                <strong className="text-slate-800 truncate block">{document.subUnidad.replace('Sub Unidad de ', '')}</strong>
              </div>
              <div>
                <span className="block text-[10px] text-slate-400">Servicio</span>
                <strong className="text-slate-800 truncate block">{document.servicio}</strong>
              </div>
            </div>
          </div>

          {/* Form for Updating State */}
          <form onSubmit={handleSave} className="space-y-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Nuevo Estado Selector */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Estado del Trámite *
                </label>
                <select
                  value={estado}
                  onChange={(e) => handleEstadoChange(e.target.value as Estado)}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 font-bold focus:ring-2 focus:ring-[#003B70] focus:outline-none"
                >
                  {Object.entries(ESTADOS_CONFIG).map(([key, cfg]) => (
                    <option key={key} value={key}>
                      {cfg.label} — ({cfg.description})
                    </option>
                  ))}
                </select>
              </div>

              {/* Responsable */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Responsable Asignado *
                </label>
                <input
                  type="text"
                  required
                  value={responsable}
                  onChange={(e) => setResponsable(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900 font-medium focus:ring-2 focus:ring-[#003B70] focus:outline-none"
                />
              </div>

            </div>

            {/* Conditional Fecha Respuesta if Respondido */}
            {estado === 'respondido' && (
              <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <strong className="text-emerald-900 block font-bold">Fecha de Respuesta Emitida</strong>
                    <span className="text-[11px] text-emerald-700">Se registrará el cierre formal del trámite.</span>
                  </div>
                </div>
                <input
                  type="date"
                  required
                  value={fechaRespuesta}
                  onChange={(e) => setFechaRespuesta(e.target.value)}
                  className="p-2 border border-emerald-300 rounded-lg bg-white text-emerald-900 font-bold focus:outline-none"
                />
              </div>
            )}

            {/* Checkbox for Reproceso / Observado */}
            <div className="flex items-center gap-2 bg-amber-50/80 border border-amber-200 p-2.5 rounded-lg text-amber-900">
              <input
                type="checkbox"
                id="reproceso-check"
                checked={esReproceso}
                onChange={(e) => setEsReproceso(e.target.checked)}
                className="rounded-xs border-amber-400 text-amber-700 focus:ring-amber-500 w-4 h-4"
              />
              <label htmlFor="reproceso-check" className="font-semibold cursor-pointer select-none">
                Marcar como Trámite Observado / Reproceso (Devolución a la fuente)
              </label>
            </div>

            {/* Observaciones generales */}
            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Observaciones Generales
              </label>
              <textarea
                rows={2}
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                placeholder="Notas permanentes de seguimiento..."
                className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-[#003B70] focus:outline-none"
              />
            </div>

            {/* Nuevo Comentario de Bitácora */}
            <div>
              <label className="block font-bold text-slate-800 mb-1 flex items-center gap-1">
                <Send className="w-3.5 h-3.5 text-[#003B70]" />
                Agregar Nota / Comentario al Historial de Cambios
              </label>
              <input
                type="text"
                value={nuevoComentario}
                onChange={(e) => setNuevoComentario(e.target.value)}
                placeholder="Ej. Se remitió informe a la Jefatura para visto bueno final."
                className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-[#003B70] focus:outline-none"
              />
            </div>

            {/* Timeline Historial */}
            <div className="pt-3 border-t border-slate-200">
              <h4 className="font-bold text-slate-800 mb-3 flex items-center gap-1.5 text-xs">
                <History className="w-4 h-4 text-[#003B70]" />
                Bitácora Histórica de Traza e Intervenciones ({document.historial?.length || 0})
              </h4>

              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {(!document.historial || document.historial.length === 0) ? (
                  <p className="text-slate-400 italic">No hay historial registrado previamente.</p>
                ) : (
                  document.historial.map((item) => (
                    <div key={item.id} className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 flex items-start gap-2.5">
                      <div className="w-2 h-2 rounded-full bg-[#003B70] mt-1 shrink-0"></div>
                      <div className="flex-1 space-y-0.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <strong className="text-slate-800">{item.usuario}</strong>
                          <span className="text-slate-400">{formatDateFormatPE(item.fecha)}</span>
                        </div>
                        <p className="text-slate-700 text-xs font-medium">{item.comentario}</p>
                        <div className="text-[10px] text-slate-500">
                          Estado: <span className="font-bold text-slate-800">{ESTADOS_CONFIG[item.estadoNuevo]?.label}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-2">
              {onDelete ? (
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`¿Estás seguro de eliminar el trámite ${document.numeroDoc}?`)) {
                      onDelete(document.id);
                      onClose();
                    }
                  }}
                  className="px-3.5 py-2 border border-red-200 text-red-600 rounded-lg font-semibold hover:bg-red-50 transition-colors flex items-center gap-1.5 text-xs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Eliminar Trámite
                </button>
              ) : (
                <div />
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-slate-300 rounded-lg font-semibold text-slate-700 bg-white hover:bg-slate-100 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#003B70] text-white rounded-lg font-bold hover:bg-[#0e4a78] transition-colors shadow-sm"
                >
                  Guardar Cambios
                </button>
              </div>
            </div>

          </form>

        </div>

      </div>
    </div>
  );
};
