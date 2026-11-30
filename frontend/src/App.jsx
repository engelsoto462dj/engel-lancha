import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import StatsBar from './components/StatsBar';
import Filtros from './components/Filtros';
import SalidaCard from './components/SalidaCard';
import SalidaForm from './components/SalidaForm';
import SalidaDetalleModal from './components/SalidaDetalleModal';
import ReservaModal from './components/ReservaModal';
import EmpresasView from './components/EmpresasView';
import EmpresaFormModal from './components/EmpresaFormModal';
import ReservasView from './components/ReservasView';
import EstadisticasView from './components/EstadisticasView';
import EstimarTiempo from './pages/EstimarTiempo';
import ClasificarFoto from './pages/ClasificarFoto';
import ConfirmModal from './components/ConfirmModal';
import Toast from './components/Toast';
import {
  getSalidas,
  getDestinos,
  getEmpresas,
  createSalida,
  updateSalida,
  updateSalidaEstado,
  deleteSalida,
  createEmpresa,
  updateEmpresa,
  deleteEmpresa,
} from './services/api';
import { WifiOff, SearchX, Plus, Sparkles, Ship } from 'lucide-react';

const STORAGE_FILTERS_KEY = 'lanchaya_filtros_v2';
const STORAGE_THEME_KEY = 'lanchaya_theme_v2';
const ITEMS_PER_PAGE = 6;

export default function App() {
  // Pestaña activa ('salidas' | 'estimar' | 'clasificar' | 'empresas' | 'reservas' | 'estadisticas')
  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window !== 'undefined') {
      if (window.location.pathname === '/clasificar') return 'clasificar';
      if (window.location.pathname === '/estimar') return 'estimar';
    }
    return 'salidas';
  });

  const handleTabChange = useCallback((tabId) => {
    setActiveTab(tabId);
    if (typeof window !== 'undefined') {
      let targetPath = '/';
      if (tabId === 'clasificar') targetPath = '/clasificar';
      else if (tabId === 'estimar') targetPath = '/estimar';
      if (window.location.pathname !== targetPath) {
        window.history.pushState(null, '', targetPath);
      }
    }
  }, []);

  useEffect(() => {
    const onPop = () => {
      if (window.location.pathname === '/clasificar') {
        setActiveTab('clasificar');
      } else if (window.location.pathname === '/estimar') {
        setActiveTab('estimar');
      } else {
        setActiveTab('salidas');
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Modo Oscuro (iOS Dark Mode)
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem(STORAGE_THEME_KEY) === 'dark';
  });

  // Datos del backend
  const [salidas, setSalidas] = useState([]);
  const [destinos, setDestinos] = useState([]);
  const [empresas, setEmpresas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorConexion, setErrorConexion] = useState(null);

  // Paginación
  const [page, setPage] = useState(1);

  // Filtros con persistencia en localStorage
  const [filters, setFilters] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_FILTERS_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Ignorar error de parsing
    }
    return {
      destino: '',
      fecha: '',
      tipo: 'todos',
      q: '',
      precioMin: '',
      precioMax: '',
      orden: 'fecha',
      dir: 'asc',
      rango: '',
    };
  });

  // Modales y estados
  const [isFormSalidaOpen, setIsFormSalidaOpen] = useState(false);
  const [editingSalida, setEditingSalida] = useState(null);
  const [deletingSalida, setDeletingSalida] = useState(null);
  const [detailSalida, setDetailSalida] = useState(null);
  const [reservarSalida, setReservarSalida] = useState(null);

  const [isFormEmpresaOpen, setIsFormEmpresaOpen] = useState(false);
  const [editingEmpresa, setEditingEmpresa] = useState(null);
  const [deletingEmpresa, setDeletingEmpresa] = useState(null);

  const [isDeleting, setIsDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  // Sincronizar clase dark en documentElement
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem(STORAGE_THEME_KEY, 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem(STORAGE_THEME_KEY, 'light');
    }
  }, [darkMode]);

  // Guardar filtros en localStorage cuando cambien
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FILTERS_KEY, JSON.stringify(filters));
    } catch {
      // Ignore
    }
  }, [filters]);

  // Cargar destinos únicos
  const cargarDestinos = useCallback(async () => {
    try {
      const data = await getDestinos();
      setDestinos(data || []);
    } catch (err) {
      console.error('Error al cargar destinos:', err);
    }
  }, []);

  // Cargar empresas
  const cargarEmpresas = useCallback(async () => {
    try {
      const data = await getEmpresas();
      setEmpresas(data || []);
    } catch (err) {
      console.error('Error al cargar empresas:', err);
    }
  }, []);

  // Cargar salidas aplicando filtros y ordenación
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
    cargarEmpresas();
    cargarSalidas();
  }, [cargarDestinos, cargarEmpresas, cargarSalidas]);

  // Cambiar filtros
  function handleFilterChange(key, value) {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
    setPage(1); // Reiniciar a página 1 al cambiar filtros
  }

  // Restablecer filtros
  function handleResetFilters() {
    setFilters({
      destino: '',
      fecha: '',
      tipo: 'todos',
      q: '',
      precioMin: '',
      precioMax: '',
      orden: 'fecha',
      dir: 'asc',
      rango: '',
    });
    setPage(1);
    try {
      localStorage.removeItem(STORAGE_FILTERS_KEY);
    } catch {
      // Ignore
    }
  }

  // Guardar salida (crear o editar)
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
    await cargarSalidas();
    await cargarDestinos();
  }

  // Cambiar estado de salida (PATCH)
  async function handleChangeSalidaEstado(id, nuevoEstado) {
    try {
      await updateSalidaEstado(id, nuevoEstado);
      setToast({
        type: 'success',
        message: `Estado de la salida actualizado a "${nuevoEstado}".`,
      });
      await cargarSalidas();
    } catch (err) {
      setToast({
        type: 'error',
        message: err.message || 'Error al cambiar el estado de la salida.',
      });
    }
  }

  // Confirmar eliminación de salida
  async function handleConfirmDeleteSalida(id) {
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

  // Guardar empresa (crear o editar)
  async function handleSaveEmpresa(payload, id) {
    if (id) {
      await updateEmpresa(id, payload);
      setToast({
        type: 'success',
        message: 'Datos de la empresa naviera actualizados.',
      });
    } else {
      await createEmpresa(payload);
      setToast({
        type: 'success',
        message: 'Nueva empresa fluvial registrada con éxito.',
      });
    }
    await cargarEmpresas();
  }

  // Confirmar eliminación de empresa (con manejo de 409 si tiene salidas futuras)
  async function handleConfirmDeleteEmpresa(id) {
    try {
      setIsDeleting(true);
      await deleteEmpresa(id);
      setToast({
        type: 'success',
        message: 'Empresa eliminada del directorio.',
      });
      setDeletingEmpresa(null);
      await cargarEmpresas();
    } catch (err) {
      setToast({
        type: 'error',
        message: err.message || 'No se pudo eliminar la empresa fluvial.',
      });
    } finally {
      setIsDeleting(false);
    }
  }

  // Filtrar salidas por empresa desde el directorio
  function handleFilterByEmpresa(empresaNombre) {
    setFilters((prev) => ({
      ...prev,
      q: empresaNombre,
    }));
    setActiveTab('salidas');
  }

  // Paginación en cliente sobre las salidas filtradas
  const totalItems = salidas.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE) || 1;
  const paginatedSalidas = salidas.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f5f7] dark:bg-black text-[#1d1d1f] dark:text-[#f5f5f7] transition-colors duration-200">
      {/* Toast Notification flotante estilo Dynamic Island */}
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Encabezado estilo Apple Glass */}
      <Header
        activeTab={activeTab}
        onChangeTab={handleTabChange}
        onOpenNewSalida={() => {
          setEditingSalida(null);
          setIsFormSalidaOpen(true);
        }}
        onOpenNewEmpresa={() => {
          setEditingEmpresa(null);
          setIsFormEmpresaOpen(true);
        }}
        onRefresh={() => {
          cargarSalidas();
          cargarDestinos();
          cargarEmpresas();
        }}
        isRefreshing={loading}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
      />

      {/* Contenido principal */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* PESTAÑA 1: SALIDAS FLUVIALES */}
        {activeTab === 'salidas' && (
          <div>
            {/* Banner hero amigable para viajeros del puerto */}
            <section className="mb-6 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-[#0a2540] to-blue-950 text-white relative overflow-hidden shadow-apple">
              <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-x-10 translate-y-10">
                <Ship className="w-80 h-80" />
              </div>
              <div className="relative z-10 max-w-xl">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-blue-200 text-xs font-semibold backdrop-blur-md mb-3 border border-white/10">
                  <Sparkles className="w-3.5 h-3.5 text-blue-300" />
                  <span>Conexión Fluvial de Iquitos</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Salidas, Rápidos y Lanchas
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                  Consulta en tiempo real horarios, empresas, puertos de zarpe y tarifas hacia Nauta, Requena, Yurimaguas, Santa Rosa y toda la cuenca del río Amazonas.
                </p>
              </div>
            </section>

            {/* Barra de métricas rápidas */}
            {!errorConexion && <StatsBar salidas={salidas} destinosCount={destinos.length} />}

            {/* Panel de Filtros y Búsqueda Avanzada */}
            <Filtros
              destinos={destinos}
              filters={filters}
              onChangeFilter={handleFilterChange}
              onResetFilters={handleResetFilters}
              totalResultados={salidas.length}
              page={page}
              totalPages={totalPages}
              onPrevPage={() => setPage((p) => Math.max(1, p - 1))}
              onNextPage={() => setPage((p) => Math.min(totalPages, p + 1))}
            />

            {/* Error de conexión */}
            {errorConexion && (
              <div className="p-8 sm:p-12 rounded-3xl bg-white dark:bg-zinc-900 border border-rose-100 dark:border-rose-900/50 text-center shadow-apple max-w-xl mx-auto my-8">
                <div className="w-14 h-14 rounded-full bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4 border border-rose-200/50">
                  <WifiOff className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Error de conexión</h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-2 leading-relaxed">{errorConexion}</p>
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

            {/* Skeletons de carga */}
            {!errorConexion && loading && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 animate-pulse">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-slate-100 dark:border-zinc-800 shadow-apple-sm space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="space-y-2 flex-1">
                        <div className="h-3 bg-slate-100 dark:bg-zinc-800 rounded-full w-24" />
                        <div className="h-5 bg-slate-200 dark:bg-zinc-750 rounded-full w-40" />
                      </div>
                      <div className="h-6 bg-slate-100 dark:bg-zinc-800 rounded-full w-16" />
                    </div>
                    <div className="h-16 bg-slate-50 dark:bg-zinc-850 rounded-2xl" />
                    <div className="flex justify-between items-center pt-2">
                      <div className="h-4 bg-slate-100 dark:bg-zinc-800 rounded-full w-28" />
                      <div className="h-7 bg-slate-200 dark:bg-zinc-750 rounded-full w-20" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Lista vacía */}
            {!errorConexion && !loading && salidas.length === 0 && (
              <div className="p-8 sm:p-14 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 text-center shadow-apple my-6 max-w-lg mx-auto">
                <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500 flex items-center justify-center mx-auto mb-4">
                  <SearchX className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">No se encontraron salidas</h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-2 leading-relaxed">
                  No hay salidas fluviales que coincidan con los filtros seleccionados. Intenta modificar los términos de búsqueda o limpiar los filtros.
                </p>
                <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2">
                  <button
                    onClick={handleResetFilters}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-full text-xs font-semibold text-slate-700 dark:text-zinc-300 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors"
                  >
                    Limpiar filtros
                  </button>
                  <button
                    onClick={() => {
                      setEditingSalida(null);
                      setIsFormSalidaOpen(true);
                    }}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-all flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Registrar nueva salida</span>
                  </button>
                </div>
              </div>
            )}

            {/* Cuadrícula de tarjetas paginadas */}
            {!errorConexion && !loading && salidas.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {paginatedSalidas.map((salida) => (
                  <SalidaCard
                    key={salida.id}
                    salida={salida}
                    onEdit={(s) => {
                      setEditingSalida(s);
                      setIsFormSalidaOpen(true);
                    }}
                    onDelete={(s) => setDeletingSalida(s)}
                    onOpenDetail={(s) => setDetailSalida(s)}
                    onOpenReservar={(s) => setReservarSalida(s)}
                    onChangeEstado={handleChangeSalidaEstado}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* PESTAÑA 2: EMPRESAS FLUVIALES */}
        {activeTab === 'empresas' && (
          <EmpresasView
            empresas={empresas}
            salidas={salidas}
            onOpenNewEmpresa={() => {
              setEditingEmpresa(null);
              setIsFormEmpresaOpen(true);
            }}
            onEditEmpresa={(emp) => {
              setEditingEmpresa(emp);
              setIsFormEmpresaOpen(true);
            }}
            onDeleteEmpresa={(emp) => setDeletingEmpresa(emp)}
            onFilterByEmpresa={handleFilterByEmpresa}
          />
          )}

          {/* PESTAÑA 3: MIS RESERVAS / CONSULTAR POR CÓDIGO */}
          {activeTab === 'reservas' && (
            <ReservasView
              onToast={(t) => setToast(t)}
              onRefreshSalidas={() => {
                cargarSalidas();
                cargarEmpresas();
              }}
            />
          )}

          {/* PESTAÑA: ESTIMAR TIEMPO CON MACHINE LEARNING */}
          {activeTab === 'estimar' && <EstimarTiempo />}

        {/* PESTAÑA: CLASIFICADOR DE EMBARCACIONES (TEACHABLE MACHINE / VISION T08) */}
        {activeTab === 'clasificar' && <ClasificarFoto />}

          {/* PESTAÑA: CLASIFICADOR DE EMBARCACIONES (TEACHABLE MACHINE / VISION T08) */}
          {activeTab === 'clasificar' && <ClasificarFoto />}

          {/* PESTAÑA 4: PANEL DE ESTADÍSTICAS */}
          {activeTab === 'estadisticas' && <EstadisticasView />}
        </main>

        {/* Modal / Sheet Formulario de Salida */}
        <SalidaForm
          isOpen={isFormSalidaOpen}
          onClose={() => setIsFormSalidaOpen(false)}
          onSave={handleSaveSalida}
          editingSalida={editingSalida}
          empresas={empresas}
        />

        {/* Modal Formulario de Empresa */}
        <EmpresaFormModal
          isOpen={isFormEmpresaOpen}
          onClose={() => setIsFormEmpresaOpen(false)}
          onSave={handleSaveEmpresa}
          editingEmpresa={editingEmpresa}
        />

        {/* Modal de Detalle de Salida con cuenta regresiva */}
        <SalidaDetalleModal
          isOpen={Boolean(detailSalida)}
          onClose={() => setDetailSalida(null)}
        salida={detailSalida}
        onOpenReservar={(s) => setReservarSalida(s)}
      />

      {/* Modal de Reserva de Cupos */}
      <ReservaModal
        isOpen={Boolean(reservarSalida)}
        onClose={() => setReservarSalida(null)}
        salida={reservarSalida}
        onSuccessReserva={() => {
          cargarSalidas();
        }}
      />

      {/* Modal de Confirmación para eliminar Salida */}
      <ConfirmModal
        isOpen={Boolean(deletingSalida)}
        onClose={() => setDeletingSalida(null)}
        onConfirm={handleConfirmDeleteSalida}
        salida={deletingSalida}
        isDeleting={isDeleting}
      />

      {/* Modal de Confirmación para eliminar Empresa */}
      {deletingEmpresa && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 dark:bg-black/60 backdrop-blur-md flex items-center justify-center p-4 transition-all">
          <div className="w-full max-w-sm bg-white dark:bg-zinc-900 rounded-3xl shadow-apple-modal border border-black/5 dark:border-white/10 p-6 text-center">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              ¿Eliminar empresa fluvial?
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-2 leading-relaxed">
              Estás a punto de eliminar <strong className="text-slate-800 dark:text-zinc-200">{deletingEmpresa.razonSocial}</strong>. Si tiene salidas futuras programadas, el sistema rechazará la eliminación.
            </p>
            <div className="mt-6 flex gap-2">
              <button
                onClick={() => setDeletingEmpresa(null)}
                className="flex-1 py-2.5 px-4 rounded-full text-xs font-semibold text-slate-600 dark:text-zinc-300 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-750"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleConfirmDeleteEmpresa(deletingEmpresa.id)}
                disabled={isDeleting}
                className="flex-1 py-2.5 px-4 rounded-full text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 active:scale-95 transition-all shadow-sm shadow-rose-500/25 flex items-center justify-center gap-1.5"
              >
                {isDeleting ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pie de página elegante estilo Apple */}
      <footer className="mt-12 border-t border-black/[0.06] dark:border-white/[0.06] bg-white/60 dark:bg-zinc-950/60 py-6 text-center text-xs text-slate-400 dark:text-zinc-500">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© 2026 LanchaYa Iquitos — Información fluvial oficial y colaborativa.</p>
          <p className="text-[11px] text-slate-400 dark:text-zinc-500">
            Desarrollado por Engel Soto • Conectividad para la Amazonía Peruana
          </p>
        </div>
      </footer>
    </div>
  );
}
