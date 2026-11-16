import crypto from 'crypto';
import { readJson, writeJson, FILES } from '../utils/db.js';
import { validateReserva } from '../validators.js';

// Helper para generar código de reserva corto tipo "LY-4F7K2"
function generateCodigoReserva() {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let randomPart = '';
  for (let i = 0; i < 5; i++) {
    const randIndex = crypto.randomInt(0, chars.length);
    randomPart += chars[randIndex];
  }
  return `LY-${randomPart}`;
}

// POST /api/salidas/:id/reservas
export async function createReserva(req, res, next) {
  try {
    const salidaId = parseInt(req.params.id, 10);
    if (Number.isNaN(salidaId)) {
      return res.status(400).json({ error: true, mensaje: 'El ID de la salida debe ser un número válido.' });
    }

    const errors = validateReserva(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: true, mensaje: errors.join(' '), details: errors });
    }

    const cantidadPasajes = parseInt(req.body.cantidadPasajes, 10);

    const salidas = await readJson(FILES.SALIDAS);
    const salidaIndex = salidas.findIndex((s) => s.id === salidaId);

    if (salidaIndex === -1) {
      return res.status(404).json({ error: true, mensaje: `Salida fluvial con ID ${salidaId} no encontrada.` });
    }

    const salida = salidas[salidaIndex];

    // Regla: una salida zarpó o cancelada no acepta reservas
    const estadoSalida = (salida.estado || 'programada').toLowerCase();
    if (estadoSalida === 'zarpó' || estadoSalida === 'zarpo' || estadoSalida === 'cancelada') {
      return res.status(400).json({
        error: true,
        mensaje: `No se pueden realizar reservas para una salida en estado "${salida.estado}".`,
      });
    }

    // Regla: Validar que haya cupos suficientes; al reservar se descuentan de cupos (responder 409 si no alcanza)
    const cuposDisponibles = Number(salida.cupos) || 0;
    if (cuposDisponibles < cantidadPasajes) {
      return res.status(409).json({
        error: true,
        mensaje: `No hay cupos suficientes disponibles. Cupos restantes: ${cuposDisponibles}, solicitados: ${cantidadPasajes}.`,
        cuposDisponibles,
      });
    }

    // Descontar cupos de la salida
    salida.cupos = cuposDisponibles - cantidadPasajes;
    salidas[salidaIndex] = salida;

    // Generar código de reserva único
    const reservas = await readJson(FILES.RESERVAS);
    let codigo = generateCodigoReserva();
    while (reservas.some((r) => r.codigo === codigo)) {
      codigo = generateCodigoReserva();
    }

    const nextId = reservas.length > 0 ? Math.max(...reservas.map((r) => r.id || 0)) + 1 : 1;
    const nuevaReserva = {
      id: nextId,
      codigo,
      salidaId,
      nombre: req.body.nombre.trim(),
      dni: req.body.dni.trim(),
      telefono: req.body.telefono.trim(),
      cantidadPasajes,
      fechaReserva: new Date().toISOString(),
      salida: {
        empresa: salida.empresa,
        embarcacion: salida.embarcacion,
        destino: salida.destino,
        puerto: salida.puerto,
        fechaHora: salida.fechaHora,
        precioUnitario: salida.precio,
        totalPagar: salida.precio * cantidadPasajes,
      },
    };

    reservas.push(nuevaReserva);

    // Guardar ambos archivos JSON
    await writeJson(FILES.SALIDAS, salidas);
    await writeJson(FILES.RESERVAS, reservas);

    res.status(201).json(nuevaReserva);
  } catch (err) {
    next(err);
  }
}

// GET /api/salidas/:id/reservas
export async function getReservasBySalida(req, res, next) {
  try {
    const salidaId = parseInt(req.params.id, 10);
    if (Number.isNaN(salidaId)) {
      return res.status(400).json({ error: true, mensaje: 'El ID de la salida debe ser un número válido.' });
    }

    const reservas = await readJson(FILES.RESERVAS);
    const filtradas = reservas.filter((r) => r.salidaId === salidaId);

    res.status(200).json(filtradas);
  } catch (err) {
    next(err);
  }
}

// GET /api/reservas/:codigo (para que el pasajero consulte su reserva)
export async function getReservaByCodigo(req, res, next) {
  try {
    const { codigo } = req.params;
    if (!codigo || !codigo.trim()) {
      return res.status(400).json({ error: true, mensaje: 'Debe ingresar un código de reserva.' });
    }

    const reservas = await readJson(FILES.RESERVAS);
    const busquedaCodigo = codigo.trim().toUpperCase();
    const reserva = reservas.find((r) => r.codigo.toUpperCase() === busquedaCodigo);

    if (!reserva) {
      return res.status(404).json({ error: true, mensaje: `No se encontró ninguna reserva con el código "${codigo}".` });
    }

    // Enriquecer con datos actualizados de la salida
    const salidas = await readJson(FILES.SALIDAS);
    const salida = salidas.find((s) => s.id === reserva.salidaId);

    res.status(200).json({
      ...reserva,
      salidaInfo: salida || null,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/reservas (listado general)
export async function getAllReservas(req, res, next) {
  try {
    const reservas = await readJson(FILES.RESERVAS);
    res.status(200).json(reservas);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/reservas/:id (al cancelar, el cupo vuelve)
export async function deleteReserva(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: true, mensaje: 'El ID de la reserva debe ser un número válido.' });
    }

    const reservas = await readJson(FILES.RESERVAS);
    const index = reservas.findIndex((r) => r.id === id);

    if (index === -1) {
      return res.status(404).json({ error: true, mensaje: `Reserva con ID ${id} no encontrada.` });
    }

    const reserva = reservas[index];

    // Reintegrar cupos a la salida
    const salidas = await readJson(FILES.SALIDAS);
    const salidaIndex = salidas.findIndex((s) => s.id === reserva.salidaId);

    if (salidaIndex !== -1) {
      const salida = salidas[salidaIndex];
      salida.cupos = (Number(salida.cupos) || 0) + Number(reserva.cantidadPasajes);
      salidas[salidaIndex] = salida;
      await writeJson(FILES.SALIDAS, salidas);
    }

    // Eliminar la reserva
    reservas.splice(index, 1);
    await writeJson(FILES.RESERVAS, reservas);

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
