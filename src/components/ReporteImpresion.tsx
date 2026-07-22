import React from 'react';
import { DocumentoItem, SubUnidad } from '../types';
import { formatDateFormatPE, getSemaforoInfo } from '../utils/dateUtils';
import { Printer, X, Download, Building } from 'lucide-react';

interface ReporteImpresionProps {
  isOpen: boolean;
  onClose: () => void;
  documents: DocumentoItem[];
  subUnidadFiltro?: SubUnidad | 'TODAS';
}

export const ReporteImpresion: React.FC<ReporteImpresionProps> = ({
  isOpen,
  onClose,
  documents,
  subUnidadFiltro = 'TODAS',
}) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const total = documents.length;
  const respondidos = documents.filter((d) => d.estado === 'respondido').length;
  const observados = documents.filter((d) => d.estado === 'observado').length;
  const vencidos = documents.filter((d) => {
    if (d.estado === 'respondido') return false;
    const sem = getSemaforoInfo(d);
    return sem.tipo === 'ROJO';
  }).length;

  const slaPercent = total > 0 ? Math.round(((total - vencidos) / total) * 100) : 100;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[92vh] overflow-y-auto flex flex-col">
        
        {/* Printable Control Action Bar (Hidden when printing) */}
        <div className="bg-slate-900 text-white p-3.5 flex items-center justify-between sticky top-0 z-20 print:hidden">
          <div className="flex items-center gap-2 text-xs">
            <span className="bg-emerald-500 text-slate-950 font-extrabold px-2 py-0.5 rounded-xs">REPORTE FORMAL</span>
            <span className="font-semibold text-slate-300">
              Vista previa lista para impresión y exportación PDF
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 bg-[#003B70] hover:bg-blue-800 text-white font-bold rounded-lg transition-colors flex items-center gap-1.5 text-xs shadow-xs"
            >
              <Printer className="w-4 h-4" />
              Imprimir / Guardar como PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-md"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Document Body for Print */}
        <div className="p-8 sm:p-10 space-y-6 text-xs text-slate-900 font-sans print:p-0">
          
          {/* Institutional Header */}
          <div className="border-b-2 border-slate-900 pb-4 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-bold tracking-widest text-slate-600 uppercase">
                GOBIERNO DEL PERÚ • MINISTERIO DE SALUD
              </span>
              <h1 className="text-base sm:text-lg font-black text-[#003B70] uppercase tracking-tight">
                INSTITUTO NACIONAL DE SALUD DEL NIÑO SAN BORJA
              </h1>
              <h2 className="text-xs font-bold text-slate-800">
                UNIDAD DE SOPORTE DE DIAGNÓSTICO Y TRATAMIENTO (USDT)
              </h2>
              <p className="text-[11px] text-slate-600">
                Sistema de Control y Seguimiento Documental • Reporte Oficial de Gestión
              </p>
            </div>
            <div className="text-right text-[11px] text-slate-600 space-y-1">
              <div><strong>Fecha de emisión:</strong> {new Date().toLocaleDateString('es-PE')}</div>
              <div><strong>Hora:</strong> {new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}</div>
              <div><strong>Filtro:</strong> {subUnidadFiltro === 'TODAS' ? 'Consolidado General USDT' : subUnidadFiltro}</div>
            </div>
          </div>

          {/* Executive KPI Summary Table */}
          <div className="grid grid-cols-5 gap-2 text-center bg-slate-50 p-3 rounded-lg border border-slate-300">
            <div>
              <span className="block text-[10px] font-bold text-slate-500 uppercase">Total Trámites</span>
              <strong className="text-base text-slate-900">{total}</strong>
            </div>
            <div>
              <span className="block text-[10px] font-bold text-emerald-800 uppercase">Respondidos</span>
              <strong className="text-base text-emerald-800">{respondidos}</strong>
            </div>
            <div>
              <span className="block text-[10px] font-bold text-red-700 uppercase">Vencidos (Rojo)</span>
              <strong className="text-base text-red-700">{vencidos}</strong>
            </div>
            <div>
              <span className="block text-[10px] font-bold text-rose-700 uppercase">Observados</span>
              <strong className="text-base text-rose-700">{observados}</strong>
            </div>
            <div>
              <span className="block text-[10px] font-bold text-blue-900 uppercase">SLA Cumplimiento</span>
              <strong className="text-base text-[#003B70]">{slaPercent}%</strong>
            </div>
          </div>

          {/* Detailed Document Table */}
          <div>
            <h3 className="font-bold text-slate-900 text-xs mb-2 uppercase border-b border-slate-300 pb-1">
              Listado Consolidado de Documentos Recibidos ({documents.length})
            </h3>

            <table className="w-full text-left border-collapse text-[10px]">
              <thead>
                <tr className="bg-slate-200 text-slate-900 font-bold border-y border-slate-400">
                  <th className="p-1.5 w-6">N°</th>
                  <th className="p-1.5">N° Documento / Oficio</th>
                  <th className="p-1.5">Procedencia</th>
                  <th className="p-1.5">Subunidad / Servicio</th>
                  <th className="p-1.5">Asunto</th>
                  <th className="p-1.5">Recepción</th>
                  <th className="p-1.5">Límite</th>
                  <th className="p-1.5">Estado</th>
                  <th className="p-1.5">Responsable</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300">
                {documents.map((doc, index) => {
                  const sem = getSemaforoInfo(doc);

                  return (
                    <tr key={doc.id} className="even:bg-slate-50/60">
                      <td className="p-1.5 font-bold text-slate-600">{index + 1}</td>
                      <td className="p-1.5 font-bold text-slate-900">{doc.numeroDoc}</td>
                      <td className="p-1.5 font-medium">{doc.procedencia}</td>
                      <td className="p-1.5 font-medium">
                        <div>{doc.servicio}</div>
                        <div className="text-[9px] text-slate-500">
                          {doc.subUnidades && doc.subUnidades.length > 0
                            ? doc.subUnidades.map((s) => s.replace('Sub Unidad de ', 'S.U. ')).join(', ')
                            : doc.subUnidad.replace('Sub Unidad de ', 'S.U. ')}
                        </div>
                      </td>
                      <td className="p-1.5 max-w-[200px] truncate">{doc.asunto}</td>
                      <td className="p-1.5">{formatDateFormatPE(doc.fechaRecepcion)}</td>
                      <td className="p-1.5 font-semibold">{formatDateFormatPE(doc.plazoRespuesta)}</td>
                      <td className="p-1.5 font-bold">
                        {doc.estado.toUpperCase().replace('_', ' ')} ({sem.label})
                      </td>
                      <td className="p-1.5">{doc.responsable}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Official Signatures Block */}
          <div className="pt-16 grid grid-cols-2 gap-12 text-center text-[11px] text-slate-800">
            <div>
              <div className="border-t border-slate-400 pt-1 font-bold">
                Jefatura de Sub Unidad / Servicio
              </div>
              <div className="text-[10px] text-slate-500">INSNSB San Borja</div>
            </div>
            <div>
              <div className="border-t border-slate-400 pt-1 font-bold">
                Jefatura de la Unidad de Soporte de Diagnóstico y Tratamiento
              </div>
              <div className="text-[10px] text-slate-500">USDT - INSNSB</div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
