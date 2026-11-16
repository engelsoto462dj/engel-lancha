import React, { useState, useEffect } from 'react';
import { X, Ship, Check, AlertCircle, Calendar, DollarSign, Users, Clock, MapPin, Anchor } from 'lucide-react';

const TIPOS_VALIDOS = [
  { id: 'rapido', label: 'Rápido', desc: 'Motores fuera de borda rápidos' },
  { id: 'lancha', label: 'Lancha', desc: 'Embarcación mayor de pasajeros/carga' },
  { id: 'deslizador', label: 'Deslizador', desc: 'Bote liviano para tramos cortos' },
];

const PUERTOS_FRECUENTES = [
  'Puerto Productores',
  'Puerto Henry',
  'Puerto Masusa',
  'Bellavista Nanay',
];

const DESTINOS_FRECUENTES = [
  'Nauta',
  'Requena',
  'Yurimaguas',
  'Santa Rosa',
  'Pucallpa',
  'Caballococha',
  'Mazán',
];

export default function SalidaForm({ isOpen, onClose, onSave, editingSalida }) {
  const [formData, setFormData] = useState({
    empresa: '',
    embarcacion: '',
    tipo: 'rapido',
    destino: '',
    puerto: '',
    fechaHora: '',
    duracionHoras: 2,
    precio: '',
    cupos: 30,
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState('');

  // Sincronizar formulario cuando se pasa una salida a editar
  useEffect(() => {
    if (editingSalida) {
      setFormData({
        empresa: editingSalida.empresa || '',
        embarcacion: editingSalida.embarcacion || '',
        tipo: editingSalida.tipo || 'rapido',
        destino: editingSalida.destino || '',
        puerto: editingSalida.puerto || '',
        fechaHora: editingSalida.fechaHora ? editingSalida.fechaHora.slice(0, 16) : '',
        duracionHoras: editingSalida.duracionHoras || 1,
        precio: editingSalida.precio !== undefined ? editingSalida.precio : '',
        cupos: editingSalida.cupos !== undefined ? editingSalida.cupos : 30,
      });
    } else {
      // Valor inicial por defecto para nueva salida (1 hora en el futuro)
      const now = new Date();
      now.setHours(now.getHours() + 2);
      const isoLocal = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);

      setFormData({
        empresa: '',
        embarcacion: '',
        tipo: 'rapido',
        destino: '',
        puerto: 'Puerto Henry',
        fechaHora: isoLocal,
        duracionHoras: 2,
        precio: '',
        cupos: 30,
      });
    }
    setErrors({});
    setGeneralError('');
  }, [editingSalida, isOpen]);

  if (!isOpen) return null;

  // Validación en frontend antes de enviar
  function validate() {
    const errs = {};
    if (!formData.empresa.trim()) {
      errs.empresa = 'El nombre de la empresa es obligatorio.';
    }
    if (!formData.destino.trim()) {
      errs.destino = 'El destino es obligatorio.';
    }
    if (!formData.puerto.trim()) {
      errs.puerto = 'El puerto de zarpe es obligatorio.';
    }
    if (!formData.fechaHora) {
      errs.fechaHora = 'La fecha y hora son obligatorias.';
    } else {
      const selected = new Date(formData.fechaHora);
      if (Number.isNaN(selected.getTime())) {
        errs.fechaHora = 'Fecha u hora no válida.';
      } else if (!editingSalida) {
        // En creación no debe estar en el pasado
        const now = new Date();
        now.setMinutes(now.getMinutes() - 5);
        if (selected < now) {
          errs.fechaHora = 'La salida no puede programarse en el pasado.';
        }
      }
    }

    const numPrecio = Number(formData.precio);
    if (formData.precio === '' || Number.isNaN(numPrecio) || numPrecio <= 0) {
      errs.precio = 'El precio debe ser un número mayor a 0.';
    }

    const numCupos = Number(formData.cupos);
    if (formData.cupos === '' || Number.isNaN(numCupos) || numCupos < 0) {
      errs.cupos = 'Los cupos deben ser 0 o un número positivo.';
    }

    const numDuracion = Number(formData.duracionHoras);
    if (formData.duracionHoras === '' || Number.isNaN(numDuracion) || numDuracion <= 0) {
      errs.duracionHoras = 'La duración estimada debe ser mayor a 0.';
    }

    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setGeneralError('Por favor revisa los campos señalados antes de guardar.');
      return;
    }

    try {
      setIsSubmitting(true);
      setGeneralError('');

      const payload = {
        empresa: formData.empresa.trim(),
        embarcacion: formData.embarcacion.trim() || 'Sin especificar',
        tipo: formData.tipo,
        destino: formData.destino.trim(),
        puerto: formData.puerto.trim(),
        fechaHora: formData.fechaHora,
        duracionHoras: Number(formData.duracionHoras),
        precio: Number(formData.precio),
        cupos: Number(formData.cupos),
      };

      await onSave(payload, editingSalida ? editingSalida.id : null);
      onClose();
    } catch (err) {
      setGeneralError(err.message || 'Ocurrió un error al guardar la salida fluvial.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 transition-all">
      <div 
        className="w-full max-w-xl bg-white rounded-t-3xl sm:rounded-3xl shadow-apple-modal border border-black/5 overflow-hidden transform transition-all flex flex-col max-h-[92vh]"
        role="dialog"
        aria-modal="true"
      >
        {/* Cabecera del modal */}
        <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 block">
              {editingSalida ? 'Editar Registro' : 'Nueva Programación'}
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              {editingSalida ? 'Modificar salida fluvial' : 'Publicar nueva salida'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center transition-colors"
            aria-label="Cerrar modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mensaje de error general si falló */}
        {generalError && (
          <div className="mx-6 mt-4 p-3 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-start gap-2.5 text-xs text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">No se pudo guardar la salida</p>
              <p>{generalError}</p>
            </div>
          </div>
        )}

        {/* Cuerpo del formulario scrollable */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          {/* Tipo de Embarcación (Pills tipo Apple) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Tipo de embarcación <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {TIPOS_VALIDOS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, tipo: t.id })}
                  className={`p-2.5 rounded-2xl border text-left transition-all ${
                    formData.tipo === t.id
                      ? 'border-blue-600 bg-blue-50/70 text-blue-900 ring-2 ring-blue-500/20'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-semibold text-xs flex items-center justify-between">
                    <span>{t.label}</span>
                    {formData.tipo === t.id && <Check className="w-3.5 h-3.5 text-blue-600" />}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{t.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Empresa y Embarcación */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Empresa o Agencia fluvial <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Ej. Transportes Río Itaya"
                value={formData.empresa}
                onChange={(e) => setFormData({ ...formData, empresa: e.target.value })}
                className={`w-full bg-slate-50 border rounded-2xl px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                  errors.empresa ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                }`}
              />
              {errors.empresa && (
                <p className="text-[11px] text-rose-500 mt-1 font-medium">{errors.empresa}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nombre de embarcación
              </label>
              <input
                type="text"
                placeholder="Ej. Don José II"
                value={formData.embarcacion}
                onChange={(e) => setFormData({ ...formData, embarcacion: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
          </div>

          {/* Destino con Chips rápidos */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Destino fluvial <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Ej. Nauta, Requena, Yurimaguas..."
                value={formData.destino}
                onChange={(e) => setFormData({ ...formData, destino: e.target.value })}
                className={`w-full bg-slate-50 border rounded-2xl pl-10 pr-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                  errors.destino ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                }`}
              />
            </div>
            {errors.destino && (
              <p className="text-[11px] text-rose-500 mt-1 font-medium">{errors.destino}</p>
            )}
            {/* Sugerencias de destinos rápidos */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {DESTINOS_FRECUENTES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setFormData({ ...formData, destino: d })}
                  className="px-2.5 py-0.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-medium transition-colors"
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Puerto de salida */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Puerto de zarpe (Iquitos) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Anchor className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Ej. Puerto Productores, Puerto Henry..."
                value={formData.puerto}
                onChange={(e) => setFormData({ ...formData, puerto: e.target.value })}
                className={`w-full bg-slate-50 border rounded-2xl pl-10 pr-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                  errors.puerto ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                }`}
              />
            </div>
            {errors.puerto && (
              <p className="text-[11px] text-rose-500 mt-1 font-medium">{errors.puerto}</p>
            )}
            {/* Sugerencias de puertos rápidos */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {PUERTOS_FRECUENTES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setFormData({ ...formData, puerto: p })}
                  className="px-2.5 py-0.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-medium transition-colors"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Fecha y Hora de salida */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Fecha y hora de salida <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="datetime-local"
                value={formData.fechaHora}
                onChange={(e) => setFormData({ ...formData, fechaHora: e.target.value })}
                className={`w-full bg-slate-50 border rounded-2xl pl-10 pr-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                  errors.fechaHora ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                }`}
              />
            </div>
            {errors.fechaHora && (
              <p className="text-[11px] text-rose-500 mt-1 font-medium">{errors.fechaHora}</p>
            )}
          </div>

          {/* Precio, Cupos y Duración (3 columnas) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Precio (S/) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <span className="text-xs font-bold text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2">
                  S/
                </span>
                <input
                  type="number"
                  min="1"
                  step="0.5"
                  placeholder="20"
                  value={formData.precio}
                  onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                  className={`w-full bg-slate-50 border rounded-2xl pl-9 pr-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                    errors.precio ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                  }`}
                />
              </div>
              {errors.precio && (
                <p className="text-[11px] text-rose-500 mt-1 font-medium">{errors.precio}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cupos disponibles
              </label>
              <div className="relative">
                <Users className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="number"
                  min="0"
                  placeholder="30"
                  value={formData.cupos}
                  onChange={(e) => setFormData({ ...formData, cupos: e.target.value })}
                  className={`w-full bg-slate-50 border rounded-2xl pl-9 pr-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                    errors.cupos ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                  }`}
                />
              </div>
              {errors.cupos && (
                <p className="text-[11px] text-rose-500 mt-1 font-medium">{errors.cupos}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Duración (horas)
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="number"
                  min="1"
                  placeholder="2"
                  value={formData.duracionHoras}
                  onChange={(e) => setFormData({ ...formData, duracionHoras: e.target.value })}
                  className={`w-full bg-slate-50 border rounded-2xl pl-9 pr-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                    errors.duracionHoras ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                  }`}
                />
              </div>
              {errors.duracionHoras && (
                <p className="text-[11px] text-rose-500 mt-1 font-medium">{errors.duracionHoras}</p>
              )}
            </div>
          </div>

          {/* Botones de acción */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-full text-xs font-semibold text-slate-600 hover:bg-slate-100 active:scale-95 transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-full text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 shadow-sm shadow-blue-500/25 transition-all flex items-center gap-2 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Guardando...</span>
                </>
              ) : (
                <span>{editingSalida ? 'Actualizar Salida' : 'Registrar Salida'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

