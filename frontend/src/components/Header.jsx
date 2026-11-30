import React from 'react';
import { Waves, Plus, RefreshCw, Moon, Sun, Ship, Building2, Ticket, BarChart3, Gauge, Camera } from 'lucide-react';

export default function Header({
  activeTab,
  onChangeTab,
  onOpenNewSalida,
  onOpenNewEmpresa,
  onRefresh,
  isRefreshing,
  darkMode,
  onToggleDarkMode,
}) {
  const tabs = [
    { id: 'salidas', label: 'Salidas', icon: Ship },
    { id: 'estimar', label: 'Estimar Tiempo', icon: Gauge },
    { id: 'clasificar', label: 'Clasificar Foto', icon: Camera },
    { id: 'empresas', label: 'Empresas', icon: Building2 },
    { id: 'reservas', label: 'Mis Reservas', icon: Ticket },
    { id: 'estadisticas', label: 'Panel', icon: BarChart3 },
  ];

  return (
    <header className="sticky top-0 z-40 w-full apple-glass border-b border-black/[0.06] dark:border-white/[0.08] transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="h-16 sm:h-20 flex items-center justify-between gap-3">
          {/* Logotipo y Título de LanchaYa Iquitos */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 flex items-center justify-center text-white shadow-sm shadow-blue-500/25 ring-1 ring-black/5 dark:ring-white/10 shrink-0">
              <Waves className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white leading-none">
                  LanchaYa
                </h1>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full border border-blue-200/50 dark:border-blue-700/50">
                  Iquitos
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium hidden md:block mt-0.5">
                Transporte fluvial por el río Amazonas y cuencas de Loreto
              </p>
            </div>
          </div>

          {/* Selector de pestañas central estilo iOS Segmented Control (pantallas medianas y grandes) */}
          <nav className="hidden sm:flex items-center bg-slate-200/60 dark:bg-zinc-800/80 p-1 rounded-2xl border border-black/[0.04] dark:border-white/[0.06]">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => onChangeTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    isSelected
                      ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Acciones principales: Modo Oscuro, Refrescar y Botón Nuevo */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Toggle Modo Oscuro iOS */}
            <button
              onClick={onToggleDarkMode}
              className="p-2 sm:p-2.5 rounded-full text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 active:scale-95 transition-all"
              title={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              aria-label="Alternar tema visual"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Botón de refrescar */}
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="p-2 sm:p-2.5 rounded-full text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 active:scale-95 transition-all"
              title="Actualizar datos del servidor"
              aria-label="Actualizar datos"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-blue-600' : ''}`} />
            </button>

            {/* Botón de acción principal contextual */}
            {activeTab === 'salidas' && (
              <button
                onClick={onOpenNewSalida}
                className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 shadow-sm shadow-blue-500/25 transition-all shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden xs:inline">Nueva Salida</span>
                <span className="xs:hidden">Salida</span>
              </button>
            )}

            {activeTab === 'empresas' && (
              <button
                onClick={onOpenNewEmpresa}
                className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 shadow-sm shadow-blue-500/25 transition-all shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden xs:inline">Nueva Empresa</span>
                <span className="xs:hidden">Empresa</span>
              </button>
            )}
          </div>
        </div>

        {/* Barra de pestañas móvil iOS (bajo el encabezado en celulares) */}
        <div className="flex sm:hidden items-center justify-around py-2 border-t border-black/[0.04] dark:border-white/[0.06]">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onChangeTab(tab.id)}
                className={`flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-xl text-[11px] font-semibold transition-all ${
                  isSelected
                    ? 'text-blue-600 dark:text-blue-400 font-bold'
                    : 'text-slate-500 dark:text-zinc-400'
                }`}
              >
                <Icon className={`w-4 h-4 ${isSelected ? 'text-blue-600 dark:text-blue-400' : ''}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
