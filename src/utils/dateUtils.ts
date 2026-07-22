import { DocumentoItem, SemaforoInfo } from '../types';

/**
 * Calculates calendar days difference between target date and current/reference date
 */
export function calculateDaysRemaining(targetDateStr: string, referenceDateStr?: string): number {
  if (!targetDateStr) return 0;
  
  const target = new Date(targetDateStr + 'T00:00:00');
  const ref = referenceDateStr ? new Date(referenceDateStr + 'T00:00:00') : new Date();
  
  // Clear time components for accurate day comparison
  target.setHours(0, 0, 0, 0);
  ref.setHours(0, 0, 0, 0);
  
  const diffTime = target.getTime() - ref.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
}

/**
 * Determines semaphorization status for a document item
 */
export function getSemaforoInfo(doc: DocumentoItem, referenceDateStr?: string): SemaforoInfo {
  if (doc.estado === 'respondido') {
    if (doc.fechaRespuesta && doc.fechaRespuesta > doc.plazoRespuesta) {
      return {
        tipo: 'RESPONDIDO_FORA_PLAZO',
        diasRestantes: 0,
        label: 'Respondido (Fuera de Plazo)',
        bgClass: 'bg-slate-100 text-slate-700',
        textClass: 'text-slate-700',
        borderClass: 'border-slate-300',
        badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
      };
    }
    return {
      tipo: 'RESPONDIDO_A_TIEMPO',
      diasRestantes: 0,
      label: 'Respondido (A Tiempo)',
      bgClass: 'bg-emerald-50 text-emerald-800',
      textClass: 'text-emerald-800',
      borderClass: 'border-emerald-300',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    };
  }

  const daysLeft = calculateDaysRemaining(doc.plazoRespuesta, referenceDateStr);

  if (daysLeft < 0) {
    const daysOverdue = Math.abs(daysLeft);
    return {
      tipo: 'ROJO',
      diasRestantes: daysLeft,
      label: `Vencido (${daysOverdue} d. atraso)`,
      bgClass: 'bg-red-50 text-red-700',
      textClass: 'text-red-700 font-bold',
      borderClass: 'border-red-400',
      badgeClass: 'bg-red-100 text-red-800 border-red-300 shadow-xs animate-pulse',
    };
  }

  if (daysLeft <= 3) {
    return {
      tipo: 'AMBAR',
      diasRestantes: daysLeft,
      label: daysLeft === 0 ? 'Vence Hoy' : `Próximo (${daysLeft} d. restantes)`,
      bgClass: 'bg-amber-50 text-amber-800',
      textClass: 'text-amber-800 font-semibold',
      borderClass: 'border-amber-400',
      badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    };
  }

  return {
    tipo: 'VERDE',
    diasRestantes: daysLeft,
    label: `En Plazo (${daysLeft} d. restantes)`,
    bgClass: 'bg-emerald-50 text-emerald-800',
    textClass: 'text-emerald-800',
    borderClass: 'border-emerald-300',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
}

/**
 * Formats YYYY-MM-DD string into DD/MM/YYYY for Peru institutional standards
 */
export function formatDateFormatPE(dateStr?: string): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

/**
 * Calculates turnaround time in days between reception and response
 */
export function calculateTurnaroundDays(fechaRecepcion: string, fechaRespuesta?: string): number {
  if (!fechaRecepcion) return 0;
  const start = new Date(fechaRecepcion + 'T00:00:00');
  const end = fechaRespuesta ? new Date(fechaRespuesta + 'T00:00:00') : new Date();
  
  start.setHours(0,0,0,0);
  end.setHours(0,0,0,0);
  
  const diffTime = end.getTime() - start.getTime();
  const days = Math.max(0, Math.round(diffTime / (1000 * 60 * 60 * 24)));
  return days;
}

/**
 * Calculates current document age in days since reception
 */
export function getAgeDays(fechaRecepcion: string): number {
  return calculateTurnaroundDays(fechaRecepcion);
}
