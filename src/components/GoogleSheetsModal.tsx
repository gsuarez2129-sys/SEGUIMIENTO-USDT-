import React, { useState } from 'react';
import {
  X,
  FileSpreadsheet,
  Download,
  Copy,
  Check,
  Link as LinkIcon,
  Upload,
  RefreshCw,
  Info
} from 'lucide-react';
import { DocumentoItem, SubUnidad, Servicio } from '../types';
import { copyForGoogleSheets, exportToCSV } from '../utils/exportUtils';

interface GoogleSheetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  documents: DocumentoItem[];
  onImportDocuments: (importedDocs: DocumentoItem[]) => void;
}

export const GoogleSheetsModal: React.FC<GoogleSheetsModalProps> = ({
  isOpen,
  onClose,
  documents,
  onImportDocuments,
}) => {
  if (!isOpen) return null;

  const [copied, setCopied] = useState(false);
  const [sheetsUrl, setSheetsUrl] = useState('');
  const [pastedCsv, setPastedCsv] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const handleCopyTSV = async () => {
    const success = await copyForGoogleSheets(documents);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownloadTemplate = () => {
    const sampleDoc: DocumentoItem = {
      id: 'TEMPLATE-001',
      numeroDoc: 'OFICIO N° 001-2026-INSNSB',
      tipoDocumento: 'OFICIO',
      fechaRecepcion: new Date().toISOString().split('T')[0],
      procedencia: 'Dirección Ejecutiva',
      asunto: 'Asunto de prueba para plantilla Google Sheets',
      subUnidad: 'Sub Unidad de Soporte al Tratamiento',
      servicio: 'Farmacia',
      plazoRespuesta: new Date().toISOString().split('T')[0],
      prioridad: 'media',
      estado: 'recibido',
      responsable: 'Lic. Juan Pérez',
      observaciones: 'Sin observaciones',
    };
    exportToCSV([sampleDoc], 'Plantilla_SCT_USDT_GoogleSheets.csv');
  };

  const handleParsePastedCSV = () => {
    if (!pastedCsv.trim()) return;

    try {
      const lines = pastedCsv.trim().split('\n');
      if (lines.length < 2) {
        setImportStatus('El texto no contiene suficientes filas.');
        return;
      }

      const newDocs: DocumentoItem[] = [];
      const dataRows = lines.slice(1);

      dataRows.forEach((row, idx) => {
        const cols = row.split(/,|\t/).map((c) => c.replace(/^"|"$/g, '').trim());
        if (cols.length >= 5) {
          newDocs.push({
            id: `IMPORT-${Date.now()}-${idx}`,
            numeroDoc: cols[0] || `OFICIO N° ${idx + 100}-2026`,
            tipoDocumento: (cols[1] as any) || 'OFICIO',
            fechaRecepcion: cols[2] || new Date().toISOString().split('T')[0],
            procedencia: cols[3] || 'Área Externa',
            subUnidad: (cols[4] as SubUnidad) || 'Sub Unidad de Soporte al Tratamiento',
            servicio: (cols[5] as Servicio) || 'Farmacia',
            asunto: cols[6] || 'Trámite importado desde Google Sheets',
            plazoRespuesta: cols[7] || new Date().toISOString().split('T')[0],
            estado: 'recibido',
            prioridad: 'media',
            responsable: cols[10] || 'Asignado General',
            observaciones: cols[12] || 'Importado vía Google Sheets',
          });
        }
      });

      if (newDocs.length > 0) {
        onImportDocuments(newDocs);
        setImportStatus(`¡Éxito! Se importaron ${newDocs.length} documentos correctamente.`);
        setPastedCsv('');
      } else {
        setImportStatus('No se pudieron reconocer columnas válidas.');
      }
    } catch (err) {
      setImportStatus('Error al procesar los datos. Verifica el formato.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-emerald-800 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-900 rounded-lg">
              <FileSpreadsheet className="w-5 h-5 text-emerald-200" />
            </div>
            <div>
              <h2 className="text-base font-bold">Conexión e Integración con Google Sheets</h2>
              <p className="text-xs text-emerald-200">Exporta o alimenta la información usando tu hoja de cálculo habitual</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-emerald-200 hover:text-white p-1 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 space-y-6 text-xs">
          
          {/* Section 1: Copy to Clipboard for Google Sheets */}
          <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-bold text-emerald-950 text-sm flex items-center gap-1.5">
                  <Copy className="w-4 h-4 text-emerald-700" />
                  Copiar Datos Actuales para Pegar en Google Sheets
                </h3>
                <p className="text-slate-600 mt-0.5">
                  Copia los {documents.length} documentos filtrados en formato listo para pegar directamente (Ctrl+V) en una hoja de Google Sheets.
                </p>
              </div>
              <button
                onClick={handleCopyTSV}
                className="shrink-0 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? '¡Copiado!' : 'Copiar para Google Sheets'}
              </button>
            </div>
          </div>

          {/* Section 2: Download Template */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-800 text-xs">Descargar Plantilla CSV Oficial</h3>
              <p className="text-slate-500">Formato estandarizado con los campos requeridos por la USDT.</p>
            </div>
            <button
              onClick={handleDownloadTemplate}
              className="px-3.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-lg transition-colors flex items-center gap-1"
            >
              <Download className="w-4 h-4 text-slate-600" />
              Descargar Plantilla
            </button>
          </div>

          {/* Section 3: Paste CSV data from Google Sheets */}
          <div className="space-y-2">
            <label className="block font-bold text-slate-800">
              Pegar Filas de Google Sheets / CSV para Importación Masiva
            </label>
            <textarea
              rows={4}
              value={pastedCsv}
              onChange={(e) => setPastedCsv(e.target.value)}
              placeholder="Copia las celdas de tu hoja de Google Sheets y pégalas aquí..."
              className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-900 font-mono text-[11px] focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            {importStatus && (
              <p className="text-emerald-700 font-semibold text-xs bg-emerald-50 p-2 rounded-md border border-emerald-200">
                {importStatus}
              </p>
            )}
            <div className="flex justify-end">
              <button
                onClick={handleParsePastedCSV}
                disabled={!pastedCsv.trim()}
                className="px-4 py-2 bg-emerald-800 text-white font-bold rounded-lg hover:bg-emerald-900 disabled:opacity-40 transition-colors flex items-center gap-1.5"
              >
                <Upload className="w-4 h-4" />
                Importar Trámites a la Aplicación
              </button>
            </div>
          </div>

          {/* Info footer */}
          <div className="bg-slate-100 p-3 rounded-lg border border-slate-200 text-slate-600 flex items-center gap-2">
            <Info className="w-4 h-4 text-slate-500 shrink-0" />
            <span>
              Toda la información importada o actualizada se sincroniza en tiempo real en tu navegador local para que la USDT mantenga el control riguroso de plazos.
            </span>
          </div>

        </div>

      </div>
    </div>
  );
};
