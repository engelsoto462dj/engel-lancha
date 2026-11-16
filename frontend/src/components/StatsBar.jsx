import React from 'react';
import { Ship, MapPin, Tag, Sparkles } from 'lucide-react';

export default function StatsBar({ salidas, destinosCount }) {
  const total = salidas.length;
  const precioMin = total > 0 ? Math.min(...salidas.map((s) => Number(s.precio) || 0)) : 0;
  const cuposTotales = salidas.reduce((acc, s) => acc + (Number(s.cupos) || 0), 0);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
      <div className="bg-white/80 backdrop-blur-md rounded-2xl p-3.5 border border-black/[0.05] shadow-apple-sm flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
          <Ship className="w-4 h-4" />
        </div>
        <div>
          <p className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
            Salidas activas
          </p>
          <p className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
            {total}
          </p>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-md rounded-2xl p-3.5 border border-black/[0.05] shadow-apple-sm flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
          <MapPin className="w-4 h-4" />
        </div>
        <div>
          <p className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
            Destinos
          </p>
          <p className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
            {destinosCount}
          </p>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-md rounded-2xl p-3.5 border border-black/[0.05] shadow-apple-sm flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <Tag className="w-4 h-4" />
        </div>
        <div>
          <p className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
            Pasajes desde
          </p>
          <p className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
            S/ {precioMin > 0 ? precioMin.toFixed(0) : '--'}
          </p>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-md rounded-2xl p-3.5 border border-black/[0.05] shadow-apple-sm flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4" />
        </div>
        <div>
          <p className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
            Cupos libres
          </p>
          <p className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
            {cuposTotales}
          </p>
        </div>
      </div>
    </div>
  );
}

