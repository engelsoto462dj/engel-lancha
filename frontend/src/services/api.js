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
    const errorMessage =
      (isJson && data && (data.error || data.message)) ||
      `Error ${response.status}: ${response.statusText}`;
    const error = new Error(errorMessage);
    error.status = response.status;
    error.details = isJson && data ? data.details : null;
    throw error;
  }

  return data;
}

/**
 * Obtener listado de salidas con filtros opcionales
 * @param {Object} params - { destino, fecha, tipo, q }
 */
export async function getSalidas(params = {}) {
  const searchParams = new URLSearchParams();
  if (params.destino) searchParams.append('destino', params.destino);
  if (params.fecha) searchParams.append('fecha', params.fecha);
  if (params.tipo && params.tipo !== 'todos') searchParams.append('tipo', params.tipo);
  if (params.q) searchParams.append('q', params.q);

  const query = searchParams.toString();
  const url = `${API_BASE_URL}/salidas${query ? `?${query}` : ''}`;
  const response = await fetch(url);
  return handleResponse(response);
}

/**
 * Obtener detalle de una salida por su ID
 * @param {number|string} id
 */
export async function getSalidaById(id) {
  const response = await fetch(`${API_BASE_URL}/salidas/${id}`);
  return handleResponse(response);
}

/**
 * Obtener listado único de destinos
 */
export async function getDestinos() {
  const response = await fetch(`${API_BASE_URL}/destinos`);
  return handleResponse(response);
}

/**
 * Registrar una nueva salida
 * @param {Object} salidaData
 */
export async function createSalida(salidaData) {
  const response = await fetch(`${API_BASE_URL}/salidas`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(salidaData),
  });
  return handleResponse(response);
}

/**
 * Actualizar una salida existente
 * @param {number|string} id
 * @param {Object} salidaData
 */
export async function updateSalida(id, salidaData) {
  const response = await fetch(`${API_BASE_URL}/salidas/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(salidaData),
  });
  return handleResponse(response);
}

/**
 * Eliminar una salida
 * @param {number|string} id
 */
export async function deleteSalida(id) {
  const response = await fetch(`${API_BASE_URL}/salidas/${id}`, {
    method: 'DELETE',
  });
  return handleResponse(response);
}
