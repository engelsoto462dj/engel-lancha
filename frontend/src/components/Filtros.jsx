import React from 'react';
import {
  Search,
  X,
  RotateCcw,
  Calendar,
  MapPin,
  SlidersHorizontal,
  DollarSign,
  ArrowUpDown,
  Clock,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export default function Filtros({
  destinos = [],
  filters,
  onChangeFilter,
  onResetFilters,
  totalResultados,
  page,
  totalPages,
  onPrevPage,
  onNextPage,
}) {
  const tipos = [
    { value: 'todos', label: 'Todos' },
    { value: 'rapido', label: 'Rápidos' },
    { value: 'lancha', label: 'Lanchas' },
    { value: 'deslizador', label: 'Deslizadores' },
  ];

  const ordenOpciones = [
    { value: 'fecha-asc', label: 'Fecha más próxima' },
    { value: 'fecha-desc', label: 'Fecha más lejana' },
    { value: 'precio-asc', label: 'Precio: menor a mayor' },
    { value: 'precio-desc', label: 'Precio: mayor a menor' },
    { value: 'duracion-asc', label: 'Menor duración' },
  ];

  const filtrosActivos = [
    Boolean(filters.destino),
    Boolean(filters.fecha),
    filters.tipo && filters.tipo !== 'todos',
    Boolean(filters.q),
    Boolean(filters.precioMin),
    Boolean(filters.precioMax),
    filters.rango && filters.rango !== 'todos',
  ].filter(Boolean).length;

  function handleOrdenChange(e) {
    const [orden, dir] = e.target.value.split('-');
    onChangeFilter('orden', orden);
    onChangeFilter('dir', dir);
  }

  const currentOrdenVal = `${filters.orden || 'fecha'}-${filters.dir || 'asc'}`;

  return (
    <section className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl rounded-3xl p-5 sm:p-6 border border-black/[0.06] dark:border-white/[0.08] shadow-[0_4px_20px_rgba(0,0,0,0.03)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)] mb-6 transition-all">
      {/* Fila 1: Buscador Spotlight + Botón Limpiar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between mb-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.q || ''}
            onChange={(e) => onChangeFilter('q', e.target.value)}
            placeholder="Buscar por empresa o embarcación (ej. Itaya, Don José)..."
            className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700 rounded-full pl-10 pr-9 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
          {filters.q && (
            <button
              onClick={() => onChangeFilter('q', '')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 rounded-full"
              aria-label="Borrar búsqueda"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filtros rápidos: "Solo salidas de hoy" y "Próximas 48 horas" */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => onChangeFilter('rango', filters.rango === 'hoy' ? '' : 'hoy')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              filters.rango === 'hoy'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700'
            }`}
          >
            Hoy
          </button>
          <button
            type="button"
            onClick={() => onChangeFilter('rango', filters.rango === '48h' ? '' : '48h')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              filters.rango === '48h'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700'
            }`}
          >
            Próximas 48h
          </button>

          {filtrosActivos > 0 && (
            <button
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium text-slate-600 dark:text-zinc-300 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 active:scale-95 transition-all shrink-0"
              title="Restablecer todos los filtros"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Limpiar ({filtrosActivos})</span>
            </button>
          )}
        </div>
      </div>

      {/* Fila 2: Destino, Fecha, Rango de Precio y Orden */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
        {/* Destino */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1 ml-1">
            Destino
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={filters.destino || ''}
              onChange={(e) => onChangeFilter('destino', e.target.value)}
              className="w-full appearance-none bg-slate-50 dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700 rounded-2xl pl-9 pr-8 py-2 text-xs font-semibold text-slate-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
            >
              <option value="">Todos los destinos</option>
              {destinos.map((dest) => (
                <option key={dest} value={dest}>
                  {dest}
                </option>
              ))}
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">
              ▼
            </div>
          </div>
        </div>

        {/* Fecha */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1 ml-1">
            Fecha de salida
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              value={filters.fecha || ''}
              onChange={(e) => onChangeFilter('fecha', e.target.value)}
              className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700 rounded-2xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
            />
          </div>
        </div>

        {/* Rango de Precio (?precioMin=&precioMax=) */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1 ml-1">
            Rango de Precio (S/)
          </label>
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min="0"
              placeholder="Mín"
              value={filters.precioMin || ''}
              onChange={(e) => onChangeFilter('precioMin', e.target.value)}
              className="w-1/2 bg-slate-50 dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700 rounded-2xl px-2.5 py-2 text-xs font-semibold text-slate-800 dark:text-zinc-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
            <span className="text-slate-400">-</span>
            <input
              type="number"
              min="0"
              placeholder="Máx"
              value={filters.precioMax || ''}
              onChange={(e) => onChangeFilter('precioMax', e.target.value)}
              className="w-1/2 bg-slate-50 dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700 rounded-2xl px-2.5 py-2 text-xs font-semibold text-slate-800 dark:text-zinc-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>
        </div>

        {/* Ordenar por (?orden=&dir=) */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1 ml-1">
            Ordenar salidas
          </label>
          <div className="relative">
            <ArrowUpDown className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={currentOrdenVal}
              onChange={handleOrdenChange}
              className="w-full appearance-none bg-slate-50 dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700 rounded-2xl pl-9 pr-8 py-2 text-xs font-semibold text-slate-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
            >
              {ordenOpciones.map((opc) => (
                <option key={opc.value} value={opc.value}>
                  {opc.label}
                </option>
              ))}
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">
              ▼
            </div>
          </div>
        </div>
      </div>

      {/* Fila 3: Tipo de nave (Segmented control) y Paginación */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-zinc-800">
        {/* Segmented control tipo de nave */}
        <div className="bg-slate-100 dark:bg-zinc-800 p-1 rounded-2xl flex items-center gap-1 border border-slate-200/60 dark:border-zinc-700">
          {tipos.map((item) => {
            const isSelected = (filters.tipo || 'todos') === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => onChangeFilter('tipo', item.value)}
                className={`flex-1 sm:flex-initial px-3 py-1 text-xs font-semibold rounded-xl transition-all ${
                  isSelected
                    ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Paginación estilo Apple (6 salidas por página, botones Anterior / Siguiente) */}
        <div className="flex items-center justify-between sm:justify-end gap-2 text-xs">
          <span className="text-slate-400 dark:text-zinc-500 font-medium">
            Página <strong className="text-slate-800 dark:text-zinc-200">{page}</strong> de{' '}
            <strong className="text-slate-800 dark:text-zinc-200">{totalPages || 1}</strong> ({totalResultados} salidas)
          </span>

          <div className="flex items-center gap-1">
            <button
              onClick={onPrevPage}
              disabled={page <= 1}
              className="p-1.5 rounded-full border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              title="Página anterior"
              aria-label="Página anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={onNextPage}
              disabled={page >= totalPages}
              className="p-1.5 rounded-full border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              title="Página siguiente"
              aria-label="Página siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
