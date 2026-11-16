import React, { useState } from 'react';
import {
  X,
  Ticket,
  Copy,
  Check,
  Share2,
  AlertCircle,
  Users,
  CreditCard,
  Phone,
  User,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { createReserva } from '../services/api';

export default function ReservaModal({ isOpen, onClose, salida, onSuccessReserva }) {
  const [formData, setFormData] = useState({
    nombre: '',
    dni: '',
    telefono: '',
    cantidadPasajes: 1,
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [reservaConfirmada, setReservaConfirmada] = useState(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen || !salida) return null;

  function validate() {
    const errs = {};
    if (!formData.nombre.trim()) {
      errs.nombre = 'El nombre completo es obligatorio.';
    }
    if (!formData.dni.trim()) {
      errs.dni = 'El DNI es obligatorio.';
    } else if (!/^\d{8}$/.test(formData.dni.trim())) {
      errs.dni = 'El DNI debe contener exactamente 8 dígitos numéricos.';
    }
    if (!formData.telefono.trim()) {
      errs.telefono = 'El teléfono de contacto es obligatorio.';
    }
    const cant = Number(formData.cantidadPasajes);
    if (!cant || cant < 1 || !Number.isInteger(cant)) {
      errs.cantidadPasajes = 'Debe reservar al menos 1 pasaje.';
    } else if (cant > (salida.cupos || 0)) {
      errs.cantidadPasajes = `Solo quedan ${salida.cupos} cupos disponibles.`;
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

      const payload = {
        nombre: formData.nombre.trim(),
        dni: formData.dni.trim(),
        telefono: formData.telefono.trim(),
        cantidadPasajes: Number(formData.cantidadPasajes),
      };

      const result = await createReserva(salida.id, payload);
      setReservaConfirmada(result);
      if (onSuccessReserva) {
        onSuccessReserva(result);
      }
    } catch (err) {
      setApiError(err.message || 'Error al procesar la reserva. Intenta de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleCopyCodigo() {
    if (!reservaConfirmada) return;
    navigator.clipboard.writeText(reservaConfirmada.codigo);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleShareTicket() {
    if (!reservaConfirmada) return;
    const texto = `🎫 *Boleto de Reserva LanchaYa - Iquitos*\n` +
      `Código: *${reservaConfirmada.codigo}*\n` +
      `Pasajero: *${reservaConfirmada.nombre}* (DNI: ${reservaConfirmada.dni})\n` +
      `Destino: *${salida.destino}*\n` +
      `Zarpe: *${salida.puerto}* - ${salida.fechaHora.slice(0, 10)}\n` +
      `Pasajes: ${reservaConfirmada.cantidadPasajes}\n` +
      `Total: S/ ${(salida.precio * reservaConfirmada.cantidadPasajes).toFixed(2)}\n\n` +
      `Presenta este código en el muelle de Iquitos para abordar.`;

    const url = `https://wa.me/?text=${encodeURIComponent(texto)}`;
    window.open(url, '_blank');
  }

  function handleCloseModal() {
    setReservaConfirmada(null);
    setFormData({ nombre: '', dni: '', telefono: '', cantidadPasajes: 1 });
    setErrors({});
    setApiError('');
    onClose();
  }

  const precioTotal = (Number(salida.precio) || 0) * (Number(formData.cantidadPasajes) || 1);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 dark:bg-black/60 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 transition-all">
      <div
        className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-t-3xl sm:rounded-3xl shadow-apple-modal border border-black/5 dark:border-white/10 overflow-hidden flex flex-col max-h-[92vh]"
        role="dialog"
        aria-modal="true"
      >
        {/* Cabecera */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between bg-slate-50/50 dark:bg-zinc-800/40">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block">
              Reservas Fluviales (Sin Pago)
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {reservaConfirmada ? 'Boleto Confirmado' : `Reserva a ${salida.destino}`}
            </h2>
          </div>
          <button
            onClick={handleCloseModal}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors"
            aria-label="Cerrar modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* PANTALLA 1: FORMULARIO DE RESERVA */}
        {!reservaConfirmada && (
          <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
            {/* Resumen del viaje */}
            <div className="p-3.5 bg-slate-50 dark:bg-zinc-800/50 rounded-2xl border border-slate-100 dark:border-zinc-800 flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-slate-900 dark:text-white">{salida.empresa}</p>
                <p className="text-slate-500 dark:text-zinc-400">{salida.embarcacion} • {salida.puerto}</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-semibold text-slate-400 dark:text-zinc-500">Pasaje</span>
                <p className="font-extrabold text-blue-600 dark:text-blue-400 text-base leading-none">
                  S/ {Number(salida.precio).toFixed(2)}
                </p>
              </div>
            </div>

            {/* Error de la API si falló */}
            {apiError && (
              <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">No se pudo completar la reserva</p>
                  <p>{apiError}</p>
                </div>
              </div>
            )}

            {/* Nombre */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Nombre y Apellidos del pasajero <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Ej. Juan Pérez Ruiz"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  className={`w-full bg-slate-50 dark:bg-zinc-800 border rounded-2xl pl-10 pr-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                    errors.nombre ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 dark:border-zinc-700'
                  }`}
                />
              </div>
              {errors.nombre && <p className="text-[11px] text-rose-500 mt-1 font-medium">{errors.nombre}</p>}
            </div>

            {/* DNI y Teléfono */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                  DNI (8 dígitos) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <CreditCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    maxLength={8}
                    placeholder="72849102"
                    value={formData.dni}
                    onChange={(e) => setFormData({ ...formData, dni: e.target.value.replace(/\D/g, '') })}
                    className={`w-full bg-slate-50 dark:bg-zinc-800 border rounded-2xl pl-10 pr-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                      errors.dni ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 dark:border-zinc-700'
                    }`}
                  />
                </div>
                {errors.dni && <p className="text-[11px] text-rose-500 mt-1 font-medium">{errors.dni}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                  Teléfono / Celular <span className="text-rose-500">*</span>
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

            {/* Cantidad de pasajes */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Cantidad de pasajes a reservar
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="1"
                  max={salida.cupos || 10}
                  value={formData.cantidadPasajes}
                  onChange={(e) => setFormData({ ...formData, cantidadPasajes: e.target.value })}
                  className={`w-28 bg-slate-50 dark:bg-zinc-800 border rounded-2xl px-3.5 py-2 text-sm text-center font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                    errors.cantidadPasajes ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 dark:border-zinc-700'
                  }`}
                />
                <span className="text-xs text-slate-500 dark:text-zinc-400">
                  (Disponibles: <strong>{salida.cupos}</strong> cupos)
                </span>
              </div>
              {errors.cantidadPasajes && (
                <p className="text-[11px] text-rose-500 mt-1 font-medium">{errors.cantidadPasajes}</p>
              )}
            </div>

            {/* Resumen de total */}
            <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between">
              <div>
                <p className="text-[11px] text-slate-400 dark:text-zinc-500 font-medium">Total estimado</p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white leading-tight">
                  S/ {precioTotal.toFixed(2)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 shadow-sm shadow-blue-500/25 transition-all flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Procesando...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Confirmar Reserva</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* PANTALLA 2: TICKET DIGITAL APPLE WALLET BOARDING PASS */}
        {reservaConfirmada && (
          <div className="p-6 overflow-y-auto space-y-5 text-center">
            {/* Ícono de éxito animado */}
            <div className="w-14 h-14 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto border border-emerald-200/50">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                ¡Reserva confirmada con éxito!
              </span>
              <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white mt-0.5">
                Pase de Abordaje Fluvial
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
                Guarda este código para mostrarlo en el puerto fluvial al momento de abordar la nave.
              </p>
            </div>

            {/* Tarjeta tipo Boarding Pass */}
            <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white rounded-3xl p-5 text-left shadow-apple-modal relative overflow-hidden border border-white/10">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-[10px] uppercase font-bold text-blue-300 tracking-wider">
                    Código de Reserva Oficial
                  </p>
                  <p className="text-3xl font-mono font-black tracking-widest text-white mt-0.5">
                    {reservaConfirmada.codigo}
                  </p>
                </div>
                <button
                  onClick={handleCopyCodigo}
                  className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 active:scale-95 text-xs font-semibold backdrop-blur-md transition-all flex items-center gap-1.5"
                  title="Copiar código de reserva"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copiado' : 'Copiar'}</span>
                </button>
              </div>

              {/* Detalles en el boleto */}
              <div className="border-t border-dashed border-white/20 pt-3 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Pasajero</span>
                  <p className="font-bold text-white truncate">{reservaConfirmada.nombre}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">DNI</span>
                  <p className="font-bold text-white">{reservaConfirmada.dni}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Destino</span>
                  <p className="font-bold text-white truncate">{salida.destino}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Pasajes</span>
                  <p className="font-bold text-white">{reservaConfirmada.cantidadPasajes} asiento(s)</p>
                </div>
              </div>
            </div>

            {/* Acciones del boleto */}
            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <button
                onClick={handleShareTicket}
                className="flex-1 py-2.5 px-4 rounded-full text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 transition-all shadow-sm shadow-emerald-500/20 flex items-center justify-center gap-1.5"
              >
                <Share2 className="w-4 h-4" />
                <span>Enviar por WhatsApp</span>
              </button>
              <button
                onClick={handleCloseModal}
                className="flex-1 py-2.5 px-4 rounded-full text-xs font-semibold text-slate-700 dark:text-zinc-200 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors"
              >
                Listo
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
