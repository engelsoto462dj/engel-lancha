import express from 'express';
import cors from 'cors';
import salidasRoutes from './routes/salidas.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares obligatorios
app.use(cors());
app.use(express.json());

// Logger simple para desarrollo
app.use((req, res, next) => {
  const timestamp = new Date().toLocaleTimeString('es-PE', { hour12: false });
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
  next();
});

// Rutas principales de la API REST
app.use('/api', salidasRoutes);

// Ruta de bienvenida / salud
app.get('/', (req, res) => {
  res.json({
    message: '🚢 Bienvenido a la API REST de LanchaYa Iquitos',
    version: '1.0.0',
    endpoints: [
      'GET /api/salidas (filtros: ?destino=&fecha=&tipo=&q=)',
      'GET /api/salidas/:id',
      'POST /api/salidas',
      'PUT /api/salidas/:id',
      'DELETE /api/salidas/:id',
      'GET /api/destinos',
    ],
  });
});

// Manejador de rutas no encontradas (404)
app.use((req, res) => {
  res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
});

// Middleware de manejo de errores global
app.use((err, req, res, next) => {
  console.error('❌ Error capturado en el servidor:', err);
  const status = err.status || 500;
  res.status(status).json({
    error: err.message || 'Error interno del servidor.',
  });
});

// Iniciar servidor en el puerto 3000
app.listen(PORT, () => {
  console.log(`✅ Servidor LanchaYa ejecutándose en: http://localhost:${PORT}`);
  console.log(`📡 Endpoints disponibles en: http://localhost:${PORT}/api/salidas`);
});
