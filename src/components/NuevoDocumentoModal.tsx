import React, { useState } from 'react';
import {
  DocumentoItem,
  SubUnidad,
  Servicio,
  Prioridad,
  Estado,
  SERVICIOS_POR_SUBUNIDAD
} from '../types';
import { X, FilePlus, Calendar, User, Building, AlertCircle } from 'lucide-react';

interface NuevoDocumentoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (doc: DocumentoItem) => void;
  defaultSubUnidad?: SubUnidad;
}

export const NuevoDocumentoModal: React.FC<NuevoDocumentoModalProps> = ({
  isOpen,
  onClose,
  onSave,
  defaultSubUnidad,
}) => {
  if (!isOpen) return null;

  const todayStr = new Date().toISOString().split('T')[0];
  
  // Default deadline: +5 days
  const defaultDeadline = new Date();
  defaultDeadline.setDate(defaultDeadline.getDate() + 5);
  const defaultDeadlineStr = defaultDeadline.toISOString().split('T')[0];

  const subUnidadesList: SubUnidad[] = [
    'Sub Unidad de Soporte al Diagnóstico',
    'Sub Unidad de Soporte al Tratamiento',
    'Sub Unidad de Atención al Servicio del Paciente',
  ];

  const [selectedSubUnidades, setSelectedSubUnidades] = useState<SubUnidad[]>(
    defaultSubUnidad ? [defaultSubUnidad] : ['Sub Unidad de Soporte al Diagnóstico']
  );

  const [servicio, setServicio] = useState<Servicio>(
    SERVICIOS_POR_SUBUNIDAD[selectedSubUnidades[0]][0]
  );

  const handleToggleSubUnidad = (sub: SubUnidad) => {
    let updated: SubUnidad[];
    if (selectedSubUnidades.includes(sub)) {
      if (selectedSubUnidades.length === 1) {
        // Must keep at least 1 sub-unit selected
        return;
      }
      updated = selectedSubUnidades.filter((s) => s !== sub);
    } else {
      if (selectedSubUnidades.length >= 3) {
        return; // Max 3
      }
      updated = [...selectedSubUnidades, sub];
    }
    setSelectedSubUnidades(updated);

    // If current selected service is no longer in any selected sub-unit, reset to first available
    const availableServices = updated.flatMap((s) => SERVICIOS_POR_SUBUNIDAD[s] || []);
    if (!availableServices.includes(servicio)) {
      setServicio(availableServices[0] || 'Banco de Sangre');
    }
  };

  const [numeroDoc, setNumeroDoc] = useState('');
  const [tipoDocumento, setTipoDocumento] = useState<'OFICIO' | 'MEMORANDUM' | 'INFORME' | 'SOLICITUD' | 'CARTA' | 'OTRO'>('OFICIO');
  const [fechaRecepcion, setFechaRecepcion] = useState(todayStr);
  const [procedencia, setProcedencia] = useState('');
  const [asunto, setAsunto] = useState('');
  const [plazoRespuesta, setPlazoRespuesta] = useState(defaultDeadlineStr);
  const [prioridad, setPrioridad] = useState<Prioridad>('media');
  const [responsable, setResponsable] = useState('');
  const [observaciones, setObservaciones] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!numeroDoc.trim() || !procedencia.trim() || !asunto.trim() || !responsable.trim()) {
      alert('Por favor completa todos los campos requeridos (*).');
      return;
    }

    if (selectedSubUnidades.length === 0) {
      alert('Debes seleccionar al menos 1 Sub Unidad responsable.');
      return;
    }

    const newDoc: DocumentoItem = {
      id: `DOC-${Date.now()}`,
      numeroDoc: numeroDoc.trim(),
      tipoDocumento,
      fechaRecepcion,
      procedencia: procedencia.trim(),
      asunto: asunto.trim(),
      subUnidad: selectedSubUnidades[0],
      subUnidades: selectedSubUnidades,
      servicio,
      plazoRespuesta,
      prioridad,
      estado: 'recibido',
      responsable: responsable.trim(),
      observaciones: observaciones.trim(),
      esReproceso: false,
      historial: [
        {
          id: `H-${Date.now()}`,
          fecha: todayStr,
          usuario: 'Sistema USDT',
          estadoAnterior: 'recibido',
          estadoNuevo: 'recibido',
          comentario: 'Documento registrado e ingresado al sistema de seguimiento.',
        },
      ],
    };

    onSave(newDoc);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-[#003B70] text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-800 rounded-lg">
              <FilePlus className="w-5 h-5 text-sky-200" />
            </div>
            <div>
              <h2 className="text-base font-bold">Registro de Nuevo Documento / Trámite</h2>
              <p className="text-xs text-blue-200">Ingreso oficial a la Unidad de Soporte de Diagnóstico y Tratamiento</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-blue-200 hover:text-white p-1 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* N° Documento */}
            <div>
              <label className="block font-bold text-slate-800 mb-1">
                N° de Documento / Oficio *
              </label>
              <input
                type="text"
                required
                value={numeroDoc}
                onChange={(e) => setNumeroDoc(e.target.value)}
                placeholder="Ej. OFICIO N° 510-2026-MINSA"
                className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-[#003B70]"
              />
            </div>

            {/* Tipo de Documento */}
            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Tipo de Documento
              </label>
              <select
                value={tipoDocumento}
                onChange={(e) => setTipoDocumento(e.target.value as any)}
                className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#003B70]"
              >
                <option value="OFICIO">OFICIO</option>
                <option value="MEMORANDUM">MEMORANDUM</option>
                <option value="INFORME">INFORME</option>
                <option value="SOLICITUD">SOLICITUD</option>
                <option value="CARTA">CARTA</option>
                <option value="OTRO">OTRO</option>
              </select>
            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Procedencia */}
            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Unidad o Persona de Procedencia *
              </label>
              <input
                type="text"
                required
                value={procedencia}
                onChange={(e) => setProcedencia(e.target.value)}
                placeholder="Ej. Dirección General / SUSALUD / Pediatría"
                className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#003B70]"
              />
            </div>

            {/* Fecha Recepción */}
            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Fecha de Recepción *
              </label>
              <input
                type="date"
                required
                value={fechaRecepcion}
                onChange={(e) => setFechaRecepcion(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#003B70]"
              />
            </div>

          </div>

          {/* Asunto */}
          <div>
            <label className="block font-bold text-slate-800 mb-1">
              Asunto del Documento *
            </label>
            <textarea
              required
              rows={2}
              value={asunto}
              onChange={(e) => setAsunto(e.target.value)}
              placeholder="Escribe una breve síntesis del requerimiento u oficio..."
              className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#003B70]"
            />
          </div>

          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-3">
            
            {/* SubUnidades Responsables (1, 2 o 3) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block font-bold text-slate-800">
                  Sub Unidad(es) Responsable(s) *
                </label>
                <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  {selectedSubUnidades.length} de 3 seleccionadas
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mb-2">
                Puedes seleccionar 1, 2 o 3 sub unidades involucradas en la atención de este documento:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {subUnidadesList.map((sub) => {
                  const isChecked = selectedSubUnidades.includes(sub);
                  return (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => handleToggleSubUnidad(sub)}
                      className={`p-2.5 rounded-lg border text-left transition-all text-xs font-medium flex items-start gap-2 select-none ${
                        isChecked
                          ? 'bg-blue-50 border-blue-500 text-blue-900 ring-1 ring-blue-500 font-semibold shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-100/60'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}} // handled by button click
                        className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 pointer-events-none"
                      />
                      <span className="leading-tight">{sub}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Servicio Específico Organizado por Sub Unidad */}
            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Servicio Específico *
              </label>
              <p className="text-[11px] text-slate-500 mb-1">
                Dividido por las sub unidades seleccionadas:
              </p>
              <select
                value={servicio}
                onChange={(e) => setServicio(e.target.value as Servicio)}
                className="w-full p-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {selectedSubUnidades.map((sub) => (
                  <optgroup key={sub} label={`── ${sub} ──`}>
                    {(SERVICIOS_POR_SUBUNIDAD[sub] || []).map((serv) => (
                      <option key={serv} value={serv}>
                        {serv}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {/* Plazo de Respuesta */}
            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Plazo Límite de Respuesta *
              </label>
              <input
                type="date"
                required
                value={plazoRespuesta}
                onChange={(e) => setPlazoRespuesta(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-[#003B70]"
              />
            </div>

            {/* Prioridad */}
            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Prioridad *
              </label>
              <select
                value={prioridad}
                onChange={(e) => setPrioridad(e.target.value as Prioridad)}
                className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-[#003B70]"
              >
                <option value="alta">ALTA (Urgente)</option>
                <option value="media">MEDIA (Estándar)</option>
                <option value="baja">BAJA (Rutina)</option>
              </select>
            </div>

            {/* Responsable Asignado */}
            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Responsable Asignado *
              </label>
              <input
                type="text"
                required
                value={responsable}
                onChange={(e) => setResponsable(e.target.value)}
                placeholder="Ej. Dr. Carlos Gutiérrez"
                className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#003B70]"
              />
            </div>

          </div>

          {/* Observaciones */}
          <div>
            <label className="block font-bold text-slate-800 mb-1">
              Observaciones Iniciales
            </label>
            <input
              type="text"
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              placeholder="Instrucciones especiales o notas de derivación..."
              className="w-full p-2 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#003B70]"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2">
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
              Guardar y Registrar Trámite
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
