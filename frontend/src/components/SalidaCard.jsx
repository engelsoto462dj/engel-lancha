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
  Compass 
} from 'lucide-react';

/**
 * Helper para formatear fechas en español amigable
 */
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
      hora: hora.toUpperCase() 
    };
  } catch {
    return { fecha: isoString, hora: '' };
  }
}

/**
 * Formato amigable de duración
 */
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

/**
 * Estilos e insignia para el tipo de embarcación
 */
function getTipoBadge(tipo) {
  switch ((tipo || '').toLowerCase()) {
    case 'rapido':
      return {
        label: 'Rápido',
        icon: Zap,
        className: 'bg-blue-50 text-blue-700 border-blue-200/60',
      };
    case 'lancha':
      return {
        label: 'Lancha',
        icon: Ship,
        className: 'bg-indigo-50 text-indigo-700 border-indigo-200/60',
      };
    case 'deslizador':
      return {
        label: 'Deslizador',
        icon: Compass,
        className: 'bg-amber-50 text-amber-700 border-amber-200/60',
      };
    default:
      return {
        label: tipo || 'Embarcación',
        icon: Ship,
        className: 'bg-slate-50 text-slate-700 border-slate-200/60',
      };
  }
}

/**
 * Reto opcional: Indicador de cupos disponibles con color (verde, amarillo, rojo)
 */
function getCuposIndicator(cupos) {
  const count = Number(cupos) || 0;
  if (count <= 0) {
    return {
      label: 'Agotado',
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-200/70',
      dotClass: 'bg-rose-500',
    };
  }
  if (count <= 4) {
    return {
      label: `${count} cupos (¡Últimos!)`,
      badgeClass: 'bg-red-50 text-red-700 border-red-200/70 animate-pulse',
      dotClass: 'bg-red-500',
    };
  }
  if (count <= 15) {
    return {
      label: `${count} cupos disponibles`,
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200/70',
      dotClass: 'bg-amber-500',
    };
  }
  return {
    label: `${count} cupos disponibles`,
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200/70',
    dotClass: 'bg-emerald-500',
  };
}

export default function SalidaCard({ salida, onEdit, onDelete }) {
  const { fecha, hora } = formatFechaHora(salida.fechaHora);
  const duracionTexto = formatDuracion(salida.duracionHoras);
  const tipoBadge = getTipoBadge(salida.tipo);
  const cuposInfo = getCuposIndicator(salida.cupos);
  const IconoTipo = tipoBadge.icon;

  return (
    <article className="group relative bg-white rounded-3xl p-5 sm:p-6 transition-all duration-300 hover:shadow-[0_12px_30px_rgba(0,0,0,0.06)] border border-black/[0.06] hover:border-black/[0.12] flex flex-col justify-between">
      <div>
        {/* Cabecera de la tarjeta: Empresa, Tipo y Acciones */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0 flex-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block truncate">
              {salida.empresa}
            </span>
            <h3 className="text-lg sm:text-xl font-semibold text-slate-900 tracking-tight truncate flex items-center gap-1.5 mt-0.5">
              <span>{salida.embarcacion || 'Embarcación fluvial'}</span>
            </h3>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Badge de tipo de nave */}
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full border ${tipoBadge.className}`}
            >
              <IconoTipo className="w-3 h-3" />
              <span>{tipoBadge.label}</span>
            </span>

            {/* Botón Editar */}
            <button
              onClick={() => onEdit(salida)}
              className="p-1.5 rounded-full text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
              title="Editar salida"
              aria-label="Editar salida"
            >
              <Pencil className="w-4 h-4" />
            </button>

            {/* Botón Eliminar */}
            <button
              onClick={() => onDelete(salida)}
              className="p-1.5 rounded-full text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
              title="Eliminar salida"
              aria-label="Eliminar salida"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Ruta: Origen (Iquitos) a Destino */}
        <div className="my-4 p-3.5 bg-slate-50/80 rounded-2xl border border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-slate-700 shadow-sm border border-slate-200/50">
              <Anchor className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
                Salida desde
              </p>
              <p className="text-xs font-medium text-slate-800 truncate max-w-[110px] sm:max-w-[140px]">
                {salida.puerto || 'Puerto Fluvial'}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center px-2">
            <Navigation className="w-3.5 h-3.5 text-blue-500 rotate-90" />
            <div className="w-8 h-[1px] bg-slate-200 my-0.5" />
            {duracionTexto && (
              <span className="text-[10px] text-slate-400 font-medium">
                {duracionTexto}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-right">
            <div>
              <p className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
                Destino
              </p>
              <p className="text-sm sm:text-base font-bold text-slate-900 truncate max-w-[110px] sm:max-w-[140px]">
                {salida.destino}
              </p>
            </div>
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-sm shadow-blue-500/20">
              <MapPin className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Fecha y Hora de Salida */}
        <div className="flex items-center justify-between text-xs text-slate-600 mb-3 px-1">
          <div className="flex items-center gap-1.5 font-medium">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>{fecha}</span>
            <span className="text-slate-300">•</span>
            <span className="font-semibold text-slate-900">{hora}</span>
          </div>

          {/* Indicador de Cupos con color (Verde, Amarillo, Rojo) */}
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-medium ${cuposInfo.badgeClass}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${cuposInfo.dotClass}`} />
            <span>{cuposInfo.label}</span>
          </div>
        </div>
      </div>

      {/* Pie de tarjeta: Precio en Soles */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between mt-1">
        <div className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
          <Users className="w-3.5 h-3.5" />
          <span>Pasaje por persona</span>
        </div>
        <div className="text-right">
          <span className="text-xs font-semibold text-slate-400 mr-1">S/</span>
          <span className="text-2xl font-bold tracking-tight text-slate-900">
            {Number(salida.precio).toFixed(2)}
          </span>
        </div>
      </div>
    </article>
  );
}
