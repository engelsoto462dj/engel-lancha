import React, { useState, useEffect } from 'react';
import {
  X,
  Clock,
  MapPin,
  Anchor,
  Users,
  Ship,
  Share2,
  Ticket,
  Calendar,
  AlertCircle,
  Timer,
  CheckCircle2,
} from 'lucide-react';

export default function SalidaDetalleModal({ isOpen, onClose, salida, onOpenReservar }) {
  const [timeLeft, setTimeLeft] = useState({ dias: 0, horas: 0, minutos: 0, segundos: 0, expirado: false });

  // Cuenta regresiva dinámica en tiempo real hasta la hora de salida
  useEffect(() => {
    if (!salida || !salida.fechaHora) return;

    function calcularTiempo() {
      const fechaSalida = new Date(salida.fechaHora).getTime();
      const ahora = new Date().getTime();
      const diferencia = fechaSalida - ahora;

      if (diferencia <= 0) {
        setTimeLeft({ dias: 0, horas: 0, minutos: 0, segundos: 0, expirado: true });
        return;
      }

      const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));
      const horas = Math.floor((diferencia % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutos = Math.floor((diferencia % (1000 * 60 * 60)) / (1000 * 60));
      const segundos = Math.floor((diferencia % (1000 * 60)) / 1000);

      setTimeLeft({ dias, horas, minutos, segundos, expirado: false });
    }

    calcularTiempo();
    const interval = setInterval(calcularTiempo, 1000);
    return () => clearInterval(interval);
  }, [salida]);

  if (!isOpen || !salida) return null;

  const cuposTotales = Number(salida.cuposTotales) || Math.max(Number(salida.cupos) || 0, 30);
  const cuposDisponibles = Number(salida.cupos) || 0;
  const cuposOcupados = Math.max(0, cuposTotales - cuposDisponibles);
  const porcentajeOcupado = Math.min(100, Math.round((cuposOcupados / cuposTotales) * 100));
  const porcentajeDisponible = 100 - porcentajeOcupado;

  // Barra de cupos: verde > 50%, amarillo 20-50%, rojo < 20% disponible
  let colorBarra = 'bg-emerald-500';
  let textoColor = 'text-emerald-600 dark:text-emerald-400';
  if (porcentajeDisponible < 20) {
    colorBarra = 'bg-rose-500';
    textoColor = 'text-rose-600 dark:text-rose-400';
  } else if (porcentajeDisponible <= 50) {
    colorBarra = 'bg-amber-500';
    textoColor = 'text-amber-600 dark:text-amber-400';
  }

  const noAceptaReservas =
    (salida.estado || '').toLowerCase() === 'zarpó' ||
    (salida.estado || '').toLowerCase() === 'zarpo' ||
    (salida.estado || '').toLowerCase() === 'cancelada' ||
    cuposDisponibles <= 0;

  function handleShareWhatsApp() {
    const d = new Date(salida.fechaHora);
    const fechaFormat = d.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' });
    const horaFormat = d.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: true });

    const texto = `🚤 *Itinerario Fluvial LanchaYa - Iquitos*\n\n` +
      `🏢 Empresa: *${salida.empresa}*\n` +
      `🛥️ Nave: *${salida.embarcacion || 'Lancha'}* (${salida.tipo})\n` +
      `⚓ Zarpe: *${salida.puerto}*\n` +
      `📍 Destino: *${salida.destino}*\n` +
      `📅 Fecha: ${fechaFormat}\n` +
      `⏰ Hora: ${horaFormat}\n` +
      `⏱️ Duración aprox: ${salida.duracionHoras}h\n` +
      `💰 Pasaje: S/ ${Number(salida.precio).toFixed(2)}\n` +
      `🎟️ Cupos libres: ${cuposDisponibles}\n\n` +
      `Consulta y asegura tu pasaje en LanchaYa Iquitos.`;

    const url = `https://wa.me/?text=${encodeURIComponent(texto)}`;
    window.open(url, '_blank');
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 dark:bg-black/60 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 transition-all">
      <div
        className="w-full max-w-xl bg-white dark:bg-zinc-900 rounded-t-3xl sm:rounded-3xl shadow-apple-modal border border-black/5 dark:border-white/10 overflow-hidden flex flex-col max-h-[92vh]"
        role="dialog"
        aria-modal="true"
      >
        {/* Cabecera estilo Apple Glass */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between bg-slate-50/50 dark:bg-zinc-800/40">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block">
              Detalle del Viaje Fluvial
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {salida.destino}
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

        {/* Contenido scrollable */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Cuenta regresiva dinámica */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white shadow-apple-sm">
            <div className="flex items-center gap-2 mb-2 text-blue-200 text-xs font-semibold uppercase tracking-wider">
              <Timer className="w-4 h-4 text-blue-300" />
              <span>Tiempo restante para zarpe</span>
            </div>

            {timeLeft.expirado ? (
              <div className="text-center py-2">
                <p className="text-lg font-bold text-amber-200">¡Hora de salida alcanzada o en curso!</p>
                <p className="text-xs text-blue-100 mt-0.5">Consulta en el muelle de {salida.puerto}</p>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2 text-center pt-1">
                <div className="bg-white/10 backdrop-blur-md rounded-xl p-2">
                  <span className="text-2xl sm:text-3xl font-extrabold">{timeLeft.dias}</span>
                  <span className="block text-[10px] text-blue-200 uppercase font-semibold">Días</span>
                </div>
                <div className="bg-white/10 backdrop-blur-md rounded-xl p-2">
                  <span className="text-2xl sm:text-3xl font-extrabold">{timeLeft.horas}</span>
                  <span className="block text-[10px] text-blue-200 uppercase font-semibold">Horas</span>
                </div>
                <div className="bg-white/10 backdrop-blur-md rounded-xl p-2">
                  <span className="text-2xl sm:text-3xl font-extrabold">{timeLeft.minutos}</span>
                  <span className="block text-[10px] text-blue-200 uppercase font-semibold">Min</span>
                </div>
                <div className="bg-white/10 backdrop-blur-md rounded-xl p-2">
                  <span className="text-2xl sm:text-3xl font-extrabold">{timeLeft.segundos}</span>
                  <span className="block text-[10px] text-blue-200 uppercase font-semibold">Seg</span>
                </div>
              </div>
            )}
          </div>

          {/* Barra de cupos ocupados con color */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-100 dark:border-zinc-800">
            <div className="flex justify-between items-center mb-2 text-xs">
              <span className="font-semibold text-slate-700 dark:text-zinc-300">
                Ocupación de asientos
              </span>
              <span className={`font-bold ${textoColor}`}>
                {cuposDisponibles} de {cuposTotales} cupos libres ({porcentajeDisponible}%)
              </span>
            </div>
            {/* Barra de progreso */}
            <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-zinc-700 overflow-hidden">
              <div
                className={`h-full ${colorBarra} transition-all duration-500 rounded-full`}
                style={{ width: `${porcentajeOcupado}%` }}
              />
            </div>
            <div className="flex justify-between items-center mt-2 text-[11px] text-slate-400 dark:text-zinc-500">
              <span>{cuposOcupados} reservados ({porcentajeOcupado}%)</span>
              <span>Total: {cuposTotales} pasajeros</span>
            </div>
          </div>

          {/* Ficha técnica del itinerario */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800">
              <p className="text-[10px] uppercase font-semibold text-slate-400 dark:text-zinc-500">Empresa Naviera</p>
              <p className="font-bold text-slate-900 dark:text-white mt-0.5 truncate">{salida.empresa}</p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800">
              <p className="text-[10px] uppercase font-semibold text-slate-400 dark:text-zinc-500">Embarcación & Tipo</p>
              <p className="font-bold text-slate-900 dark:text-white mt-0.5 capitalize truncate">
                {salida.embarcacion || 'Lancha'} ({salida.tipo})
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800">
              <p className="text-[10px] uppercase font-semibold text-slate-400 dark:text-zinc-500">Puerto de Zarpe</p>
              <p className="font-bold text-slate-900 dark:text-white mt-0.5 truncate">{salida.puerto}</p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800">
              <p className="text-[10px] uppercase font-semibold text-slate-400 dark:text-zinc-500">Duración estimada</p>
              <p className="font-bold text-slate-900 dark:text-white mt-0.5">
                {salida.duracionHoras} {salida.duracionHoras === 1 ? 'hora' : 'horas'} de río
              </p>
            </div>
          </div>

          {/* Precio y estado */}
          <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase font-bold text-blue-600 dark:text-blue-400 tracking-wider">
                Tarifa Oficial
              </p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                S/ {Number(salida.precio).toFixed(2)}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">Por persona / pasaje regular</p>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-zinc-500 block mb-1">
                Estado
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white dark:bg-zinc-800 text-slate-800 dark:text-zinc-200 shadow-sm border border-slate-200 dark:border-zinc-700">
                {salida.estado || 'programada'}
              </span>
            </div>
          </div>
        </div>

        {/* Acciones inferiores */}
        <div className="p-4 sm:p-6 border-t border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-800/40 flex items-center justify-between gap-3">
          <button
            onClick={handleShareWhatsApp}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-950/50 hover:bg-emerald-200 dark:hover:bg-emerald-900/50 active:scale-95 transition-all"
          >
            <Share2 className="w-4 h-4" />
            <span>Compartir WhatsApp</span>
          </button>

          <button
            onClick={() => {
              onClose();
              onOpenReservar(salida);
            }}
            disabled={noAceptaReservas}
            className={`inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full text-xs font-semibold text-white transition-all shadow-sm ${
              noAceptaReservas
                ? 'bg-slate-300 dark:bg-zinc-700 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 active:scale-95 shadow-blue-500/25'
            }`}
          >
            <Ticket className="w-4 h-4" />
            <span>{noAceptaReservas ? 'No disponible' : 'Reservar Cupo Ahora'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
