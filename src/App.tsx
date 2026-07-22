import React, { useState, useEffect, useMemo } from 'react';
import {
  DocumentoItem,
  UserContext,
  FiltrosDocumentos,
  SubUnidad,
  Estado
} from './types';
import { generateInitialDocuments } from './data/mockDocuments';
import { exportToExcel } from './utils/exportUtils';
import { Header } from './components/Header';
import { StatsSummary } from './components/StatsSummary';
import { TablaGeneral } from './components/TablaGeneral';
import { KanbanBoard } from './components/KanbanBoard';
import { DashboardKPIs } from './components/DashboardKPIs';
import { NuevoDocumentoModal } from './components/NuevoDocumentoModal';
import { ActualizarEstadoModal } from './components/ActualizarEstadoModal';
import { GoogleSheetsModal } from './components/GoogleSheetsModal';
import { ReporteImpresion } from './components/ReporteImpresion';
import {
  Table2,
  Kanban,
  BarChart3,
  FileSpreadsheet,
  CheckCircle2,
  Info,
  Building2,
  AlertTriangle
} from 'lucide-react';

const LOCAL_STORAGE_KEY = 'INSNSB_USDT_DOCUMENTS_V1';

export default function App() {
  // 1. Documents state initialized from localStorage or mock sample data
  const [documents, setDocuments] = useState<DocumentoItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Error loading documents from localStorage', e);
    }
    return generateInitialDocuments();
  });

  // Save documents to localStorage whenever updated
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(documents));
    } catch (e) {
      console.error('Error saving documents to localStorage', e);
    }
  }, [documents]);

  // 2. User Context (Role & Subunidad assignment)
  const [userContext, setUserContext] = useState<UserContext>({
    role: 'ADMIN',
    nombre: 'Dra. Carmen Rosa - Jefatura USDT',
    cargo: 'Jefa de la Unidad de Soporte de Diagnóstico y Tratamiento',
  });

  // 3. View mode: 'tabla' | 'kanban' | 'kpis'
  const [activeTab, setActiveTab] = useState<'tabla' | 'kanban' | 'kpis'>('tabla');

  // 4. Global Filters
  const [filtros, setFiltros] = useState<FiltrosDocumentos>({
    busqueda: '',
    subUnidad: 'TODAS',
    servicio: 'TODOS',
    estado: 'TODOS',
    prioridad: 'TODAS',
    semaforo: 'TODOS',
    fechaDesde: '',
    fechaHasta: '',
  });

  // Modals state
  const [isNuevoModalOpen, setIsNuevoModalOpen] = useState(false);
  const [selectedDocForUpdate, setSelectedDocForUpdate] = useState<DocumentoItem | null>(null);
  const [isSheetsModalOpen, setIsSheetsModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Subunidad restriction depending on role
  const restrictedSubUnidad = userContext.role === 'JEFE_SUBUNIDAD' ? userContext.subUnidadAsignada : undefined;

  // Filtered documents list
  const activeFilteredDocs = useMemo(() => {
    return documents.filter((doc) => {
      if (restrictedSubUnidad && doc.subUnidad !== restrictedSubUnidad) return false;
      if (filtros.subUnidad !== 'TODAS' && doc.subUnidad !== filtros.subUnidad) return false;
      if (filtros.servicio !== 'TODOS' && doc.servicio !== filtros.servicio) return false;
      if (filtros.estado !== 'TODOS' && doc.estado !== filtros.estado) return false;
      if (filtros.prioridad !== 'TODAS' && doc.prioridad !== filtros.prioridad) return false;
      return true;
    });
  }, [documents, restrictedSubUnidad, filtros]);

  // Document Handlers
  const handleCreateDocument = (newDoc: DocumentoItem) => {
    setDocuments((prev) => [newDoc, ...prev]);
    showToast(`Trámite ${newDoc.numeroDoc} registrado exitosamente.`);
  };

  const handleUpdateDocument = (updatedDoc: DocumentoItem) => {
    setDocuments((prev) => prev.map((d) => (d.id === updatedDoc.id ? updatedDoc : d)));
    showToast(`Trámite ${updatedDoc.numeroDoc} actualizado correctamente.`);
  };

  const handleDeleteDocument = (docId: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
    showToast('Documento eliminado.');
  };

  const handleDeleteMultipleDocuments = (docIds: string[]) => {
    setDocuments((prev) => prev.filter((d) => !docIds.includes(d.id)));
    showToast(`${docIds.length} documento(s) eliminado(s) correctamente.`);
  };

  const handleQuickStatusChange = (docId: string, newEstado: Estado) => {
    setDocuments((prev) =>
      prev.map((doc) => {
        if (doc.id === docId) {
          const todayStr = new Date().toISOString().split('T')[0];
          const newHist = [...(doc.historial || [])];
          newHist.unshift({
            id: `H-${Date.now()}`,
            fecha: todayStr,
            usuario: userContext.nombre,
            estadoAnterior: doc.estado,
            estadoNuevo: newEstado,
            comentario: `Cambio de estado rápido a ${newEstado}`,
          });

          return {
            ...doc,
            estado: newEstado,
            fechaRespuesta: newEstado === 'respondido' ? todayStr : doc.fechaRespuesta,
            esReproceso: newEstado === 'observado' ? true : doc.esReproceso,
            historial: newHist,
          };
        }
        return doc;
      })
    );
    showToast('Estado de trámite actualizado.');
  };

  const handleImportDocuments = (importedDocs: DocumentoItem[]) => {
    setDocuments((prev) => [...importedDocs, ...prev]);
    showToast(`Se importaron ${importedDocs.length} documentos.`);
  };

  const handleExportFullExcel = () => {
    exportToExcel(activeFilteredDocs, 'INSNSB_USDT_Seguimiento_Documental.xlsx');
    showToast('Reporte Excel generado correctamente.');
  };

  const handleResetToSampleData = () => {
    if (confirm('¿Restablecer los datos de ejemplo del sistema USDT? Esto reemplazará los cambios actuales.')) {
      const initial = generateInitialDocuments();
      setDocuments(initial);
      showToast('Datos de ejemplo restablecidos.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl border border-slate-800 flex items-center gap-2 text-xs font-semibold animate-in slide-in-from-bottom-5 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Institutional Top Header */}
      <Header
        userContext={userContext}
        onUserContextChange={setUserContext}
        onOpenNuevoModal={() => setIsNuevoModalOpen(true)}
        onOpenSheetsModal={() => setIsSheetsModalOpen(true)}
        onExportExcel={handleExportFullExcel}
        onOpenPrintReport={() => setIsPrintModalOpen(true)}
        totalDocs={documents.length}
        vencidosCount={0}
        proximosCount={0}
      />

      {/* Main App Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* KPI Summary Cards */}
        <StatsSummary
          documents={documents}
          activeSemaforoFilter={filtros.semaforo}
          onFilterSemaforo={(sem) => setFiltros({ ...filtros, semaforo: sem as any })}
        />

        {/* View Tabs Bar & Reset Button */}
        <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm mb-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg w-full sm:w-auto">
            <button
              onClick={() => setActiveTab('tabla')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md font-medium text-xs transition-all ${
                activeTab === 'tabla'
                  ? 'bg-white text-blue-600 shadow-xs border border-slate-200 font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Table2 className="w-4 h-4" />
              <span>Tabla General</span>
            </button>

            <button
              onClick={() => setActiveTab('kanban')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md font-medium text-xs transition-all ${
                activeTab === 'kanban'
                  ? 'bg-white text-blue-600 shadow-xs border border-slate-200 font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Kanban className="w-4 h-4" />
              <span>Vista Kanban</span>
            </button>

            <button
              onClick={() => setActiveTab('kpis')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md font-medium text-xs transition-all ${
                activeTab === 'kpis'
                  ? 'bg-white text-blue-600 shadow-xs border border-slate-200 font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Reportes KPI</span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={handleResetToSampleData}
              className="text-slate-500 hover:text-slate-800 text-[11px] font-medium underline px-2"
            >
              Restablecer Datos de Ejemplo
            </button>
          </div>

        </div>

        {/* Tab Views */}
        {activeTab === 'tabla' && (
          <TablaGeneral
            documents={documents}
            filtros={filtros}
            onFiltrosChange={setFiltros}
            onSelectDocument={setSelectedDocForUpdate}
            onDeleteDocument={handleDeleteDocument}
            onDeleteMultipleDocuments={handleDeleteMultipleDocuments}
            onExportSelectedExcel={(selected) => exportToExcel(selected, 'Tramites_Seleccionados_USDT.xlsx')}
            userSubUnidadRestricted={restrictedSubUnidad}
          />
        )}

        {activeTab === 'kanban' && (
          <KanbanBoard
            documents={documents}
            filtros={filtros}
            onSelectDocument={setSelectedDocForUpdate}
            onDeleteDocument={handleDeleteDocument}
            onQuickStatusChange={handleQuickStatusChange}
            userSubUnidadRestricted={restrictedSubUnidad}
          />
        )}

        {activeTab === 'kpis' && (
          <DashboardKPIs
            documents={documents}
            userSubUnidadRestricted={restrictedSubUnidad}
          />
        )}

      </main>

      {/* Footer matching Sleek theme */}
      <footer className="h-10 bg-white border-t border-slate-200 flex items-center px-6 text-[10px] text-slate-400 justify-between shrink-0 mt-auto font-medium">
        <div>© {new Date().getFullYear()} Instituto Nacional de Salud del Niño San Borja - USDT</div>
        <div className="flex gap-4 items-center">
          <span>Conexión: Google Sheets API v4</span>
          <span className="flex items-center gap-1.5 text-emerald-600 font-medium">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
            Sistema Sincronizado
          </span>
        </div>
      </footer>

      {/* Modals */}
      <NuevoDocumentoModal
        isOpen={isNuevoModalOpen}
        onClose={() => setIsNuevoModalOpen(false)}
        onSave={handleCreateDocument}
        defaultSubUnidad={restrictedSubUnidad}
      />

      <ActualizarEstadoModal
        document={selectedDocForUpdate}
        isOpen={!!selectedDocForUpdate}
        onClose={() => setSelectedDocForUpdate(null)}
        onUpdate={handleUpdateDocument}
        onDelete={handleDeleteDocument}
        currentUserRoleName={userContext.nombre}
      />

      <GoogleSheetsModal
        isOpen={isSheetsModalOpen}
        onClose={() => setIsSheetsModalOpen(false)}
        documents={activeFilteredDocs}
        onImportDocuments={handleImportDocuments}
      />

      <ReporteImpresion
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        documents={activeFilteredDocs}
        subUnidadFiltro={filtros.subUnidad}
      />

    </div>
  );
}
