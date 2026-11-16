import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import StatsBar from './components/StatsBar';
import Filtros from './components/Filtros';
import SalidaCard from './components/SalidaCard';
import SalidaForm from './components/SalidaForm';
import ConfirmModal from './components/ConfirmModal';
import Toast from './components/Toast';
import {
  getSalidas,
  getDestinos,
  createSalida,
  updateSalida,
  deleteSalida,
} from './services/api';
import { WifiOff, AlertCircle, Ship, SearchX, Plus, Sparkles } from 'lucide-react';

export default function App() {
  const [salidas, setSalidas] = useState([]);
  const [destinos, setDestinos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorConexion, setErrorConexion] = useState(null);

  // Filtros de búsqueda
  const [filters, setFilters] = useState({
    destino: '',
    fecha: '',
    tipo: 'todos',
    q: '',
  });

  // Modales y estados
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSalida, setEditingSalida] = useState(null);
  const [deletingSalida, setDeletingSalida] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  // Cargar lista de destinos únicos (para el select dinámico)
  const cargarDestinos = useCallback(async () => {
    try {
      const data = await getDestinos();
      setDestinos(data || []);
    } catch (err) {
      console.error('Error al cargar destinos:', err);
    }
  }, []);

  // Cargar salidas aplicando los filtros actuales
  const cargarSalidas = useCallback(async () => {
    try {
      setLoading(true);
      setErrorConexion(null);
      const data = await getSalidas(filters);
      setSalidas(data || []);
    } catch (err) {
      console.error('Error al conectar con la API de salidas:', err);
      setErrorConexion(
        'No se pudo conectar con el servidor de LanchaYa en Iquitos. Asegúrate de que el backend esté en ejecución en el puerto 3000.'
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Carga inicial
  useEffect(() => {
    cargarDestinos();
  }, [cargarDestinos]);

  useEffect(() => {
    cargarSalidas();
  }, [cargarSalidas]);

  // Manejo de cambios en los filtros
  function handleFilterChange(key, value) {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  // Restablecer filtros a valores iniciales
  function handleResetFilters() {
    setFilters({
      destino: '',
      fecha: '',
      tipo: 'todos',
      q: '',
    });
  }

  // Abrir modal de creación
  function handleOpenCreate() {
    setEditingSalida(null);
    setIsFormOpen(true);
  }

  // Abrir modal de edición
  function handleOpenEdit(salida) {
    setEditingSalida(salida);
    setIsFormOpen(true);
  }

  // Guardar (Crear o Actualizar)
  async function handleSaveSalida(payload, id) {
    if (id) {
      await updateSalida(id, payload);
      setToast({
        type: 'success',
        message: 'Salida fluvial actualizada correctamente.',
      });
    } else {
      await createSalida(payload);
      setToast({
        type: 'success',
        message: 'Nueva salida fluvial registrada con éxito.',
      });
    }
    // Refrescar lista y destinos
    await cargarSalidas();
    await cargarDestinos();
  }

  // Abrir modal de confirmación de eliminación
  function handleOpenDelete(salida) {
    setDeletingSalida(salida);
  }

  // Confirmar eliminación
  async function handleConfirmDelete(id) {
    try {
      setIsDeleting(true);
      await deleteSalida(id);
      setToast({
        type: 'success',
        message: 'La salida ha sido eliminada del itinerario.',
      });
      setDeletingSalida(null);
      await cargarSalidas();
      await cargarDestinos();
    } catch (err) {
      setToast({
        type: 'error',
        message: err.message || 'Error al eliminar la salida.',
      });
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f5f7]">
      {/* Toast Notification flotante estilo Dynamic Island */}
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Encabezado estilo Apple Glass */}
      <Header
        onOpenNew={handleOpenCreate}
        onRefresh={() => {
          cargarSalidas();
          cargarDestinos();
        }}
        isRefreshing={loading}
      />

      {/* Contenido principal */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Banner hero informativo amigable para viajeros del puerto */}
        <section className="mb-6 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-[#0a2540] to-blue-950 text-white relative overflow-hidden shadow-apple">
          <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-x-10 translate-y-10">
            <Ship className="w-80 h-80" />
          </div>
          <div className="relative z-10 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-blue-200 text-xs font-semibold backdrop-blur-md mb-3 border border-white/10">
              <Sparkles className="w-3.5 h-3.5 text-blue-300" />
              <span>Conexión Fluvial Amazónica</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Salidas y Rápidos desde Iquitos
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
              Consulta en tiempo real horarios, empresas, puertos de zarpe y precios actualizados hacia Nauta, Requena, Yurimaguas, Santa Rosa y toda la cuenca del Amazonas.
            </p>
          </div>
        </section>

        {/* Barra de métricas rápidas */}
        {!errorConexion && (
          <StatsBar salidas={salidas} destinosCount={destinos.length} />
        )}

        {/* Panel de Filtros y Búsqueda */}
        <Filtros
          destinos={destinos}
          filters={filters}
          onChangeFilter={handleFilterChange}
          onResetFilters={handleResetFilters}
          totalResultados={salidas.length}
        />

        {/* Estado 1: Error de conexión con el backend */}
        {errorConexion && (
          <div className="p-8 sm:p-12 rounded-3xl bg-white border border-rose-100 text-center shadow-apple max-w-xl mx-auto my-8">
            <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4 border border-rose-200/50">
              <WifiOff className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              Error de conexión
            </h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              {errorConexion}
            </p>
            <button
              onClick={() => {
                cargarSalidas();
                cargarDestinos();
              }}
              className="mt-6 px-6 py-2.5 rounded-full text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 transition-all shadow-sm shadow-blue-500/25"
            >
              Reintentar conexión
            </button>
          </div>
        )}

        {/* Estado 2: Estado de Carga (Skeletons pulidos estilo Apple) */}
        {!errorConexion && loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 animate-pulse">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="bg-white rounded-3xl p-6 border border-slate-100 shadow-apple-sm space-y-4"
              >
                <div className="flex justify-between items-start">
                  <div className="space-y-2 flex-1">
                    <div className="h-3 bg-slate-100 rounded-full w-24" />
                    <div className="h-5 bg-slate-200 rounded-full w-40" />
                  </div>
                  <div className="h-6 bg-slate-100 rounded-full w-16" />
                </div>
                <div className="h-16 bg-slate-50 rounded-2xl" />
                <div className="flex justify-between items-center pt-2">
                  <div className="h-4 bg-slate-100 rounded-full w-28" />
                  <div className="h-7 bg-slate-200 rounded-full w-20" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Estado 3: Lista vacía (sin resultados para los filtros) */}
        {!errorConexion && !loading && salidas.length === 0 && (
          <div className="p-8 sm:p-14 rounded-3xl bg-white border border-slate-100 text-center shadow-apple my-6 max-w-lg mx-auto">
            <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
              <SearchX className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              No se encontraron salidas
            </h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              No hay salidas registradas que coincidan con los filtros seleccionados. Intenta cambiar de destino, fecha o borrar el texto de búsqueda.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2">
              <button
                onClick={handleResetFilters}
                className="w-full sm:w-auto px-5 py-2.5 rounded-full text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Limpiar filtros
              </button>
              <button
                onClick={handleOpenCreate}
                className="w-full sm:w-auto px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-all flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Registrar nueva salida</span>
              </button>
            </div>
          </div>
        )}

        {/* Estado 4: Cuadrícula de Tarjetas con datos */}
        {!errorConexion && !loading && salidas.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {salidas.map((salida) => (
              <SalidaCard
                key={salida.id}
                salida={salida}
                onEdit={handleOpenEdit}
                onDelete={handleOpenDelete}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modal / Sheet de Registro y Edición */}
      <SalidaForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSaveSalida}
        editingSalida={editingSalida}
      />

      {/* Modal de Confirmación de Eliminación */}
      <ConfirmModal
        isOpen={Boolean(deletingSalida)}
        onClose={() => setDeletingSalida(null)}
        onConfirm={handleConfirmDelete}
        salida={deletingSalida}
        isDeleting={isDeleting}
      />

      {/* Pie de página elegante estilo Apple */}
      <footer className="mt-12 border-t border-black/[0.06] bg-white/60 py-6 text-center text-xs text-slate-400">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© 2026 LanchaYa Iquitos — Información fluvial oficial y colaborativa.</p>
          <p className="text-[11px] text-slate-400">
            Diseñado para conectividad en puertos fluviales del Amazonas
          </p>
        </div>
      </footer>
    </div>
  );
}
