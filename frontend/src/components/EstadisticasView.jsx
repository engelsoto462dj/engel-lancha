import React, { useState, useEffect } from 'react';
import { Ship, Building2, Ticket, DollarSign, BarChart3, TrendingUp, Users, Compass, Zap } from 'lucide-react';
import { getEstadisticas } from '../services/api';

export default function EstadisticasView() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        setError(null);
        const data = await getEstadisticas();
        setStats(data);
      } catch (err) {
        setError(err.message || 'Error al cargar las estadísticas del sistema.');
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 bg-white dark:bg-zinc-900 rounded-3xl" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 bg-white dark:bg-zinc-900 rounded-2xl" />
          ))}
        </div>
        <div className="h-64 bg-white dark:bg-zinc-900 rounded-3xl" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 text-center text-xs text-rose-500">
        <p>{error || 'No se pudieron obtener las estadísticas.'}</p>
      </div>
    );
  }

  // Gráfico 1: Salidas por Destino
  const salidasPorDestino = stats.salidasPorDestino || [];
  const maxSalidasDestino = Math.max(1, ...salidasPorDestino.map((d) => d.total));

  // Gráfico 2: Salidas por Tipo
  const salidasPorTipo = stats.salidasPorTipo || [];
  const maxSalidasTipo = Math.max(1, ...salidasPorTipo.map((t) => t.total));

  // Gráfico 3: Precio promedio por destino
  const preciosDestino = stats.precioPromedioPorDestino || [];
  const maxPrecio = Math.max(1, ...preciosDestino.map((p) => p.precioPromedio));

  return (
    <div className="space-y-6">
      {/* Banner de Cabecera */}
      <section className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-black/[0.06] dark:border-white/[0.08] shadow-apple-sm">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-semibold mb-2">
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Métricas en Tiempo Real</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Panel de Control y Métricas Fluviales
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-1">
          Análisis del flujo de pasajeros, rutas más demandadas y tarifas promedio en los puertos de Iquitos.
        </p>
      </section>

      {/* 4 Tarjetas Métricas KPI estilo Apple Health */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Salidas */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-4 sm:p-5 border border-black/[0.06] dark:border-white/[0.08] shadow-apple-sm flex flex-col justify-between">
          <div className="w-9 h-9 rounded-2xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3">
            <Ship className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-semibold text-slate-400 dark:text-zinc-500 tracking-wider">
              Total Salidas
            </p>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-0.5">
              {stats.totalSalidas}
            </p>
          </div>
        </div>

        {/* Empresas Activas */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-4 sm:p-5 border border-black/[0.06] dark:border-white/[0.08] shadow-apple-sm flex flex-col justify-between">
          <div className="w-9 h-9 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-semibold text-slate-400 dark:text-zinc-500 tracking-wider">
              Empresas
            </p>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-0.5">
              {stats.totalEmpresas}
            </p>
          </div>
        </div>

        {/* Cupos Reservados */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-4 sm:p-5 border border-black/[0.06] dark:border-white/[0.08] shadow-apple-sm flex flex-col justify-between">
          <div className="w-9 h-9 rounded-2xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
            <Ticket className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-semibold text-slate-400 dark:text-zinc-500 tracking-wider">
              Cupos Reservados
            </p>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-0.5">
              {stats.cuposReservados}
            </p>
          </div>
        </div>

        {/* Cupos Libres */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-4 sm:p-5 border border-black/[0.06] dark:border-white/[0.08] shadow-apple-sm flex flex-col justify-between">
          <div className="w-9 h-9 rounded-2xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-3">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-semibold text-slate-400 dark:text-zinc-500 tracking-wider">
              Cupos Libres
            </p>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-0.5">
              {stats.cuposDisponiblesTotal}
            </p>
          </div>
        </div>
      </div>

      {/* Gráfico 1: Salidas por Destino Fluvial */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-black/[0.06] dark:border-white/[0.08] shadow-apple-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              Frecuencia de Salidas por Destino
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Distribución de embarcaciones según puerto de llegada en la región
            </p>
          </div>
          <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-3 py-1 rounded-full">
            {salidasPorDestino.length} Destinos
          </span>
        </div>

        {/* Barras de progreso horizontales estilo Apple */}
        <div className="space-y-3.5">
          {salidasPorDestino.map((item) => {
            const porcentaje = Math.round((item.total / maxSalidasDestino) * 100);
            return (
              <div key={item.destino} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-800 dark:text-zinc-200">{item.destino}</span>
                  <span className="text-blue-600 dark:text-blue-400 font-bold">
                    {item.total} {item.total === 1 ? 'salida' : 'salidas'}
                  </span>
                </div>
                <div className="w-full h-3 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-700 ease-out"
                    style={{ width: `${porcentaje}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Grid: Gráfico 2 (Salidas por tipo) + Gráfico 3 (Precios promedio) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Distribución por Tipo de Nave */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-black/[0.06] dark:border-white/[0.08] shadow-apple-sm">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight mb-1">
            Distribución por Tipo de Nave
          </h3>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mb-6">
            Proporción de rápidos, lanchas y deslizadores
          </p>

          <div className="space-y-4">
            {salidasPorTipo.map((item) => {
              const porcentaje = Math.round((item.total / maxSalidasTipo) * 100);
              const isRapido = item.tipo === 'rapido';
              const isLancha = item.tipo === 'lancha';
              const colorClass = isRapido
                ? 'from-blue-500 to-blue-600'
                : isLancha
                ? 'from-indigo-500 to-indigo-600'
                : 'from-amber-500 to-amber-600';

              return (
                <div key={item.tipo} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold capitalize">
                    <span className="text-slate-800 dark:text-zinc-200">{item.tipo}</span>
                    <span className="text-slate-600 dark:text-zinc-400">{item.total} naves</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${colorClass} rounded-full transition-all duration-700`}
                      style={{ width: `${porcentaje}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tarifas Promedio por Destino */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-black/[0.06] dark:border-white/[0.08] shadow-apple-sm">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight mb-1">
            Precio Promedio del Pasaje
          </h3>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mb-6">
            Tarifa referencial en Soles (S/) por cada ruta fluvial
          </p>

          <div className="space-y-3.5">
            {preciosDestino.map((item) => {
              const porcentaje = Math.round((item.precioPromedio / maxPrecio) * 100);
              return (
                <div key={item.destino} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-800 dark:text-zinc-200">{item.destino}</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                      S/ {item.precioPromedio.toFixed(2)}
                    </span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full transition-all duration-700"
                      style={{ width: `${porcentaje}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
