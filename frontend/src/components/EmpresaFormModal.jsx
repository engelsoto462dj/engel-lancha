import React, { useState, useEffect } from 'react';
import { X, Building2, CreditCard, Phone, Anchor, AlertCircle, Check } from 'lucide-react';

export default function EmpresaFormModal({ isOpen, onClose, onSave, editingEmpresa }) {
  const [formData, setFormData] = useState({
    razonSocial: '',
    ruc: '',
    telefono: '',
    puertoBase: 'Puerto Henry',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    if (editingEmpresa) {
      setFormData({
        razonSocial: editingEmpresa.razonSocial || '',
        ruc: editingEmpresa.ruc || '',
        telefono: editingEmpresa.telefono || '',
        puertoBase: editingEmpresa.puertoBase || 'Puerto Henry',
      });
    } else {
      setFormData({
        razonSocial: '',
        ruc: '',
        telefono: '',
        puertoBase: 'Puerto Henry',
      });
    }
    setErrors({});
    setApiError('');
  }, [editingEmpresa, isOpen]);

  if (!isOpen) return null;

  function validate() {
    const errs = {};
    if (!formData.razonSocial.trim()) {
      errs.razonSocial = 'La razón social de la empresa es obligatoria.';
    }
    if (!formData.ruc.trim()) {
      errs.ruc = 'El RUC es obligatorio.';
    } else if (!/^\d{11}$/.test(formData.ruc.trim())) {
      errs.ruc = 'El RUC debe tener exactamente 11 dígitos numéricos.';
    }
    if (!formData.telefono.trim()) {
      errs.telefono = 'El teléfono es obligatorio.';
    }
    if (!formData.puertoBase.trim()) {
      errs.puertoBase = 'El puerto base es obligatorio.';
    }
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const valErrors = validate();
    setErrors(valErrors);
    if (Object.keys(valErrors).length > 0) return;

    try {
      setIsSubmitting(true);
      setApiError('');
      await onSave(formData, editingEmpresa ? editingEmpresa.id : null);
      onClose();
    } catch (err) {
      setApiError(err.message || 'Error al guardar empresa.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 dark:bg-black/60 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 transition-all">
      <div
        className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-t-3xl sm:rounded-3xl shadow-apple-modal border border-black/5 dark:border-white/10 overflow-hidden flex flex-col max-h-[92vh]"
        role="dialog"
        aria-modal="true"
      >
        <div className="px-6 py-4 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between bg-slate-50/50 dark:bg-zinc-800/40">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block">
              Gestión Naviera
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {editingEmpresa ? 'Modificar Empresa Fluvial' : 'Registrar Nueva Empresa'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {apiError && (
          <div className="mx-6 mt-4 p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p>{apiError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
              Razón Social de la Empresa <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Ej. Naviera San Juan S.A.C."
                value={formData.razonSocial}
                onChange={(e) => setFormData({ ...formData, razonSocial: e.target.value })}
                className={`w-full bg-slate-50 dark:bg-zinc-800 border rounded-2xl pl-10 pr-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                  errors.razonSocial ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 dark:border-zinc-700'
                }`}
              />
            </div>
            {errors.razonSocial && <p className="text-[11px] text-rose-500 mt-1 font-medium">{errors.razonSocial}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                RUC (11 dígitos) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <CreditCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  maxLength={11}
                  placeholder="20528491023"
                  value={formData.ruc}
                  onChange={(e) => setFormData({ ...formData, ruc: e.target.value.replace(/\D/g, '') })}
                  className={`w-full bg-slate-50 dark:bg-zinc-800 border rounded-2xl pl-10 pr-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                    errors.ruc ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 dark:border-zinc-700'
                  }`}
                />
              </div>
              {errors.ruc && <p className="text-[11px] text-rose-500 mt-1 font-medium">{errors.ruc}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Teléfono de contacto <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="tel"
                  placeholder="965123456"
                  value={formData.telefono}
                  onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                  className={`w-full bg-slate-50 dark:bg-zinc-800 border rounded-2xl pl-10 pr-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                    errors.telefono ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 dark:border-zinc-700'
                  }`}
                />
              </div>
              {errors.telefono && <p className="text-[11px] text-rose-500 mt-1 font-medium">{errors.telefono}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
              Puerto Base en Iquitos <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Anchor className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Ej. Puerto Henry, Puerto Productores..."
                value={formData.puertoBase}
                onChange={(e) => setFormData({ ...formData, puertoBase: e.target.value })}
                className={`w-full bg-slate-50 dark:bg-zinc-800 border rounded-2xl pl-10 pr-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                  errors.puertoBase ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 dark:border-zinc-700'
                }`}
              />
            </div>
            {errors.puertoBase && <p className="text-[11px] text-rose-500 mt-1 font-medium">{errors.puertoBase}</p>}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 shadow-sm shadow-blue-500/25 transition-all flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{editingEmpresa ? 'Actualizar Empresa' : 'Registrar Empresa'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
