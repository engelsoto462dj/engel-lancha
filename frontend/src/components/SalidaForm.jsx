import React, { useState, useEffect } from 'react';
import { X, Check, AlertCircle, Calendar, MapPin, Anchor, Clock, Users, Building2 } from 'lucide-react';

const TIPOS_VALIDOS = [
  { id: 'rapido', label: 'Rápido', desc: 'Motores fuera de borda veloces' },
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

export default function SalidaForm({ isOpen, onClose, onSave, editingSalida, empresas = [] }) {
  const [formData, setFormData] = useState({
    empresaId: '',
    empresa: '',
    embarcacion: '',
    tipo: 'rapido',
    destino: '',
    puerto: '',
    fechaHora: '',
    duracionHoras: 2,
    precio: '',
    cupos: 30,
    estado: 'programada',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState('');

  // Sincronizar formulario
  useEffect(() => {
    if (editingSalida) {
      setFormData({
        empresaId: editingSalida.empresaId || '',
        empresa: editingSalida.empresa || '',
        embarcacion: editingSalida.embarcacion || '',
        tipo: editingSalida.tipo || 'rapido',
        destino: editingSalida.destino || '',
        puerto: editingSalida.puerto || '',
        fechaHora: editingSalida.fechaHora ? editingSalida.fechaHora.slice(0, 16) : '',
        duracionHoras: editingSalida.duracionHoras || 2,
        precio: editingSalida.precio !== undefined ? editingSalida.precio : '',
        cupos: editingSalida.cupos !== undefined ? editingSalida.cupos : 30,
        estado: editingSalida.estado || 'programada',
      });
    } else {
      const now = new Date();
      now.setHours(now.getHours() + 3);
      const isoLocal = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);

      const primeraEmpresa = empresas && empresas.length > 0 ? empresas[0] : null;

      setFormData({
        empresaId: primeraEmpresa ? primeraEmpresa.id : '',
        empresa: primeraEmpresa ? primeraEmpresa.razonSocial : '',
        embarcacion: '',
        tipo: 'rapido',
        destino: '',
        puerto: primeraEmpresa ? primeraEmpresa.puertoBase : 'Puerto Henry',
        fechaHora: isoLocal,
        duracionHoras: 2,
        precio: '',
        cupos: 30,
        estado: 'programada',
      });
    }
    setErrors({});
    setGeneralError('');
  }, [editingSalida, isOpen, empresas]);

  if (!isOpen) return null;

  function handleSelectEmpresa(e) {
    const selectedId = e.target.value;
    if (!selectedId) {
      setFormData((prev) => ({ ...prev, empresaId: '', empresa: '' }));
      return;
    }
    const emp = empresas.find((item) => String(item.id) === String(selectedId));
    if (emp) {
      setFormData((prev) => ({
        ...prev,
        empresaId: emp.id,
        empresa: emp.razonSocial,
        puerto: prev.puerto || emp.puertoBase,
      }));
    }
  }

  function validate() {
    const errs = {};
    if (!formData.empresa.trim()) {
      errs.empresa = 'Debe seleccionar o ingresar la empresa fluvial.';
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
      setGeneralError('Por favor revisa los campos requeridos antes de guardar.');
      return;
    }

    try {
      setIsSubmitting(true);
      setGeneralError('');

      const payload = {
        empresaId: formData.empresaId ? Number(formData.empresaId) : null,
        empresa: formData.empresa.trim(),
        embarcacion: formData.embarcacion.trim() || 'Sin nombre',
        tipo: formData.tipo,
        destino: formData.destino.trim(),
        puerto: formData.puerto.trim(),
        fechaHora: formData.fechaHora,
        duracionHoras: Number(formData.duracionHoras),
        precio: Number(formData.precio),
        cupos: Number(formData.cupos),
        estado: formData.estado || 'programada',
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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 dark:bg-black/60 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 transition-all">
      <div
        className="w-full max-w-xl bg-white dark:bg-zinc-900 rounded-t-3xl sm:rounded-3xl shadow-apple-modal border border-black/5 dark:border-white/10 overflow-hidden flex flex-col max-h-[92vh]"
        role="dialog"
        aria-modal="true"
      >
        {/* Cabecera */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between bg-slate-50/50 dark:bg-zinc-800/40">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block">
              {editingSalida ? 'Editar Itinerario' : 'Nueva Programación'}
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {editingSalida ? 'Modificar salida fluvial' : 'Publicar nueva salida'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors"
            aria-label="Cerrar modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Error general */}
        {generalError && (
          <div className="mx-6 mt-4 p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">No se pudo guardar la salida</p>
              <p>{generalError}</p>
            </div>
          </div>
        )}

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          {/* Tipo de Embarcación */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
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
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-900/30 text-blue-900 dark:text-blue-300 ring-2 ring-blue-500/20'
                      : 'border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-750'
                  }`}
                >
                  <div className="font-semibold text-xs flex items-center justify-between">
                    <span>{t.label}</span>
                    {formData.tipo === t.id && <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />}
                  </div>
                  <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-0.5 line-clamp-1">{t.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Empresa: Requisito PDF: "el formulario de salida elige la empresa desde un select" */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
              Empresa Fluvial <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={formData.empresaId || ''}
                onChange={handleSelectEmpresa}
                className={`w-full bg-slate-50 dark:bg-zinc-800 border rounded-2xl pl-10 pr-9 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer ${
                  errors.empresa ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 dark:border-zinc-700'
                }`}
              >
                <option value="">Selecciona una empresa registrada...</option>
                {empresas.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.razonSocial} (RUC: {emp.ruc})
                  </option>
                ))}
              </select>
            </div>
            {errors.empresa && <p className="text-[11px] text-rose-500 mt-1 font-medium">{errors.empresa}</p>}
          </div>

          {/* Nombre de embarcación */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
              Nombre de la embarcación / nave
            </label>
            <input
              type="text"
              placeholder="Ej. Don José II, Gran Loretana..."
              value={formData.embarcacion}
              onChange={(e) => setFormData({ ...formData, embarcacion: e.target.value })}
              className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-2xl px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>

          {/* Destino con Chips rápidos */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
              Destino fluvial <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Ej. Nauta, Requena, Yurimaguas..."
                value={formData.destino}
                onChange={(e) => setFormData({ ...formData, destino: e.target.value })}
                className={`w-full bg-slate-50 dark:bg-zinc-800 border rounded-2xl pl-10 pr-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                  errors.destino ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 dark:border-zinc-700'
                }`}
              />
            </div>
            {errors.destino && <p className="text-[11px] text-rose-500 mt-1 font-medium">{errors.destino}</p>}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {DESTINOS_FRECUENTES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setFormData({ ...formData, destino: d })}
                  className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300 text-[11px] font-medium transition-colors"
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Puerto de salida */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
              Puerto de zarpe (Iquitos) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Anchor className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Ej. Puerto Productores, Puerto Henry..."
                value={formData.puerto}
                onChange={(e) => setFormData({ ...formData, puerto: e.target.value })}
                className={`w-full bg-slate-50 dark:bg-zinc-800 border rounded-2xl pl-10 pr-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                  errors.puerto ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 dark:border-zinc-700'
                }`}
              />
            </div>
            {errors.puerto && <p className="text-[11px] text-rose-500 mt-1 font-medium">{errors.puerto}</p>}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {PUERTOS_FRECUENTES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setFormData({ ...formData, puerto: p })}
                  className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300 text-[11px] font-medium transition-colors"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Fecha y Hora de salida */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
              Fecha y hora de salida <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="datetime-local"
                value={formData.fechaHora}
                onChange={(e) => setFormData({ ...formData, fechaHora: e.target.value })}
                className={`w-full bg-slate-50 dark:bg-zinc-800 border rounded-2xl pl-10 pr-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                  errors.fechaHora ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 dark:border-zinc-700'
                }`}
              />
            </div>
            {errors.fechaHora && <p className="text-[11px] text-rose-500 mt-1 font-medium">{errors.fechaHora}</p>}
          </div>

          {/* Precio, Cupos, Duración y Estado */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Precio (S/) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <span className="text-xs font-bold text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2">S/</span>
                <input
                  type="number"
                  min="1"
                  step="0.5"
                  placeholder="20"
                  value={formData.precio}
                  onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                  className={`w-full bg-slate-50 dark:bg-zinc-800 border rounded-2xl pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                    errors.precio ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 dark:border-zinc-700'
                  }`}
                />
              </div>
              {errors.precio && <p className="text-[11px] text-rose-500 mt-1 font-medium">{errors.precio}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Cupos libres</label>
              <input
                type="number"
                min="0"
                placeholder="30"
                value={formData.cupos}
                onChange={(e) => setFormData({ ...formData, cupos: e.target.value })}
                className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-2xl px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Duración (h)</label>
              <input
                type="number"
                min="1"
                placeholder="2"
                value={formData.duracionHoras}
                onChange={(e) => setFormData({ ...formData, duracionHoras: e.target.value })}
                className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-2xl px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Estado</label>
              <select
                value={formData.estado || 'programada'}
                onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-2xl px-2.5 py-2 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
              >
                <option value="programada">Programada</option>
                <option value="abordando">Abordando</option>
                <option value="zarpó">Zarpó</option>
                <option value="cancelada">Cancelada</option>
              </select>
            </div>
          </div>

          {/* Botones */}
          <div className="pt-4 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-full text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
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
