import { Router } from 'express';
import {
  getEmpresas,
  getEmpresaById,
  getSalidasByEmpresa,
  createEmpresa,
  updateEmpresa,
  deleteEmpresa,
} from '../controllers/empresas.controller.js';

const router = Router();

router.get('/empresas', getEmpresas);
router.get('/empresas/:id', getEmpresaById);
router.get('/empresas/:id/salidas', getSalidasByEmpresa);
router.post('/empresas', createEmpresa);
router.put('/empresas/:id', updateEmpresa);
router.delete('/empresas/:id', deleteEmpresa);

export default router;
