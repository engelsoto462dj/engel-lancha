import React from 'react';
import { Search, X, RotateCcw, Calendar, MapPin, SlidersHorizontal } from 'lucide-react';

export default function Filtros({
  destinos,
  filters,
  onChangeFilter,
  onResetFilters,
  totalResultados,
}) {
  const tipos = [
    { value: 'todos', label: 'Todos' },
    { value: 'rapido', label: 'Rápidos' },
    { value: 'lancha', label: 'Lanchas' },
    { value: 'deslizador', label: 'Deslizadores' },
  ];

  // Contar cuántos filtros están activos
  const filtrosActivos = [
    Boolean(filters.destino),
    Boolean(filters.fecha),
    filters.tipo && filters.tipo !== 'todos',
    Boolean(filters.q),
  ].filter(Boolean).length;

  return (
    <section className="bg-white/90 backdrop-blur-xl rounded-3xl p-4 sm:p-6 border border-black/[0.06] shadow-[0_4px_20px_rgba(0,0,0,0.03)] mb-6 transition-all">
      {/* Barra superior con Buscador Spotlight y Limpiar filtros */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between mb-4">
        {/* Reto Opcional: Búsqueda por texto (empresa o embarcación) */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.q || ''}
            onChange={(e) => onChangeFilter('q', e.target.value)}
            placeholder="Buscar por empresa o embarcación..."
            className="w-full bg-slate-50 border border-slate-200/80 rounded-full pl-10 pr-9 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
          {filters.q && (
            <button
              onClick={() => onChangeFilter('q', '')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full"
              aria-label="Borrar búsqueda"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Botón de limpiar filtros con contador */}
        {filtrosActivos > 0 && (
          <button
            onClick={onResetFilters}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 active:scale-95 transition-all self-end sm:self-auto shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restablecer ({filtrosActivos})</span>
          </button>
        )}
      </div>

      {/* Fila de controles: Destino, Fecha y Tipo de embarcación */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {/* Filtro por Destino (llenado desde /api/destinos) */}
        <div className="relative">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1 ml-1">
            Destino fluvial
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={filters.destino || ''}
              onChange={(e) => onChangeFilter('destino', e.target.value)}
              className="w-full appearance-none bg-slate-50 border border-slate-200/80 rounded-2xl pl-10 pr-9 py-2.5 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
            >
              <option value="">Todos los destinos</option>
              {destinos.map((dest) => (
                <option key={dest} value={dest}>
                  {dest}
                </option>
              ))}
            </select>
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-xs">
              ▼
            </div>
          </div>
        </div>

        {/* Filtro por Fecha */}
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1 ml-1">
            Fecha de salida
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              value={filters.fecha || ''}
              onChange={(e) => onChangeFilter('fecha', e.target.value)}
              className="w-full bg-slate-50 border border-slate-200/80 rounded-2xl pl-10 pr-3 py-2 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
            />
          </div>
        </div>

        {/* Segmented control tipo Apple para Selección de Tipo de embarcación */}
        <div className="sm:col-span-2 lg:col-span-1">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1 ml-1">
            Tipo de nave
          </label>
          <div className="bg-slate-100/80 p-1 rounded-2xl flex items-center gap-1 border border-slate-200/60">
            {tipos.map((item) => {
              const isSelected = (filters.tipo || 'todos') === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => onChangeFilter('tipo', item.value)}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Pequeña barra inferior de resultados activos */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
        <span className="flex items-center gap-1.5">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Mostrando <strong>{totalResultados}</strong> {totalResultados === 1 ? 'salida disponible' : 'salidas disponibles'}</span>
        </span>
        {filters.fecha && (
          <span className="text-[11px] bg-slate-100 px-2 py-0.5 rounded-md text-slate-600 font-medium">
            Fecha: {filters.fecha}
          </span>
        )}
      </div>
    </section>
  );
}

