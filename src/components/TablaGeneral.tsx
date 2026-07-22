import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Filter,
  RefreshCw,
  Edit3,
  Trash2,
  Eye,
  AlertCircle,
  Calendar,
  CheckCircle,
  Clock,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  AlertTriangle,
  History
} from 'lucide-react';
import {
  DocumentoItem,
  FiltrosDocumentos,
  SubUnidad,
  Servicio,
  Estado,
  Prioridad,
  SemaforoEstado,
  SERVICIOS_POR_SUBUNIDAD,
  ESTADOS_CONFIG,
} from '../types';
import { formatDateFormatPE, getSemaforoInfo } from '../utils/dateUtils';

interface TablaGeneralProps {
  documents: DocumentoItem[];
  filtros: FiltrosDocumentos;
  onFiltrosChange: (newFiltros: FiltrosDocumentos) => void;
  onSelectDocument: (doc: DocumentoItem) => void;
  onDeleteDocument: (docId: string) => void;
  onDeleteMultipleDocuments?: (docIds: string[]) => void;
  onExportSelectedExcel: (selectedDocs: DocumentoItem[]) => void;
  userSubUnidadRestricted?: SubUnidad;
}

type SortField = 'numeroDoc' | 'fechaRecepcion' | 'plazoRespuesta' | 'prioridad' | 'estado' | 'subUnidad';
type SortOrder = 'asc' | 'desc';

export const TablaGeneral: React.FC<TablaGeneralProps> = ({
  documents,
  filtros,
  onFiltrosChange,
  onSelectDocument,
  onDeleteDocument,
  onDeleteMultipleDocuments,
  onExportSelectedExcel,
  userSubUnidadRestricted,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [sortField, setSortField] = useState<SortField>('plazoRespuesta');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Filter options
  const subUnidadesList: SubUnidad[] = [
    'Sub Unidad de Soporte al Diagnóstico',
    'Sub Unidad de Soporte al Tratamiento',
    'Sub Unidad de Atención al Servicio del Paciente',
  ];

  const serviciosDisponibles = useMemo(() => {
    if (filtros.subUnidad !== 'TODAS') {
      return SERVICIOS_POR_SUBUNIDAD[filtros.subUnidad as SubUnidad] || [];
    }
    return Object.values(SERVICIOS_POR_SUBUNIDAD).flat();
  }, [filtros.subUnidad]);

  // Handle filter changes
  const handleFilterChange = (key: keyof FiltrosDocumentos, value: any) => {
    const updated = { ...filtros, [key]: value };
    if (key === 'subUnidad' && value !== 'TODAS') {
      // reset servicio if not valid for subunidad
      const validServicios = SERVICIOS_POR_SUBUNIDAD[value as SubUnidad] || [];
      if (filtros.servicio !== 'TODOS' && !validServicios.includes(filtros.servicio as Servicio)) {
        updated.servicio = 'TODOS';
      }
    }
    onFiltrosChange(updated);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    onFiltrosChange({
      busqueda: '',
      subUnidad: userSubUnidadRestricted || 'TODAS',
      servicio: 'TODOS',
      estado: 'TODOS',
      prioridad: 'TODAS',
      semaforo: 'TODOS',
      fechaDesde: '',
      fechaHasta: '',
    });
    setCurrentPage(1);
  };

  // Filtered documents
  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      // Subunidad restriction
      const docSubUnidades = doc.subUnidades && doc.subUnidades.length > 0 ? doc.subUnidades : [doc.subUnidad];

      if (userSubUnidadRestricted && !docSubUnidades.includes(userSubUnidadRestricted)) {
        return false;
      }
      if (filtros.subUnidad !== 'TODAS' && !docSubUnidades.includes(filtros.subUnidad)) {
        return false;
      }
      if (filtros.servicio !== 'TODOS' && doc.servicio !== filtros.servicio) {
        return false;
      }
      if (filtros.estado !== 'TODOS' && doc.estado !== filtros.estado) {
        return false;
      }
      if (filtros.prioridad !== 'TODAS' && doc.prioridad !== filtros.prioridad) {
        return false;
      }

      // Semaforo filter
      if (filtros.semaforo !== 'TODOS') {
        const sem = getSemaforoInfo(doc);
        if (filtros.semaforo === 'ROJO' && sem.tipo !== 'ROJO') return false;
        if (filtros.semaforo === 'AMBAR' && sem.tipo !== 'AMBAR') return false;
        if (filtros.semaforo === 'VERDE' && sem.tipo !== 'VERDE') return false;
        if (
          filtros.semaforo === 'RESPONDIDO_A_TIEMPO' &&
          sem.tipo !== 'RESPONDIDO_A_TIEMPO' &&
          sem.tipo !== 'RESPONDIDO_FORA_PLAZO'
        )
          return false;
      }

      // Date range filter
      if (filtros.fechaDesde && doc.fechaRecepcion < filtros.fechaDesde) {
        return false;
      }
      if (filtros.fechaHasta && doc.fechaRecepcion > filtros.fechaHasta) {
        return false;
      }

      // Text search
      if (filtros.busqueda.trim() !== '') {
        const q = filtros.busqueda.toLowerCase();
        const matchesNum = doc.numeroDoc.toLowerCase().includes(q);
        const matchesAsunto = doc.asunto.toLowerCase().includes(q);
        const matchesProcedencia = doc.procedencia.toLowerCase().includes(q);
        const matchesResponsable = doc.responsable.toLowerCase().includes(q);
        const matchesServicio = doc.servicio.toLowerCase().includes(q);
        return matchesNum || matchesAsunto || matchesProcedencia || matchesResponsable || matchesServicio;
      }

      return true;
    });
  }, [documents, filtros, userSubUnidadRestricted]);

  // Sorting
  const sortedDocuments = useMemo(() => {
    return [...filteredDocuments].sort((a, b) => {
      let valA: any = a[sortField] || '';
      let valB: any = b[sortField] || '';

      if (sortField === 'prioridad') {
        const pOrder = { alta: 3, media: 2, baja: 1 };
        valA = pOrder[a.prioridad] || 0;
        valB = pOrder[b.prioridad] || 0;
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredDocuments, sortField, sortOrder]);

  // Pagination
  const totalPages = Math.ceil(sortedDocuments.length / pageSize) || 1;

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedDocuments = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedDocuments.slice(start, start + pageSize);
  }, [sortedDocuments, currentPage, pageSize]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // Select all checkbox
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(paginatedDocuments.map((d) => d.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((i) => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleExportSelected = () => {
    const selectedDocs = documents.filter((d) => selectedIds.includes(d.id));
    if (selectedDocs.length > 0) {
      onExportSelectedExcel(selectedDocs);
    }
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    if (confirm(`¿Estás seguro de que deseas eliminar los ${selectedIds.length} trámite(s) seleccionado(s)?`)) {
      if (onDeleteMultipleDocuments) {
        onDeleteMultipleDocuments(selectedIds);
      } else {
        selectedIds.forEach((id) => onDeleteDocument(id));
      }
      setSelectedIds([]);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
      
      {/* Search & Advanced Filters Bar */}
      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/50 space-y-3">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          
          {/* Main Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filtros.busqueda}
              onChange={(e) => handleFilterChange('busqueda', e.target.value)}
              placeholder="Buscar por N° Oficio, asunto, procedencia, responsable..."
              className="w-full pl-9 pr-4 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            {filtros.busqueda && (
              <button
                onClick={() => handleFilterChange('busqueda', '')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* Quick Filter Controls */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* SubUnidad Filter */}
            {!userSubUnidadRestricted && (
              <select
                value={filtros.subUnidad}
                onChange={(e) => handleFilterChange('subUnidad', e.target.value)}
                className="bg-white border border-slate-300 rounded-lg py-1.5 px-2.5 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="TODAS">Todas las Sub Unidades</option>
                {subUnidadesList.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            )}

            {/* Servicio Filter */}
            <select
              value={filtros.servicio}
              onChange={(e) => handleFilterChange('servicio', e.target.value)}
              className="bg-white border border-slate-300 rounded-lg py-1.5 px-2.5 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="TODOS">Todos los Servicios</option>
              {serviciosDisponibles.map((serv) => (
                <option key={serv} value={serv}>
                  {serv}
                </option>
              ))}
            </select>

            {/* Estado Filter */}
            <select
              value={filtros.estado}
              onChange={(e) => handleFilterChange('estado', e.target.value)}
              className="bg-white border border-slate-300 rounded-lg py-1.5 px-2.5 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="TODOS">Todos los Estados</option>
              {Object.entries(ESTADOS_CONFIG).map(([key, cfg]) => (
                <option key={key} value={key}>
                  {cfg.label}
                </option>
              ))}
            </select>

            {/* Semaforo Filter */}
            <select
              value={filtros.semaforo}
              onChange={(e) => handleFilterChange('semaforo', e.target.value)}
              className="bg-white border border-slate-300 rounded-lg py-1.5 px-2.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="TODOS">Semaforización: Todos</option>
              <option value="ROJO">🔴 Vencidos (Urgente)</option>
              <option value="AMBAR">🟠 Próximos (≤3 días)</option>
              <option value="VERDE">🟢 En Plazo (&gt;3 días)</option>
              <option value="RESPONDIDO_A_TIEMPO">🔵 Respondidos</option>
            </select>

            {/* Prioridad Filter */}
            <select
              value={filtros.prioridad}
              onChange={(e) => handleFilterChange('prioridad', e.target.value)}
              className="bg-white border border-slate-300 rounded-lg py-1.5 px-2.5 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="TODAS">Prioridad: Todas</option>
              <option value="alta">Alta</option>
              <option value="media">Media</option>
              <option value="baja">Baja</option>
            </select>

            {/* Reset Filters */}
            <button
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1 py-1.5 px-2.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              title="Restablecer todos los filtros"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Limpiar</span>
            </button>
          </div>

        </div>

        {/* Selected Items Bulk Bar */}
        {selectedIds.length > 0 && (
          <div className="bg-blue-50 border border-blue-100 rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-blue-900">
            <span className="font-semibold">
              {selectedIds.length} documento(s) seleccionado(s)
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportSelected}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 transition-colors"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                Exportar Excel
              </button>
              <button
                onClick={handleDeleteSelected}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-600 text-white rounded-md font-medium hover:bg-red-700 transition-colors"
                title="Eliminar documentos seleccionados"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Eliminar Seleccionados
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-50 text-slate-500 font-semibold uppercase sticky top-0 border-b border-slate-200">
            <tr>
              <th className="px-4 py-2.5 w-8">
                <input
                  type="checkbox"
                  checked={
                    paginatedDocuments.length > 0 &&
                    paginatedDocuments.every((d) => selectedIds.includes(d.id))
                  }
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
              </th>
              <th className="px-4 py-2.5 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('numeroDoc')}>
                <div className="flex items-center gap-1">
                  <span>N° Documento</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="px-4 py-2.5">Procedencia</th>
              <th className="px-4 py-2.5 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('subUnidad')}>
                <div className="flex items-center gap-1">
                  <span>Sub Unidad / Servicio</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="px-4 py-2.5 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('plazoRespuesta')}>
                <div className="flex items-center gap-1">
                  <span>Plazo</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="px-4 py-2.5 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('prioridad')}>
                <div className="flex items-center gap-1">
                  <span>Prioridad</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="px-4 py-2.5 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('estado')}>
                <div className="flex items-center gap-1">
                  <span>Estado</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="px-4 py-2.5 text-center">Alerta</th>
              <th className="px-4 py-2.5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginatedDocuments.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-8 text-center text-slate-500">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <AlertCircle className="w-8 h-8 text-slate-300" />
                    <p className="font-semibold text-slate-700 text-sm">No se encontraron documentos</p>
                    <p className="text-xs text-slate-500">Prueba ajustando los filtros de búsqueda o restableciendo la vista.</p>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedDocuments.map((doc) => {
                const semaforo = getSemaforoInfo(doc);
                const isSelected = selectedIds.includes(doc.id);
                const cfgEstado = ESTADOS_CONFIG[doc.estado];

                return (
                  <tr
                    key={doc.id}
                    className={`hover:bg-slate-50/60 transition-colors ${
                      isSelected ? 'bg-blue-50/30' : ''
                    }`}
                  >
                    {/* Checkbox */}
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleSelect(doc.id)}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                    </td>

                    {/* Document Number & Subject */}
                    <td className="px-4 py-3 max-w-xs">
                      <div className="font-medium text-slate-900 flex items-center gap-1.5 flex-wrap">
                        <span>{doc.numeroDoc}</span>
                        {doc.esReproceso && (
                          <span className="bg-red-50 text-red-600 text-[10px] font-semibold px-1.5 py-0.2 rounded border border-red-200">
                            Observado
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate max-w-[220px]" title={doc.asunto}>
                        {doc.asunto}
                      </div>
                    </td>

                    {/* Procedencia */}
                    <td className="px-4 py-3 text-slate-600 font-normal max-w-[150px] truncate">
                      {doc.procedencia}
                    </td>

                    {/* SubUnidad / Servicio */}
                    <td className="px-4 py-3 max-w-[200px]">
                      <div className="font-semibold text-slate-900 text-xs truncate">
                        {doc.servicio}
                      </div>
                      <div
                        className="text-[10px] text-slate-500 truncate"
                        title={
                          doc.subUnidades && doc.subUnidades.length > 0
                            ? doc.subUnidades.join(' | ')
                            : doc.subUnidad
                        }
                      >
                        {doc.subUnidades && doc.subUnidades.length > 0
                          ? doc.subUnidades.map((s) => s.replace('Sub Unidad de ', 'S.U. ')).join(', ')
                          : doc.subUnidad.replace('Sub Unidad de ', 'S.U. ')}
                      </div>
                    </td>

                    {/* Plazo & Date */}
                    <td className="px-4 py-3 text-slate-700 font-medium">
                      {formatDateFormatPE(doc.plazoRespuesta)}
                    </td>

                    {/* Priority */}
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold capitalize ${
                          doc.prioridad === 'alta'
                            ? 'bg-red-100 text-red-700'
                            : doc.prioridad === 'media'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {doc.prioridad}
                      </span>
                    </td>

                    {/* Estado Badge */}
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${
                          doc.estado === 'recibido' ? 'bg-slate-100 text-slate-600' :
                          doc.estado === 'en_analisis' ? 'bg-blue-100 text-blue-700' :
                          doc.estado === 'en_elaboracion' ? 'bg-indigo-100 text-indigo-700' :
                          doc.estado === 'en_visacion' ? 'bg-purple-100 text-purple-700' :
                          doc.estado === 'respondido' ? 'bg-emerald-100 text-emerald-700' :
                          'bg-orange-100 text-orange-700'
                        }`}
                      >
                        {cfgEstado.label}
                      </span>
                    </td>

                    {/* Sleek Circular Status Alert Indicator */}
                    <td className="px-4 py-3 text-center">
                      {semaforo.tipo === 'ROJO' && (
                        <div className="w-3 h-3 bg-red-500 rounded-full mx-auto ring-4 ring-red-100" title="Vencido" />
                      )}
                      {semaforo.tipo === 'AMBAR' && (
                        <div className="w-3 h-3 bg-amber-500 rounded-full mx-auto ring-4 ring-amber-100" title="Próximo a vencer" />
                      )}
                      {semaforo.tipo === 'VERDE' && (
                        <div className="w-3 h-3 bg-emerald-500 rounded-full mx-auto ring-4 ring-emerald-100" title="En plazo" />
                      )}
                      {(semaforo.tipo === 'RESPONDIDO_A_TIEMPO' || semaforo.tipo === 'RESPONDIDO_FORA_PLAZO') && (
                        <div className="w-3 h-3 bg-slate-300 rounded-full mx-auto" title="Respondido" />
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectDocument(doc);
                          }}
                          className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title="Ver detalle / Actualizar Estado"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm(`¿Estás seguro de eliminar el trámite ${doc.numeroDoc}?`)) {
                              onDeleteDocument(doc.id);
                              setSelectedIds((prev) => prev.filter((i) => i !== doc.id));
                            }
                          }}
                          className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Eliminar documento"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <span>Mostrando</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="bg-white border border-slate-300 rounded-md py-1 px-2 text-xs font-semibold focus:outline-none"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
          <span>de <strong>{filteredDocuments.length}</strong> documentos</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="p-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-3 font-semibold text-slate-800">
            Página {currentPage} de {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="p-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  );
};
