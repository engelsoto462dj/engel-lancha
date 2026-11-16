import fs from 'fs';
import path from 'path';
import express from 'express';
import cors from 'cors';
import { requestLogger } from './middleware/logger.js';
import salidasRoutes from './routes/salidas.js';
import empresasRoutes from './routes/empresas.js';
import reservasRoutes from './routes/reservas.js';
import estadisticasRoutes from './routes/estadisticas.js';

// Carga segura de variables de entorno (.env)
try {
  if (typeof process.loadEnvFile === 'function' && fs.existsSync('.env')) {
    process.loadEnvFile('.env');
  } else if (fs.existsSync('.env')) {
    const envLines = fs.readFileSync('.env', 'utf-8').split('\n');
    for (const line of envLines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const [key, ...rest] = trimmed.split('=');
      if (key && !process.env[key.trim()]) {
        process.env[key.trim()] = rest.join('=').trim().replace(/^["']|["']$/g, '');
      }
    }
  }
} catch (envErr) {
  console.warn('Advertencia al cargar archivo .env:', envErr.message);
}

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globales requeridos
app.use(cors());
app.use(express.json());

// Middleware logger requerido que imprime metodo, ruta y tiempo de respuesta
app.use(requestLogger);

// Montar rutas de la API REST bajo el prefijo /api
app.use('/api', salidasRoutes);
app.use('/api', empresasRoutes);
app.use('/api', reservasRoutes);
app.use('/api', estadisticasRoutes);

// Ruta base de bienvenida y documentacion rapida
app.get('/', (req, res) => {
  res.json({
    sistema: 'LanchaYa Iquitos - Sistema Fluvial Full Stack',
    version: '2.0.0',
    estado: 'Servidor operativo en la cuenca amazonica',
    endpoints: [
      'GET /api/salidas (filtros: ?destino=&fecha=&tipo=&q=&precioMin=&precioMax=&orden=&dir=&page=&limit=)',
      'GET /api/salidas/:id',
      'POST /api/salidas',
      'PUT /api/salidas/:id',
      'PATCH /api/salidas/:id/estado',
      'DELETE /api/salidas/:id',
      'GET /api/destinos',
      'GET /api/empresas',
      'POST /api/empresas',
      'PUT /api/empresas/:id',
      'DELETE /api/empresas/:id',
      'GET /api/empresas/:id/salidas',
      'POST /api/salidas/:id/reservas',
      'GET /api/salidas/:id/reservas',
      'GET /api/reservas/:codigo',
      'DELETE /api/reservas/:id',
      'GET /api/estadisticas',
    ],
  });
});

// Manejador de rutas no encontradas (404) con formato uniforme
app.use((req, res) => {
  res.status(404).json({
    error: true,
    mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
  });
});

// Middleware global de manejo de errores uniforme
app.use((err, req, res, next) => {
  console.error('Error capturado en el servidor:', err);
  const status = err.status || 500;
  res.status(status).json({
    error: true,
    mensaje: err.message || 'Error interno del servidor.',
    details: err.details || null,
  });
});

// Iniciar servidor en el puerto configurado
const server = app.listen(PORT, () => {
  console.log(`[LanchaYa] Servidor backend Express activo en http://localhost:${PORT}`);
  console.log(`[LanchaYa] API REST lista en http://localhost:${PORT}/api/salidas`);
});

export default app;
