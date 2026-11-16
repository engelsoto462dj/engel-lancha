import React, { useState } from 'react';
import { Search, Ticket, Calendar, Anchor, MapPin, User, Phone, Trash2, AlertCircle, Share2, Copy, Check } from 'lucide-react';
import { getReservaByCodigo, deleteReserva } from '../services/api';

export default function ReservasView({ onToast, onRefreshSalidas }) {
  const [codigoInput, setCodigoInput] = useState('');
  const [reservaEncontrada, setReservaEncontrada] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleBuscar(e) {
    if (e) e.preventDefault();
    if (!codigoInput.trim()) {
      setError('Por favor escribe un código de reserva (ej. LY-4F7K2).');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setReservaEncontrada(null);
      const data = await getReservaByCodigo(codigoInput.trim());
      setReservaEncontrada(data);
    } catch (err) {
      setError(err.message || `No se encontró ninguna reserva con el código "${codigoInput}".`);
    } finally {
      setLoading(false);
    }
  }

  async function handleCancelarReserva() {
    if (!reservaEncontrada) return;
    const confirmacion = window.confirm(
      `¿Estás seguro de cancelar la reserva ${reservaEncontrada.codigo}? Los ${reservaEncontrada.cantidadPasajes} cupo(s) serán liberados para otros pasajeros.`
    );
    if (!confirmacion) return;

    try {
      setIsDeleting(true);
      await deleteReserva(reservaEncontrada.id);
      if (onToast) {
        onToast({
          type: 'success',
          message: `Reserva ${reservaEncontrada.codigo} cancelada y cupos reintegrados con éxito.`,
        });
      }
      setReservaEncontrada(null);
      setCodigoInput('');
      if (onRefreshSalidas) onRefreshSalidas();
    } catch (err) {
      if (onToast) {
        onToast({ type: 'error', message: err.message || 'Error al cancelar la reserva.' });
      }
    } finally {
      setIsDeleting(false);
    }
  }

  function handleCopyCodigo() {
    if (!reservaEncontrada) return;
    navigator.clipboard.writeText(reservaEncontrada.codigo);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleShareWhatsApp() {
    if (!reservaEncontrada) return;
    const info = reservaEncontrada.salidaInfo || reservaEncontrada.salida || {};
    const texto = `🎫 *Boleto de Reserva LanchaYa Iquitos*\n` +
      `Código: *${reservaEncontrada.codigo}*\n` +
      `Pasajero: *${reservaEncontrada.nombre}* (DNI: ${reservaEncontrada.dni})\n` +
      `Destino: *${info.destino || 'Iquitos'}*\n` +
      `Zarpe: *${info.puerto || 'Puerto Henry'}*\n` +
      `Pasajes: ${reservaEncontrada.cantidadPasajes} asiento(s)\n` +
      `Estado: Activo\n\n` +
      `Presenta este comprobante digital en el puerto.`;

    const url = `https://wa.me/?text=${encodeURIComponent(texto)}`;
    window.open(url, '_blank');
  }

  const salida = reservaEncontrada?.salidaInfo || reservaEncontrada?.salida || {};

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Banner / Buscador de Reservas */}
      <section className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-black/[0.06] dark:border-white/[0.08] shadow-apple text-center">
        <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-3">
          <Ticket className="w-6 h-6" />
        </div>

        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Consulta de Boletos y Reservas
        </h2>
        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 max-w-md mx-auto">
          Ingresa el código alfanumérico entregado al momento de programar tus pasajes en LanchaYa.
        </p>

        {/* Input de Búsqueda de Código */}
        <form onSubmit={handleBuscar} className="mt-6 flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Ej. LY-4F7K2"
              value={codigoInput}
              onChange={(e) => setCodigoInput(e.target.value.toUpperCase())}
              className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-full pl-5 pr-4 py-2.5 text-sm font-mono tracking-wider font-bold text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 uppercase"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-full text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 transition-all shadow-sm shadow-blue-500/25 flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>Consultar</span>
              </>
            )}
          </button>
        </form>

        {/* Mensaje de error */}
        {error && (
          <div className="mt-4 p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-center gap-2 max-w-md mx-auto">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </section>

      {/* Tarjeta de Reserva Encontrada estilo Apple Wallet */}
      {reservaEncontrada && (
        <article className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-apple-modal border border-white/10 relative overflow-hidden animate-in fade-in slide-in-from-bottom-4">
          {/* Header del Ticket */}
          <div className="flex justify-between items-start border-b border-white/15 pb-4 mb-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300">
                Pase de Abordaje Fluvial
              </span>
              <p className="text-3xl font-mono font-black tracking-widest text-white mt-0.5">
                {reservaEncontrada.codigo}
              </p>
            </div>
            <button
              onClick={handleCopyCodigo}
              className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 active:scale-95 text-xs font-semibold backdrop-blur-md transition-all flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copiado' : 'Copiar'}</span>
            </button>
          </div>

          {/* Datos del Pasajero */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs mb-4">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Titular del boleto</span>
              <p className="font-bold text-white text-sm">{reservaEncontrada.nombre}</p>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold">DNI Oficial</span>
              <p className="font-mono font-bold text-white text-sm">{reservaEncontrada.dni}</p>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Teléfono</span>
              <p className="font-medium text-slate-300">{reservaEncontrada.telefono}</p>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Pasajes reservados</span>
              <p className="font-bold text-emerald-400 text-sm">{reservaEncontrada.cantidadPasajes} asiento(s)</p>
            </div>
          </div>

          {/* Datos del Viaje */}
          <div className="p-3.5 bg-white/10 rounded-2xl border border-white/10 grid grid-cols-2 gap-3 text-xs mb-5">
            <div>
              <span className="text-[10px] text-blue-200 uppercase font-semibold">Destino</span>
              <p className="font-bold text-white text-sm truncate">{salida.destino || 'Sin destino'}</p>
            </div>
            <div>
              <span className="text-[10px] text-blue-200 uppercase font-semibold">Puerto de Zarpe</span>
              <p className="font-bold text-white truncate">{salida.puerto || 'Puerto Henry'}</p>
            </div>
            <div>
              <span className="text-[10px] text-blue-200 uppercase font-semibold">Empresa & Nave</span>
              <p className="font-medium text-slate-200 truncate">{salida.empresa} ({salida.embarcacion})</p>
            </div>
            <div>
              <span className="text-[10px] text-blue-200 uppercase font-semibold">Fecha y Hora</span>
              <p className="font-medium text-slate-200 truncate">{salida.fechaHora || 'Por confirmar'}</p>
            </div>
          </div>

          {/* Acciones del Boleto */}
          <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-white/15">
            <button
              onClick={handleShareWhatsApp}
              className="flex-1 py-2.5 px-4 rounded-full text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 transition-all flex items-center justify-center gap-1.5 shadow-sm shadow-emerald-500/20"
            >
              <Share2 className="w-4 h-4" />
              <span>Compartir por WhatsApp</span>
            </button>
            <button
              onClick={handleCancelarReserva}
              disabled={isDeleting}
              className="py-2.5 px-4 rounded-full text-xs font-semibold text-rose-300 hover:text-white bg-rose-950/60 hover:bg-rose-900 border border-rose-800 active:scale-95 transition-all flex items-center justify-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" />
              <span>{isDeleting ? 'Cancelando...' : 'Cancelar Reserva (Devolver Cupos)'}</span>
            </button>
          </div>
        </article>
      )}
    </div>
  );
}
