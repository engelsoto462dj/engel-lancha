/**
 * validators.js - Reglas de validacion centralizadas para LanchaYa Iquitos
 */

export const TIPOS_VALIDOS = ['lancha', 'rapido', 'deslizador'];
export const ESTADOS_VALIDOS = ['programada', 'abordando', 'zarpó', 'cancelada'];

/**
 * Validar payload para Salida Fluvial
 */
export function validateSalida(payload, isCreating = true) {
  const errors = [];
  const {
    empresa,
    empresaId,
    destino,
    puerto,
    fechaHora,
    precio,
    tipo,
    cupos,
    duracionHoras,
    estado,
  } = payload;

  if (!empresa || typeof empresa !== 'string' || !empresa.trim()) {
    errors.push('El campo "empresa" es obligatorio.');
  }

  if (empresaId !== undefined && empresaId !== null) {
    const numEmpId = Number(empresaId);
    if (Number.isNaN(numEmpId) || numEmpId <= 0) {
      errors.push('El campo "empresaId" debe ser un número válido.');
    }
  }

  if (!destino || typeof destino !== 'string' || !destino.trim()) {
    errors.push('El campo "destino" es obligatorio.');
  }

  if (!puerto || typeof puerto !== 'string' || !puerto.trim()) {
    errors.push('El campo "puerto" es obligatorio.');
  }

  if (!fechaHora || typeof fechaHora !== 'string' || !fechaHora.trim()) {
    errors.push('El campo "fechaHora" es obligatorio.');
  } else {
    const dateObj = new Date(fechaHora);
    if (Number.isNaN(dateObj.getTime())) {
      errors.push('El formato de "fechaHora" es inválido.');
    } else if (isCreating) {
      // Tolerancia de 5 minutos
      const now = new Date();
      now.setMinutes(now.getMinutes() - 5);
      if (dateObj < now) {
        errors.push('La fecha y hora de salida no puede estar en el pasado.');
      }
    }
  }

  const numPrecio = Number(precio);
  if (precio === undefined || precio === null || Number.isNaN(numPrecio) || numPrecio <= 0) {
    errors.push('El campo "precio" es obligatorio y debe ser un número mayor a 0.');
  }

  if (!tipo || typeof tipo !== 'string' || !TIPOS_VALIDOS.includes(tipo.toLowerCase().trim())) {
    errors.push(`El campo "tipo" solo acepta: ${TIPOS_VALIDOS.join(', ')}.`);
  }

  if (cupos !== undefined && cupos !== null) {
    const numCupos = Number(cupos);
    if (Number.isNaN(numCupos) || numCupos < 0) {
      errors.push('El campo "cupos" debe ser un número mayor o igual a 0.');
    }
  }

  if (duracionHoras !== undefined && duracionHoras !== null) {
    const numDuracion = Number(duracionHoras);
    if (Number.isNaN(numDuracion) || numDuracion <= 0) {
      errors.push('El campo "duracionHoras" debe ser un número mayor a 0.');
    }
  }

  if (estado !== undefined && estado !== null) {
    if (!ESTADOS_VALIDOS.includes(estado.toLowerCase().trim())) {
      errors.push(`El campo "estado" solo acepta: ${ESTADOS_VALIDOS.join(', ')}.`);
    }
  }

  return errors;
}

/**
 * Validar payload para Empresa Fluvial
 */
export function validateEmpresa(payload) {
  const errors = [];
  const { razonSocial, ruc, telefono, puertoBase } = payload;

  if (!razonSocial || typeof razonSocial !== 'string' || !razonSocial.trim()) {
    errors.push('La razón social de la empresa es obligatoria.');
  }

  if (!ruc || typeof ruc !== 'string') {
    errors.push('El RUC es obligatorio y debe contener 11 dígitos.');
  } else {
    const cleanRuc = ruc.trim();
    if (!/^\d{11}$/.test(cleanRuc)) {
      errors.push('El RUC debe tener exactamente 11 dígitos numéricos.');
    }
  }

  if (!telefono || typeof telefono !== 'string' || !telefono.trim()) {
    errors.push('El teléfono de contacto es obligatorio.');
  }

  if (!puertoBase || typeof puertoBase !== 'string' || !puertoBase.trim()) {
    errors.push('El puerto base es obligatorio.');
  }

  return errors;
}

/**
 * Validar payload para Reserva de Pasajes
 */
export function validateReserva(payload) {
  const errors = [];
  const { nombre, dni, telefono, cantidadPasajes } = payload;

  if (!nombre || typeof nombre !== 'string' || !nombre.trim()) {
    errors.push('El nombre del pasajero es obligatorio.');
  }

  if (!dni || typeof dni !== 'string') {
    errors.push('El DNI es obligatorio y debe contener 8 dígitos.');
  } else {
    const cleanDni = dni.trim();
    if (!/^\d{8}$/.test(cleanDni)) {
      errors.push('El DNI debe tener exactamente 8 dígitos numéricos.');
    }
  }

  if (!telefono || typeof telefono !== 'string' || !telefono.trim()) {
    errors.push('El teléfono de contacto es obligatorio.');
  }

  const numPasajes = Number(cantidadPasajes);
  if (cantidadPasajes === undefined || Number.isNaN(numPasajes) || numPasajes < 1 || !Number.isInteger(numPasajes)) {
    errors.push('La cantidad de pasajes debe ser un número entero mayor o igual a 1.');
  }

  return errors;
}

/**
 * Validar estado de salida
 */
export function validateEstado(estado) {
  if (!estado || typeof estado !== 'string') {
    return `El estado es obligatorio. Opciones válidas: ${ESTADOS_VALIDOS.join(', ')}.`;
  }
  const cleanEstado = estado.toLowerCase().trim();
  if (!ESTADOS_VALIDOS.includes(cleanEstado)) {
    return `Estado inválido. Opciones válidas: ${ESTADOS_VALIDOS.join(', ')}.`;
  }
  return null;
}
