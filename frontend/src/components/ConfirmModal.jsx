import React from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';

export default function ConfirmModal({ isOpen, onClose, onConfirm, salida, isDeleting }) {
  if (!isOpen || !salida) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 backdrop-blur-md flex items-center justify-center p-4 transition-all">
      <div 
        className="w-full max-w-sm bg-white rounded-3xl shadow-apple-modal border border-black/5 p-6 text-center transform transition-all"
        role="alertdialog"
        aria-modal="true"
      >
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4 border border-rose-100">
          <Trash2 className="w-6 h-6" />
        </div>

        <h3 className="text-lg font-bold text-slate-900 tracking-tight">
          ¿Eliminar esta salida fluvial?
        </h3>

        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
          Estás a punto de eliminar la salida de <strong className="text-slate-800">{salida.embarcacion || salida.empresa}</strong> con destino a <strong className="text-slate-800">{salida.destino}</strong>. Esta acción no se puede deshacer.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="flex-1 py-2.5 px-4 rounded-full text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onConfirm(salida.id)}
            disabled={isDeleting}
            className="flex-1 py-2.5 px-4 rounded-full text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 active:scale-95 transition-all shadow-sm shadow-rose-500/25 flex items-center justify-center gap-1.5"
          >
            {isDeleting ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Eliminando...</span>
              </>
            ) : (
              <span>Eliminar</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

