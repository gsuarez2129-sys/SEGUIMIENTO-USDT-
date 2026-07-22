export type SubUnidad =
  | 'Sub Unidad de Soporte al Diagnóstico'
  | 'Sub Unidad de Soporte al Tratamiento'
  | 'Sub Unidad de Atención al Servicio del Paciente';

export type ServicioSoporteDiagnostico =
  | 'Banco de Sangre'
  | 'Genética'
  | 'Anatomía Patológica'
  | 'Patología Clínica'
  | 'Diagnóstico por Imágenes';

export type ServicioSoporteTratamiento =
  | 'Nutrición'
  | 'Farmacia';

export type ServicioAtencionPaciente =
  | 'Admisión'
  | 'Telesalud'
  | 'Referencia y Contrarreferencia'
  | 'Trabajo Social';

export type Servicio =
  | ServicioSoporteDiagnostico
  | ServicioSoporteTratamiento
  | ServicioAtencionPaciente;

export type Prioridad = 'alta' | 'media' | 'baja';

export type Estado =
  | 'recibido'
  | 'en_analisis'
  | 'en_elaboracion'
  | 'en_visacion'
  | 'respondido'
  | 'observado';

export interface HistorialCambio {
  id: string;
  fecha: string;
  usuario: string;
  estadoAnterior: Estado;
  estadoNuevo: Estado;
  comentario: string;
}

export interface DocumentoItem {
  id: string;
  numeroDoc: string; // e.g. "OFICIO N° 452-2026-MINSA"
  fechaRecepcion: string; // YYYY-MM-DD
  procedencia: string; // e.g. "Dirección General INSNSB", "SUSALUD", "MINSA"
  asunto: string;
  subUnidad: SubUnidad; // Primary / main sub-unit
  subUnidades?: SubUnidad[]; // Array of 1, 2, or 3 assigned sub-units
  servicio: Servicio;
  plazoRespuesta: string; // YYYY-MM-DD (fecha límite)
  prioridad: Prioridad;
  estado: Estado;
  fechaRespuesta?: string; // YYYY-MM-DD (si aplica)
  responsable: string;
  observaciones: string;
  esReproceso?: boolean;
  historial?: HistorialCambio[];
  tipoDocumento?: 'OFICIO' | 'MEMORANDUM' | 'INFORME' | 'SOLICITUD' | 'CARTA' | 'OTRO';
}

export type Role = 'ADMIN' | 'JEFE_SUBUNIDAD';

export interface UserContext {
  role: Role;
  nombre: string;
  cargo: string;
  subUnidadAsignada?: SubUnidad;
  servicioAsignado?: Servicio;
}

export type SemaforoEstado = 'VERDE' | 'AMBAR' | 'ROJO' | 'RESPONDIDO_A_TIEMPO' | 'RESPONDIDO_FORA_PLAZO';

export interface SemaforoInfo {
  tipo: SemaforoEstado;
  diasRestantes: number;
  label: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  badgeClass: string;
}

export interface FiltrosDocumentos {
  busqueda: string;
  subUnidad: SubUnidad | 'TODAS';
  servicio: Servicio | 'TODOS';
  estado: Estado | 'TODOS';
  prioridad: Prioridad | 'TODAS';
  semaforo: SemaforoEstado | 'TODOS';
  fechaDesde: string;
  fechaHasta: string;
}

export const SERVICIOS_POR_SUBUNIDAD: Record<SubUnidad, Servicio[]> = {
  'Sub Unidad de Soporte al Diagnóstico': [
    'Banco de Sangre',
    'Genética',
    'Anatomía Patológica',
    'Patología Clínica',
    'Diagnóstico por Imágenes',
  ],
  'Sub Unidad de Soporte al Tratamiento': [
    'Nutrición',
    'Farmacia',
  ],
  'Sub Unidad de Atención al Servicio del Paciente': [
    'Admisión',
    'Telesalud',
    'Referencia y Contrarreferencia',
    'Trabajo Social',
  ],
};

export const ESTADOS_CONFIG: Record<Estado, { label: string; colorClass: string; badgeClass: string; description: string }> = {
  recibido: {
    label: 'Recibido',
    colorClass: 'bg-slate-100 text-slate-800 border-slate-300',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    description: 'Documento registrado ingresado a la unidad.',
  },
  en_analisis: {
    label: 'En Análisis',
    colorClass: 'bg-sky-100 text-sky-800 border-sky-300',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    description: 'En revisión técnica por el responsable asignado.',
  },
  en_elaboracion: {
    label: 'En Elaboración',
    colorClass: 'bg-indigo-100 text-indigo-800 border-indigo-300',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    description: 'Redactando el informe u oficio de respuesta.',
  },
  en_visacion: {
    label: 'En Visación',
    colorClass: 'bg-purple-100 text-purple-800 border-purple-300',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
    description: 'En revisión de la Jefatura para firma o aprobación.',
  },
  respondido: {
    label: 'Respondido',
    colorClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    description: 'Trámite concluido con documento emitido.',
  },
  observado: {
    label: 'Observado',
    colorClass: 'bg-rose-100 text-rose-800 border-rose-300',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    description: 'Devuelto con observaciones para subsanación.',
  },
};
