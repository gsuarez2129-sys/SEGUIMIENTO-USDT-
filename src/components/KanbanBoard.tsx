import React, { useMemo } from 'react';
import {
  DocumentoItem,
  Estado,
  SubUnidad,
  ESTADOS_CONFIG,
  FiltrosDocumentos,
} from '../types';
import { formatDateFormatPE, getSemaforoInfo } from '../utils/dateUtils';
import {
  AlertTriangle,
  Clock,
  CheckCircle,
  User,
  Building,
  ArrowRight,
  MoreHorizontal,
  Trash2
} from 'lucide-react';

interface KanbanBoardProps {
  documents: DocumentoItem[];
  filtros: FiltrosDocumentos;
  onSelectDocument: (doc: DocumentoItem) => void;
  onDeleteDocument?: (docId: string) => void;
  onQuickStatusChange: (docId: string, newEstado: Estado) => void;
  userSubUnidadRestricted?: SubUnidad;
}

const KANBAN_COLUMNS: Estado[] = [
  'recibido',
  'en_analisis',
  'en_elaboracion',
  'en_visacion',
  'respondido',
  'observado',
];

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  documents,
  filtros,
  onSelectDocument,
  onDeleteDocument,
  onQuickStatusChange,
  userSubUnidadRestricted,
}) => {
  // Apply subunidad and search filters
  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      const docSubUnidades = doc.subUnidades && doc.subUnidades.length > 0 ? doc.subUnidades : [doc.subUnidad];

      if (userSubUnidadRestricted && !docSubUnidades.includes(userSubUnidadRestricted)) return false;
      if (filtros.subUnidad !== 'TODAS' && !docSubUnidades.includes(filtros.subUnidad)) return false;
      if (filtros.servicio !== 'TODOS' && doc.servicio !== filtros.servicio) return false;
      if (filtros.prioridad !== 'TODAS' && doc.prioridad !== filtros.prioridad) return false;
      
      if (filtros.busqueda.trim() !== '') {
        const q = filtros.busqueda.toLowerCase();
        return (
          doc.numeroDoc.toLowerCase().includes(q) ||
          doc.asunto.toLowerCase().includes(q) ||
          doc.responsable.toLowerCase().includes(q) ||
          doc.procedencia.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [documents, filtros, userSubUnidadRestricted]);

  return (
    <div className="mb-8 overflow-x-auto pb-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 min-w-[1200px]">
        {KANBAN_COLUMNS.map((estadoKey) => {
          const cfg = ESTADOS_CONFIG[estadoKey];
          const columnDocs = filteredDocuments.filter((d) => d.estado === estadoKey);

          return (
            <div
              key={estadoKey}
              className="bg-slate-100/80 rounded-xl border border-slate-200/90 flex flex-col h-[700px] overflow-hidden shadow-xs"
            >
              {/* Column Header */}
              <div className="p-3 border-b border-slate-200/80 bg-white flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${
                    estadoKey === 'recibido' ? 'bg-slate-400' :
                    estadoKey === 'en_analisis' ? 'bg-sky-500' :
                    estadoKey === 'en_elaboracion' ? 'bg-indigo-500' :
                    estadoKey === 'en_visacion' ? 'bg-purple-500' :
                    estadoKey === 'respondido' ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}></span>
                  <h3 className="font-bold text-slate-800 text-xs tracking-tight">
                    {cfg.label}
                  </h3>
                </div>
                <span className="bg-slate-100 text-slate-700 font-extrabold text-[11px] px-2 py-0.5 rounded-full border border-slate-200">
                  {columnDocs.length}
                </span>
              </div>

              {/* Cards Container */}
              <div className="p-2.5 flex-1 overflow-y-auto space-y-3">
                {columnDocs.length === 0 ? (
                  <div className="h-32 border-2 border-dashed border-slate-200 rounded-lg flex items-center justify-center text-center p-4">
                    <p className="text-slate-400 text-xs italic">Sin documentos en esta etapa</p>
                  </div>
                ) : (
                  columnDocs.map((doc) => {
                    const semaforo = getSemaforoInfo(doc);

                    return (
                      <div
                        key={doc.id}
                        onClick={() => onSelectDocument(doc)}
                        className="bg-white rounded-lg p-3 border border-slate-200 shadow-2xs hover:shadow-md hover:border-blue-300 transition-all cursor-pointer relative group flex flex-col justify-between space-y-2.5"
                      >
                        {/* Card Top: Number & Priority */}
                        <div className="flex items-start justify-between gap-1.5">
                          <span className="font-bold text-xs text-slate-900 group-hover:text-[#003B70] transition-colors leading-tight">
                            {doc.numeroDoc}
                          </span>
                          <div className="flex items-center gap-1">
                            <span
                              className={`shrink-0 px-1.5 py-0.2 rounded-full text-[9px] font-extrabold uppercase ${
                                doc.prioridad === 'alta'
                                  ? 'bg-red-100 text-red-800'
                                  : doc.prioridad === 'media'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {doc.prioridad}
                            </span>
                            {onDeleteDocument && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (confirm(`¿Estás seguro de eliminar el trámite ${doc.numeroDoc}?`)) {
                                    onDeleteDocument(doc.id);
                                  }
                                }}
                                className="text-slate-300 hover:text-red-600 p-0.5 rounded transition-colors"
                                title="Eliminar trámite"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Subject */}
                        <p className="text-xs text-slate-600 line-clamp-3 font-normal leading-snug">
                          {doc.asunto}
                        </p>

                        {/* Traffic Light Semaforo Badge */}
                        <div>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${semaforo.badgeClass}`}
                          >
                            {semaforo.tipo === 'ROJO' && <AlertTriangle className="w-3 h-3" />}
                            {semaforo.tipo === 'AMBAR' && <Clock className="w-3 h-3" />}
                            {semaforo.tipo === 'VERDE' && <CheckCircle className="w-3 h-3" />}
                            {semaforo.label}
                          </span>
                        </div>

                        {/* Service & Responsible Footer */}
                        <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-500 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-700 truncate max-w-[130px]" title={doc.servicio}>
                              {doc.servicio}
                            </span>
                            <span className="text-slate-400">
                              Límite: {formatDateFormatPE(doc.plazoRespuesta)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-slate-600 font-medium truncate">
                            <User className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{doc.responsable}</span>
                          </div>
                        </div>

                        {/* Quick Action bar on hover */}
                        <div className="pt-1 flex items-center justify-between text-[10px]">
                          <select
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              e.stopPropagation();
                              onQuickStatusChange(doc.id, e.target.value as Estado);
                            }}
                            value={doc.estado}
                            className="bg-slate-100 border border-slate-300 rounded-md text-[10px] py-0.5 px-1 font-medium text-slate-700 focus:outline-none"
                          >
                            <option value="recibido">Mover a Recibido</option>
                            <option value="en_analisis">Mover a En Análisis</option>
                            <option value="en_elaboracion">Mover a En Elaboración</option>
                            <option value="en_visacion">Mover a En Visación</option>
                            <option value="respondido">Mover a Respondido</option>
                            <option value="observado">Mover a Observado</option>
                          </select>
                          <span className="text-blue-700 font-bold hover:underline flex items-center gap-0.5">
                            Ver <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>

                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
