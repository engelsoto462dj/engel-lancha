import React from 'react';
import { Plus, Waves, Compass, RefreshCw } from 'lucide-react';

export default function Header({ onOpenNew, onRefresh, isRefreshing }) {
  return (
    <header className="sticky top-0 z-40 w-full apple-glass border-b border-black/[0.06] transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
        {/* Logotipo y Título de LanchaYa Iquitos */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 flex items-center justify-center text-white shadow-sm shadow-blue-500/25 ring-1 ring-black/5">
            <Waves className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 leading-none">
                LanchaYa
              </h1>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full border border-blue-200/50">
                Iquitos
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium hidden sm:block mt-0.5">
              Panel unificado de salidas fluviales por el Amazonas
            </p>
          </div>
        </div>

        {/* Acciones principales del encabezado */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Botón de refrescar datos */}
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="p-2 sm:px-3 sm:py-2 rounded-full text-slate-600 hover:text-slate-900 hover:bg-slate-100 active:scale-95 transition-all flex items-center gap-1.5 text-xs font-medium"
            title="Actualizar salidas"
            aria-label="Actualizar salidas"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-blue-600' : ''}`} />
            <span className="hidden sm:inline">Actualizar</span>
          </button>

          {/* Botón "+ Nueva Salida" estilo Apple */}
          <button
            onClick={onOpenNew}
            className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 shadow-sm shadow-blue-500/25 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Salida</span>
          </button>
        </div>
      </div>
    </header>
  );
}

