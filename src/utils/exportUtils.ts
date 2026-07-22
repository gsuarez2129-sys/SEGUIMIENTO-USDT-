import * as XLSX from 'xlsx';
import { DocumentoItem } from '../types';
import { formatDateFormatPE, getSemaforoInfo } from './dateUtils';

/**
 * Generates and downloads an Excel file (.xlsx) with filtered document data
 */
export function exportToExcel(documents: DocumentoItem[], filename = 'INSNSB_USDT_Seguimiento_Documental.xlsx') {
  const excelData = documents.map((doc, index) => {
    const semaforo = getSemaforoInfo(doc);
    return {
      'N°': index + 1,
      'N° Documento/Oficio': doc.numeroDoc,
      'Tipo Doc.': doc.tipoDocumento || 'OFICIO',
      'Fecha Recepción': formatDateFormatPE(doc.fechaRecepcion),
      'Procedencia': doc.procedencia,
      'Sub Unidad Responsable': doc.subUnidades && doc.subUnidades.length > 0 ? doc.subUnidades.join(' / ') : doc.subUnidad,
      'Servicio Específico': doc.servicio,
      'Asunto': doc.asunto,
      'Plazo Respuesta (Límite)': formatDateFormatPE(doc.plazoRespuesta),
      'Estado Actual': doc.estado.toUpperCase().replace('_', ' '),
      'Semaforización': semaforo.label,
      'Días Restantes': semaforo.diasRestantes,
      'Prioridad': doc.prioridad.toUpperCase(),
      'Responsable Asignado': doc.responsable,
      'Fecha Respuesta Final': doc.fechaRespuesta ? formatDateFormatPE(doc.fechaRespuesta) : '-',
      'Observaciones': doc.observaciones || '-',
      'Reproceso/Observado': doc.esReproceso ? 'SÍ' : 'NO',
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(excelData);

  // Auto-fit column widths
  const colWidths = [
    { wch: 5 },  // N°
    { wch: 30 }, // N° Documento
    { wch: 12 }, // Tipo
    { wch: 15 }, // Fecha Recep
    { wch: 30 }, // Procedencia
    { wch: 38 }, // Subunidad
    { wch: 30 }, // Servicio
    { wch: 45 }, // Asunto
    { wch: 15 }, // Plazo
    { wch: 18 }, // Estado
    { wch: 22 }, // Semaforo
    { wch: 14 }, // Dias rest
    { wch: 10 }, // Prioridad
    { wch: 28 }, // Responsable
    { wch: 15 }, // Fecha Resp
    { wch: 40 }, // Obs
    { wch: 12 }, // Reproceso
  ];
  worksheet['!cols'] = colWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Tramites USDT');

  // Add metadata sheet
  const metaData = [
    { Parámetro: 'Institución', Valor: 'Instituto Nacional de Salud del Niño San Borja (INSNSB)' },
    { Parámetro: 'Unidad', Valor: 'Unidad de Soporte de Diagnóstico y Tratamiento (USDT)' },
    { Parámetro: 'Fecha de Reporte', Valor: new Date().toLocaleString('es-PE') },
    { Parámetro: 'Total de Documentos Exportados', Valor: documents.length },
  ];
  const metaSheet = XLSX.utils.json_to_sheet(metaData);
  XLSX.utils.book_append_sheet(workbook, metaSheet, 'Información del Reporte');

  XLSX.writeFile(workbook, filename);
}

/**
 * Generates and downloads a CSV file optimized for Google Sheets or Excel
 */
export function exportToCSV(documents: DocumentoItem[], filename = 'INSNSB_USDT_Tramites.csv') {
  const headers = [
    'N° Documento',
    'Tipo',
    'Fecha Recepcion',
    'Procedencia',
    'Sub Unidad',
    'Servicio',
    'Asunto',
    'Plazo Respuesta',
    'Estado',
    'Prioridad',
    'Responsable',
    'Fecha Respuesta',
    'Observaciones',
  ];

  const rows = documents.map((doc) => [
    `"${doc.numeroDoc.replace(/"/g, '""')}"`,
    `"${(doc.tipoDocumento || 'OFICIO').replace(/"/g, '""')}"`,
    `"${formatDateFormatPE(doc.fechaRecepcion)}"`,
    `"${doc.procedencia.replace(/"/g, '""')}"`,
    `"${(doc.subUnidades && doc.subUnidades.length > 0 ? doc.subUnidades.join(' / ') : doc.subUnidad).replace(/"/g, '""')}"`,
    `"${doc.servicio.replace(/"/g, '""')}"`,
    `"${doc.asunto.replace(/"/g, '""')}"`,
    `"${formatDateFormatPE(doc.plazoRespuesta)}"`,
    `"${doc.estado}"`,
    `"${doc.prioridad}"`,
    `"${doc.responsable.replace(/"/g, '""')}"`,
    `"${doc.fechaRespuesta ? formatDateFormatPE(doc.fechaRespuesta) : ''}"`,
    `"${(doc.observaciones || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Copies formatted tabular data to clipboard for easy pasting into Google Sheets
 */
export async function copyForGoogleSheets(documents: DocumentoItem[]): Promise<boolean> {
  try {
    const tsvRows = documents.map((doc) => [
      doc.numeroDoc,
      doc.tipoDocumento || 'OFICIO',
      formatDateFormatPE(doc.fechaRecepcion),
      doc.procedencia,
      doc.subUnidades && doc.subUnidades.length > 0 ? doc.subUnidades.join(' / ') : doc.subUnidad,
      doc.servicio,
      doc.asunto,
      formatDateFormatPE(doc.plazoRespuesta),
      doc.estado,
      doc.prioridad,
      doc.responsable,
      doc.fechaRespuesta ? formatDateFormatPE(doc.fechaRespuesta) : '',
      doc.observaciones || '',
    ].join('\t')).join('\n');

    const headers = [
      'N° Documento', 'Tipo', 'Fecha Recepción', 'Procedencia',
      'Sub Unidad', 'Servicio', 'Asunto', 'Plazo Limite',
      'Estado', 'Prioridad', 'Responsable', 'Fecha Respuesta', 'Observaciones'
    ].join('\t');

    await navigator.clipboard.writeText(`${headers}\n${tsvRows}`);
    return true;
  } catch (err) {
    console.error('Failed to copy to clipboard', err);
    return false;
  }
}
