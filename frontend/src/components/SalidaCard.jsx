import React from 'react';
import {
  Anchor,
  Clock,
  MapPin,
  Navigation,
  Pencil,
  Trash2,
  Users,
  Ship,
  Zap,
  Compass,
  Share2,
  Ticket,
  ChevronDown,
} from 'lucide-react';

function formatFechaHora(isoString) {
  if (!isoString) return { fecha: 'Fecha no definida', hora: '--:--' };
  try {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return { fecha: isoString, hora: '' };

    const fecha = d.toLocaleDateString('es-PE', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
    const hora = d.toLocaleTimeString('es-PE', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    return {
      fecha: fecha.charAt(0).toUpperCase() + fecha.slice(1),
      hora: hora.toUpperCase(),
    };
  } catch {
    return { fecha: isoString, hora: '' };
  }
}

function formatDuracion(horas) {
  if (!horas || horas <= 0) return null;
  if (horas < 24) {
    return `${horas} ${horas === 1 ? 'hora' : 'horas'}`;
  }
  const dias = Math.floor(horas / 24);
  const horasRestantes = horas % 24;
  if (horasRestantes === 0) {
    return `${dias} ${dias === 1 ? 'día' : 'días'}`;
  }
  return `${dias}d ${horasRestantes}h`;
}

function getTipoBadge(tipo) {
  switch ((tipo || '').toLowerCase()) {
    case 'rapido':
      return {
        label: 'Rápido',
        icon: Zap,
        className: 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-200/60 dark:border-blue-700/50',
      };
    case 'lancha':
      return {
        label: 'Lancha',
        icon: Ship,
        className: 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border-indigo-200/60 dark:border-indigo-700/50',
      };
    case 'deslizador':
      return {
        label: 'Deslizador',
        icon: Compass,
        className: 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-200/60 dark:border-amber-700/50',
      };
    default:
      return {
        label: tipo || 'Embarcación',
        icon: Ship,
        className: 'bg-slate-50 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border-slate-200/60 dark:border-zinc-700/50',
      };
  }
}

// 3. Estado de la salida: programada, abordando, zarpó, cancelada
function getEstadoBadge(estado) {
  const est = (estado || 'programada').toLowerCase();
  switch (est) {
    case 'programada':
      return {
        label: 'Programada',
        className: 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-200/60 dark:border-blue-800',
        dot: 'bg-blue-500',
      };
    case 'abordando':
      return {
        label: 'Abordando',
        className: 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-200/60 dark:border-amber-800 animate-pulse',
        dot: 'bg-amber-500 animate-ping',
      };
    case 'zarpó':
    case 'zarpo':
      return {
        label: 'Zarpó',
        className: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-200/60 dark:border-emerald-800',
        dot: 'bg-emerald-500',
      };
    case 'cancelada':
      return {
        label: 'Cancelada',
        className: 'bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 border-rose-200/60 dark:border-rose-800',
        dot: 'bg-rose-500',
      };
    default:
      return {
        label: estado,
        className: 'bg-slate-50 text-slate-700 border-slate-200',
        dot: 'bg-slate-400',
      };
  }
}

// Indicador de cupos disponibles con color (verde > 50%, amarillo 20-50%, rojo < 20%)
function getCuposIndicator(cupos, cuposTotales = 30) {
  const count = Number(cupos) || 0;
  const total = Number(cuposTotales) || Math.max(count, 30);
  const porcentaje = (count / total) * 100;

  if (count <= 0) {
    return {
      label: 'Agotado',
      badgeClass: 'bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 border-rose-200/70',
      dotClass: 'bg-rose-500',
    };
  }
  if (porcentaje < 20 || count <= 4) {
    return {
      label: `${count} cupos (Últimos)`,
      badgeClass: 'bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 border-rose-200/70',
      dotClass: 'bg-rose-500 animate-pulse',
    };
  }
  if (porcentaje <= 50) {
    return {
      label: `${count} cupos disponibles`,
      badgeClass: 'bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 border-amber-200/70',
      dotClass: 'bg-amber-500',
    };
  }
  return {
    label: `${count} cupos disponibles`,
    badgeClass: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300 border-emerald-200/70',
    dotClass: 'bg-emerald-500',
  };
}

export default function SalidaCard({
  salida,
  onEdit,
  onDelete,
  onOpenDetail,
  onOpenReservar,
  onChangeEstado,
}) {
  const { fecha, hora } = formatFechaHora(salida.fechaHora);
  const duracionTexto = formatDuracion(salida.duracionHoras);
  const tipoBadge = getTipoBadge(salida.tipo);
  const estadoBadge = getEstadoBadge(salida.estado);
  const cuposInfo = getCuposIndicator(salida.cupos, salida.cuposTotales);
  const IconoTipo = tipoBadge.icon;

  const noAceptaReservas =
    (salida.estado || '').toLowerCase() === 'zarpó' ||
    (salida.estado || '').toLowerCase() === 'zarpo' ||
    (salida.estado || '').toLowerCase() === 'cancelada' ||
    salida.cupos <= 0;

  // Compartir por WhatsApp
  function handleShareWhatsApp(e) {
    e.stopPropagation();
    const texto = `🚤 *LanchaYa Iquitos:* Salida de *${salida.empresa}* (${salida.embarcacion || 'Lancha'}) con destino a *${salida.destino}* desde *${salida.puerto}* el día *${fecha}* a las *${hora}*. Pasaje: S/ ${Number(salida.precio).toFixed(2)}. Cupos: ${salida.cupos}.`;
    const url = `https://wa.me/?text=${encodeURIComponent(texto)}`;
    window.open(url, '_blank');
  }

  return (
    <article className="group relative bg-white dark:bg-zinc-900 rounded-3xl p-5 sm:p-6 transition-all duration-300 hover:shadow-[0_12px_30px_rgba(0,0,0,0.06)] dark:hover:shadow-[0_12px_30px_rgba(0,0,0,0.35)] border border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.12] dark:hover:border-white/[0.15] flex flex-col justify-between">
      <div>
        {/* Cabecera: Empresa, Estado y Acciones */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="min-w-0 flex-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 block truncate">
              {salida.empresa}
            </span>
            <h3 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white tracking-tight truncate flex items-center gap-1.5 mt-0.5">
              <span>{salida.embarcacion || 'Embarcación fluvial'}</span>
            </h3>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Badge de tipo de embarcación */}
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${tipoBadge.className}`}
            >
              <IconoTipo className="w-3 h-3" />
              <span>{tipoBadge.label}</span>
            </span>

            {/* Botón Editar */}
            <button
              onClick={() => onEdit(salida)}
              className="p-1.5 rounded-full text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"
              title="Editar salida"
              aria-label="Editar salida"
            >
              <Pencil className="w-4 h-4" />
            </button>

            {/* Botón Eliminar */}
            <button
              onClick={() => onDelete(salida)}
              className="p-1.5 rounded-full text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
              title="Eliminar salida"
              aria-label="Eliminar salida"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Fila de Estado con dropdown rápido */}
        <div className="flex items-center justify-between mb-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${estadoBadge.className}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${estadoBadge.dot}`} />
              <span>{estadoBadge.label}</span>
            </span>

            {/* Selector rápido de estado para el operador en el puerto */}
            {onChangeEstado && (
              <select
                value={salida.estado || 'programada'}
                onChange={(e) => onChangeEstado(salida.id, e.target.value)}
                className="text-[10px] bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 rounded-lg px-1.5 py-0.5 border border-slate-200 dark:border-zinc-700 cursor-pointer focus:outline-none"
                title="Cambiar estado de salida"
              >
                <option value="programada">Programada</option>
                <option value="abordando">Abordando</option>
                <option value="zarpó">Zarpó</option>
                <option value="cancelada">Cancelada</option>
              </select>
            )}
          </div>

          {/* Botón compartir WhatsApp */}
          <button
            onClick={handleShareWhatsApp}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 px-2 py-0.5 rounded-full transition-colors"
            title="Compartir por WhatsApp"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Compartir</span>
          </button>
        </div>

        {/* Ruta: Origen (Puerto de Iquitos) a Destino */}
        <div className="my-3 p-3.5 bg-slate-50/90 dark:bg-zinc-800/60 rounded-2xl border border-slate-100 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white dark:bg-zinc-700 flex items-center justify-center text-slate-700 dark:text-zinc-200 shadow-sm border border-slate-200/50 dark:border-zinc-600">
              <Anchor className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-semibold text-slate-400 dark:text-zinc-500 tracking-wider">
                Zarpe
              </p>
              <p className="text-xs font-medium text-slate-800 dark:text-zinc-200 truncate max-w-[100px] sm:max-w-[130px]">
                {salida.puerto || 'Puerto Fluvial'}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center px-1">
            <Navigation className="w-3.5 h-3.5 text-blue-500 rotate-90" />
            <div className="w-6 h-[1px] bg-slate-200 dark:bg-zinc-700 my-0.5" />
            {duracionTexto && (
              <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-medium whitespace-nowrap">
                {duracionTexto}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-right">
            <div>
              <p className="text-[10px] uppercase font-semibold text-slate-400 dark:text-zinc-500 tracking-wider">
                Destino
              </p>
              <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate max-w-[100px] sm:max-w-[130px]">
                {salida.destino}
              </p>
            </div>
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-sm shadow-blue-500/20">
              <MapPin className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Fecha, Hora y Cupos Disponibles */}
        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-zinc-400 mb-3 px-1">
          <div className="flex items-center gap-1.5 font-medium">
            <Clock className="w-4 h-4 text-slate-400 dark:text-zinc-500" />
            <span>{fecha}</span>
            <span className="text-slate-300 dark:text-zinc-600">•</span>
            <span className="font-semibold text-slate-900 dark:text-zinc-200">{hora}</span>
          </div>

          {/* Indicador de Cupos con color */}
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-medium ${cuposInfo.badgeClass}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${cuposInfo.dotClass}`} />
            <span>{cuposInfo.label}</span>
          </div>
        </div>
      </div>

      {/* Pie de tarjeta: Precio y Botones de Detalle / Reservar */}
      <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between mt-1 gap-2">
        <div>
          <div className="text-[10px] text-slate-400 dark:text-zinc-500 font-medium flex items-center gap-1">
            <Users className="w-3 h-3" />
            <span>Pasaje</span>
          </div>
          <div className="leading-none mt-0.5">
            <span className="text-xs font-semibold text-slate-400 dark:text-zinc-500 mr-0.5">S/</span>
            <span className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {Number(salida.precio).toFixed(2)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Botón Ver Detalle */}
          <button
            onClick={() => onOpenDetail(salida)}
            className="px-3 py-1.5 rounded-full text-xs font-semibold text-slate-700 dark:text-zinc-300 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 active:scale-95 transition-all"
          >
            Detalle
          </button>

          {/* Botón Reservar */}
          <button
            onClick={() => onOpenReservar(salida)}
            disabled={noAceptaReservas}
            className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
              noAceptaReservas
                ? 'bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-600 cursor-not-allowed'
                : 'text-white bg-blue-600 hover:bg-blue-700 active:scale-95 shadow-sm shadow-blue-500/20'
            }`}
          >
            <Ticket className="w-3.5 h-3.5" />
            <span>Reservar</span>
          </button>
        </div>
      </div>
    </article>
  );
}
