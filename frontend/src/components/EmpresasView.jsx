import React, { useState } from 'react';
import { Building2, CreditCard, Phone, Anchor, Pencil, Trash2, Ship, Plus, AlertCircle } from 'lucide-react';

export default function EmpresasView({
  empresas = [],
  salidas = [],
  onOpenNewEmpresa,
  onEditEmpresa,
  onDeleteEmpresa,
  onFilterByEmpresa,
}) {
  return (
    <div className="space-y-6">
      {/* Barra superior de Empresas */}
      <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl rounded-3xl p-5 sm:p-6 border border-black/[0.06] dark:border-white/[0.08] shadow-apple-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block">
            Directorio Oficial
          </span>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Empresas y Agencias Fluviales
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
            Navieras autorizadas para zarpe desde puertos de Iquitos ({empresas.length} registradas)
          </p>
        </div>

        <button
          onClick={onOpenNewEmpresa}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 shadow-sm shadow-blue-500/25 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Empresa</span>
        </button>
      </div>

      {/* Grid de tarjetas de empresas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {empresas.map((empresa) => {
          // Contar salidas asociadas a esta empresa
          const salidasCount = salidas.filter(
            (s) => s.empresaId === empresa.id || (s.empresa && s.empresa.toLowerCase() === empresa.razonSocial.toLowerCase())
          ).length;

          return (
            <article
              key={empresa.id}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-5 sm:p-6 border border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.12] dark:hover:border-white/[0.15] shadow-apple-sm hover:shadow-[0_12px_30px_rgba(0,0,0,0.06)] dark:hover:shadow-[0_12px_30px_rgba(0,0,0,0.3)] transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-800">
                    <Building2 className="w-5 h-5" />
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onEditEmpresa(empresa)}
                      className="p-1.5 rounded-full text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"
                      title="Editar empresa"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteEmpresa(empresa)}
                      className="p-1.5 rounded-full text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                      title="Eliminar empresa"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight leading-snug">
                  {empresa.razonSocial}
                </h3>

                <div className="mt-3 space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-slate-600 dark:text-zinc-400">
                    <CreditCard className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500" />
                    <span>RUC: <strong className="font-mono text-slate-800 dark:text-zinc-200">{empresa.ruc}</strong></span>
                  </div>

                  <div className="flex items-center gap-2 text-slate-600 dark:text-zinc-400">
                    <Phone className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500" />
                    <span>Contacto: <span className="font-medium text-slate-800 dark:text-zinc-200">{empresa.telefono}</span></span>
                  </div>

                  <div className="flex items-center gap-2 text-slate-600 dark:text-zinc-400">
                    <Anchor className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500" />
                    <span>Puerto Base: <span className="font-medium text-slate-800 dark:text-zinc-200">{empresa.puertoBase}</span></span>
                  </div>
                </div>
              </div>

              {/* Pie de tarjeta con salidas programadas */}
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                  <strong>{salidasCount}</strong> {salidasCount === 1 ? 'salida activa' : 'salidas activas'}
                </span>

                <button
                  onClick={() => onFilterByEmpresa(empresa.razonSocial)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
                >
                  <Ship className="w-3.5 h-3.5" />
                  <span>Ver itinerario</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
