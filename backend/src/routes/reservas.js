import { Router } from 'express';
import {
  createReserva,
  getReservasBySalida,
  getReservaByCodigo,
  getAllReservas,
  deleteReserva,
} from '../controllers/reservas.controller.js';

const router = Router();

// Endpoints vinculados a reservas de salidas
router.post('/salidas/:id/reservas', createReserva);
router.get('/salidas/:id/reservas', getReservasBySalida);

// Endpoints de reservas directas
router.get('/reservas', getAllReservas);
router.get('/reservas/:codigo', getReservaByCodigo);
router.delete('/reservas/:id', deleteReserva);

export default router;
