import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, '..', 'data', 'salidas.json');

const TIPOS_VALIDOS = ['lancha', 'rapido', 'deslizador'];

// Helper para leer datos del archivo JSON
async function readData() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.writeFile(DATA_FILE, JSON.stringify([], null, 2), 'utf-8');
      return [];
    }
    throw err;
  }
}

// Helper para persistir datos en el archivo JSON
async function writeData(data) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// Función de validación de datos de salida
function validateSalida(payload, isCreating = true) {
  const errors = [];
  const { empresa, destino, puerto, fechaHora, precio, tipo, cupos, duracionHoras } = payload;

  if (!empresa || typeof empresa !== 'string' || !empresa.trim()) {
    errors.push('El campo "empresa" es obligatorio.');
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
      // Validar que no esté en el pasado (con tolerancia de 5 minutos por desfase horario de red)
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

  return errors;
}

// GET /api/salidas
// Query params: ?destino=&fecha=&tipo=&q=
export async function getSalidas(req, res, next) {
  try {
    const { destino, fecha, tipo, q } = req.query;
    let salidas = await readData();

    // Filtro por destino (coincidencia insensible a mayúsculas/minúsculas)
    if (destino && destino.trim()) {
      salidas = salidas.filter(
        (s) => s.destino.toLowerCase() === destino.trim().toLowerCase()
      );
    }

    // Filtro por tipo de embarcación
    if (tipo && tipo.trim()) {
      salidas = salidas.filter(
        (s) => s.tipo.toLowerCase() === tipo.trim().toLowerCase()
      );
    }

    // Filtro por fecha (formato YYYY-MM-DD o prefijo ISO)
    if (fecha && fecha.trim()) {
      const fechaFilter = fecha.trim();
      salidas = salidas.filter((s) => s.fechaHora.startsWith(fechaFilter));
    }

    // Filtro por búsqueda de texto (empresa o embarcación) - Reto Opcional
    if (q && q.trim()) {
      const query = q.trim().toLowerCase();
      salidas = salidas.filter(
        (s) =>
          s.empresa.toLowerCase().includes(query) ||
          (s.embarcacion && s.embarcacion.toLowerCase().includes(query))
      );
    }

    // Ordenar por fecha más próxima (ascendente)
    salidas.sort((a, b) => new Date(a.fechaHora) - new Date(b.fechaHora));

    res.status(200).json(salidas);
  } catch (err) {
    next(err);
  }
}

// GET /api/salidas/:id
export async function getSalidaById(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: 'El ID proporcionado debe ser un número válido.' });
    }

    const salidas = await readData();
    const salida = salidas.find((s) => s.id === id);

    if (!salida) {
      return res.status(404).json({ error: `Salida con ID ${id} no encontrada.` });
    }

    res.status(200).json(salida);
  } catch (err) {
    next(err);
  }
}

// POST /api/salidas
export async function createSalida(req, res, next) {
  try {
    const errors = validateSalida(req.body, true);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join(' '), details: errors });
    }

    const salidas = await readData();
    const nextId = salidas.length > 0 ? Math.max(...salidas.map((s) => s.id || 0)) + 1 : 1;

    const nuevaSalida = {
      id: nextId,
      empresa: req.body.empresa.trim(),
      embarcacion: req.body.embarcacion ? req.body.embarcacion.trim() : 'Sin nombre',
      tipo: req.body.tipo.trim().toLowerCase(),
      destino: req.body.destino.trim(),
      puerto: req.body.puerto.trim(),
      fechaHora: req.body.fechaHora.trim(),
      duracionHoras: req.body.duracionHoras !== undefined ? Number(req.body.duracionHoras) : 1,
      precio: Number(req.body.precio),
      cupos: req.body.cupos !== undefined ? Number(req.body.cupos) : 0,
    };

    salidas.push(nuevaSalida);
    await writeData(salidas);

    res.status(201).json(nuevaSalida);
  } catch (err) {
    next(err);
  }
}

// PUT /api/salidas/:id
export async function updateSalida(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: 'El ID proporcionado debe ser un número válido.' });
    }

    const salidas = await readData();
    const index = salidas.findIndex((s) => s.id === id);

    if (index === -1) {
      return res.status(404).json({ error: `Salida con ID ${id} no encontrada.` });
    }

    const errors = validateSalida(req.body, false);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join(' '), details: errors });
    }

    const salidaActualizada = {
      ...salidas[index],
      empresa: req.body.empresa.trim(),
      embarcacion: req.body.embarcacion ? req.body.embarcacion.trim() : salidas[index].embarcacion,
      tipo: req.body.tipo.trim().toLowerCase(),
      destino: req.body.destino.trim(),
      puerto: req.body.puerto.trim(),
      fechaHora: req.body.fechaHora.trim(),
      duracionHoras: req.body.duracionHoras !== undefined ? Number(req.body.duracionHoras) : salidas[index].duracionHoras,
      precio: Number(req.body.precio),
      cupos: req.body.cupos !== undefined ? Number(req.body.cupos) : salidas[index].cupos,
    };

    salidas[index] = salidaActualizada;
    await writeData(salidas);

    res.status(200).json(salidaActualizada);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/salidas/:id
export async function deleteSalida(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: 'El ID proporcionado debe ser un número válido.' });
    }

    const salidas = await readData();
    const index = salidas.findIndex((s) => s.id === id);

    if (index === -1) {
      return res.status(404).json({ error: `Salida con ID ${id} no encontrada.` });
    }

    salidas.splice(index, 1);
    await writeData(salidas);

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// GET /api/destinos
export async function getDestinos(req, res, next) {
  try {
    const salidas = await readData();
    const destinosSet = new Set(
      salidas
        .map((s) => s.destino && s.destino.trim())
        .filter((d) => Boolean(d))
    );
    const destinos = Array.from(destinosSet).sort((a, b) => a.localeCompare(b, 'es'));
    res.status(200).json(destinos);
  } catch (err) {
    next(err);
  }
}

