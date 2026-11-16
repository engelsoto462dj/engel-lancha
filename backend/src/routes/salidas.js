import { Router } from 'express';
import {
  getSalidas,
  getSalidaById,
  createSalida,
  updateSalida,
  updateSalidaEstado,
  deleteSalida,
  getDestinos,
} from '../controllers/salidas.controller.js';

const router = Router();

// Endpoint de destinos: GET /api/destinos
router.get('/destinos', getDestinos);

// Endpoints CRUD de salidas: /api/salidas
router.get('/salidas', getSalidas);
router.get('/salidas/:id', getSalidaById);
router.post('/salidas', createSalida);
router.put('/salidas/:id', updateSalida);
router.patch('/salidas/:id/estado', updateSalidaEstado);
router.delete('/salidas/:id', deleteSalida);

export default router;
