/**
 * Servicio API para LanchaYa Iquitos
 * Conexión centralizada al backend Express (puerto 3000)
 */

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' && window.location.hostname === 'localhost' && window.location.port === '5173'
    ? '/api'
    : 'http://localhost:3000/api');

async function handleResponse(response) {
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type');
  const isJson = contentType && contentType.includes('application/json');
  const data = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const errorMsg =
      (isJson && data && (data.mensaje || data.error || data.message)) ||
      `Error ${response.status}: ${response.statusText}`;
    const error = new Error(errorMsg);
    error.status = response.status;
    error.details = isJson && data ? data.details : null;
    error.data = data;
    throw error;
  }

  // Si tiene headers de paginación y la respuesta es un arreglo, adjuntar metadatos
  const totalCount = response.headers.get('x-total-count');
  if (totalCount !== null && Array.isArray(data)) {
    data.totalCount = parseInt(totalCount, 10);
    data.totalPages = parseInt(response.headers.get('x-total-pages') || '1', 10);
    data.currentPage = parseInt(response.headers.get('x-current-page') || '1', 10);
  }

  return data;
}

/* ==================== SALIDAS FLUVIALES ==================== */

/**
 * Obtener listado de salidas con filtros opcionales
 * @param {Object} params - { destino, fecha, tipo, q, precioMin, precioMax, orden, dir, rango, page, limit }
 */
export async function getSalidas(params = {}) {
  const searchParams = new URLSearchParams();
  if (params.destino) searchParams.append('destino', params.destino);
  if (params.fecha) searchParams.append('fecha', params.fecha);
  if (params.tipo && params.tipo !== 'todos') searchParams.append('tipo', params.tipo);
  if (params.q) searchParams.append('q', params.q);
  if (params.precioMin !== undefined && params.precioMin !== '') searchParams.append('precioMin', params.precioMin);
  if (params.precioMax !== undefined && params.precioMax !== '') searchParams.append('precioMax', params.precioMax);
  if (params.orden) searchParams.append('orden', params.orden);
  if (params.dir) searchParams.append('dir', params.dir);
  if (params.rango) searchParams.append('rango', params.rango);
  if (params.page !== undefined) searchParams.append('page', params.page);
  if (params.limit !== undefined) searchParams.append('limit', params.limit);

  const query = searchParams.toString();
  const url = `${API_BASE_URL}/salidas${query ? `?${query}` : ''}`;
  const response = await fetch(url);
  return handleResponse(response);
}

export async function getSalidaById(id) {
  const response = await fetch(`${API_BASE_URL}/salidas/${id}`);
  return handleResponse(response);
}

export async function getDestinos() {
  const response = await fetch(`${API_BASE_URL}/destinos`);
  return handleResponse(response);
}

export async function createSalida(salidaData) {
  const response = await fetch(`${API_BASE_URL}/salidas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(salidaData),
  });
  return handleResponse(response);
}

export async function updateSalida(id, salidaData) {
  const response = await fetch(`${API_BASE_URL}/salidas/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(salidaData),
  });
  return handleResponse(response);
}

export async function updateSalidaEstado(id, estado) {
  const response = await fetch(`${API_BASE_URL}/salidas/${id}/estado`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ estado }),
  });
  return handleResponse(response);
}

export async function deleteSalida(id) {
  const response = await fetch(`${API_BASE_URL}/salidas/${id}`, {
    method: 'DELETE',
  });
  return handleResponse(response);
}

/* ==================== EMPRESAS FLUVIALES ==================== */

export async function getEmpresas() {
  const response = await fetch(`${API_BASE_URL}/empresas`);
  return handleResponse(response);
}

export async function getEmpresaById(id) {
  const response = await fetch(`${API_BASE_URL}/empresas/${id}`);
  return handleResponse(response);
}

export async function getSalidasByEmpresa(id) {
  const response = await fetch(`${API_BASE_URL}/empresas/${id}/salidas`);
  return handleResponse(response);
}

export async function createEmpresa(empresaData) {
  const response = await fetch(`${API_BASE_URL}/empresas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(empresaData),
  });
  return handleResponse(response);
}

export async function updateEmpresa(id, empresaData) {
  const response = await fetch(`${API_BASE_URL}/empresas/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(empresaData),
  });
  return handleResponse(response);
}

export async function deleteEmpresa(id) {
  const response = await fetch(`${API_BASE_URL}/empresas/${id}`, {
    method: 'DELETE',
  });
  return handleResponse(response);
}

/* ==================== RESERVAS DE CUPOS ==================== */

export async function createReserva(salidaId, reservaData) {
  const response = await fetch(`${API_BASE_URL}/salidas/${salidaId}/reservas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(reservaData),
  });
  return handleResponse(response);
}

export async function getReservasBySalida(salidaId) {
  const response = await fetch(`${API_BASE_URL}/salidas/${salidaId}/reservas`);
  return handleResponse(response);
}

export async function getReservaByCodigo(codigo) {
  const cleanCodigo = encodeURIComponent(codigo.trim());
  const response = await fetch(`${API_BASE_URL}/reservas/${cleanCodigo}`);
  return handleResponse(response);
}

export async function getAllReservas() {
  const response = await fetch(`${API_BASE_URL}/reservas`);
  return handleResponse(response);
}

export async function deleteReserva(id) {
  const response = await fetch(`${API_BASE_URL}/reservas/${id}`, {
    method: 'DELETE',
  });
  return handleResponse(response);
}

/* ==================== ESTADÍSTICAS ==================== */

export async function getEstadisticas() {
  const response = await fetch(`${API_BASE_URL}/estadisticas`);
  return handleResponse(response);
}
