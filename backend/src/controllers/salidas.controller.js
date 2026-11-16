import { readJson, writeJson, FILES } from '../utils/db.js';
import { validateSalida, validateEstado } from '../validators.js';

// GET /api/salidas
// Query params soportados:
// ?destino=, ?fecha=, ?tipo=, ?q=, ?precioMin=, ?precioMax=, ?orden=, ?dir=, ?rango=, ?page=, ?limit=
export async function getSalidas(req, res, next) {
  try {
    const {
      destino,
      fecha,
      tipo,
      q,
      precioMin,
      precioMax,
      orden = 'fecha',
      dir = 'asc',
      rango,
      hoy,
      proximas48h,
      page,
      limit,
      paginated,
    } = req.query;

    let salidas = await readJson(FILES.SALIDAS);

    // 1. Filtro por destino
    if (destino && destino.trim()) {
      salidas = salidas.filter(
        (s) => s.destino && s.destino.toLowerCase() === destino.trim().toLowerCase()
      );
    }

    // 2. Filtro por tipo de nave
    if (tipo && tipo.trim() && tipo.trim().toLowerCase() !== 'todos') {
      salidas = salidas.filter(
        (s) => s.tipo && s.tipo.toLowerCase() === tipo.trim().toLowerCase()
      );
    }

    // 3. Filtro por fecha específica (YYYY-MM-DD)
    if (fecha && fecha.trim()) {
      const fechaPrefix = fecha.trim();
      salidas = salidas.filter((s) => s.fechaHora && s.fechaHora.startsWith(fechaPrefix));
    }

    // 4. Búsqueda por texto en empresa o embarcación (?q=)
    if (q && q.trim()) {
      const query = q.trim().toLowerCase();
      salidas = salidas.filter(
        (s) =>
          (s.empresa && s.empresa.toLowerCase().includes(query)) ||
          (s.embarcacion && s.embarcacion.toLowerCase().includes(query)) ||
          (s.destino && s.destino.toLowerCase().includes(query))
      );
    }

    // 5. Filtro por rango de precio (?precioMin=&precioMax=)
    if (precioMin !== undefined && precioMin !== '') {
      const min = Number(precioMin);
      if (!Number.isNaN(min)) {
        salidas = salidas.filter((s) => Number(s.precio) >= min);
      }
    }
    if (precioMax !== undefined && precioMax !== '') {
      const max = Number(precioMax);
      if (!Number.isNaN(max)) {
        salidas = salidas.filter((s) => Number(s.precio) <= max);
      }
    }

    // 6. Opciones rápidas de tiempo: "Solo salidas de hoy" y "Próximas 48 horas"
    const now = new Date();
    const isHoy = rango === 'hoy' || hoy === 'true';
    const is48h = rango === '48h' || proximas48h === 'true';

    if (isHoy) {
      const hoyString = now.toISOString().slice(0, 10);
      salidas = salidas.filter((s) => s.fechaHora && s.fechaHora.slice(0, 10) === hoyString);
    } else if (is48h) {
      const limit48h = new Date(now.getTime() + 48 * 60 * 60 * 1000);
      salidas = salidas.filter((s) => {
        if (!s.fechaHora) return false;
        const d = new Date(s.fechaHora);
        return d >= now && d <= limit48h;
      });
    }

    // 7. Ordenación (?orden=precio|fecha|duracion&dir=asc|desc)
    const direction = dir && dir.toLowerCase() === 'desc' ? -1 : 1;
    salidas.sort((a, b) => {
      if (orden === 'precio') {
        return (Number(a.precio) - Number(b.precio)) * direction;
      }
      if (orden === 'duracion' || orden === 'duracionHoras') {
        return (Number(a.duracionHoras || 0) - Number(b.duracionHoras || 0)) * direction;
      }
      // Por defecto ordenar por fecha más próxima
      const timeA = new Date(a.fechaHora).getTime() || 0;
      const timeB = new Date(b.fechaHora).getTime() || 0;
      return (timeA - timeB) * direction;
    });

    const totalResults = salidas.length;

    // 8. Paginación (?page=1&limit=6)
    if (page !== undefined && limit !== undefined) {
      const pageNum = Math.max(1, parseInt(page, 10) || 1);
      const limitNum = Math.max(1, parseInt(limit, 10) || 6);
      const totalPages = Math.ceil(totalResults / limitNum) || 1;
      const startIndex = (pageNum - 1) * limitNum;
      const pagedSalidas = salidas.slice(startIndex, startIndex + limitNum);

      res.setHeader('X-Total-Count', totalResults.toString());
      res.setHeader('X-Total-Pages', totalPages.toString());
      res.setHeader('X-Current-Page', pageNum.toString());

      if (paginated === 'true') {
        return res.status(200).json({
          total: totalResults,
          page: pageNum,
          limit: limitNum,
          totalPages,
          salidas: pagedSalidas,
        });
      }

      return res.status(200).json(pagedSalidas);
    }

    // Respuesta estándar: 200 + arreglo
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
      return res.status(400).json({ error: true, mensaje: 'El ID proporcionado debe ser un número válido.' });
    }

    const salidas = await readJson(FILES.SALIDAS);
    const salida = salidas.find((s) => s.id === id);

    if (!salida) {
      return res.status(404).json({ error: true, mensaje: `Salida con ID ${id} no encontrada.` });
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
      return res.status(400).json({ error: true, mensaje: errors.join(' '), details: errors });
    }

    const salidas = await readJson(FILES.SALIDAS);
    const nextId = salidas.length > 0 ? Math.max(...salidas.map((s) => s.id || 0)) + 1 : 1;
    const cupos = req.body.cupos !== undefined ? Number(req.body.cupos) : 30;

    const nuevaSalida = {
      id: nextId,
      empresaId: req.body.empresaId ? Number(req.body.empresaId) : null,
      empresa: req.body.empresa.trim(),
      embarcacion: req.body.embarcacion ? req.body.embarcacion.trim() : 'Sin nombre',
      tipo: req.body.tipo.trim().toLowerCase(),
      destino: req.body.destino.trim(),
      puerto: req.body.puerto.trim(),
      fechaHora: req.body.fechaHora.trim(),
      duracionHoras: req.body.duracionHoras !== undefined ? Number(req.body.duracionHoras) : 1,
      precio: Number(req.body.precio),
      cupos: cupos,
      cuposTotales: req.body.cuposTotales !== undefined ? Number(req.body.cuposTotales) : cupos,
      estado: req.body.estado ? req.body.estado.trim().toLowerCase() : 'programada',
    };

    salidas.push(nuevaSalida);
    await writeJson(FILES.SALIDAS, salidas);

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
      return res.status(400).json({ error: true, mensaje: 'El ID proporcionado debe ser un número válido.' });
    }

    const salidas = await readJson(FILES.SALIDAS);
    const index = salidas.findIndex((s) => s.id === id);

    if (index === -1) {
      return res.status(404).json({ error: true, mensaje: `Salida con ID ${id} no encontrada.` });
    }

    const errors = validateSalida(req.body, false);
    if (errors.length > 0) {
      return res.status(400).json({ error: true, mensaje: errors.join(' '), details: errors });
    }

    const salidaActual = salidas[index];
    const cupos = req.body.cupos !== undefined ? Number(req.body.cupos) : salidaActual.cupos;

    const salidaActualizada = {
      ...salidaActual,
      empresaId: req.body.empresaId ? Number(req.body.empresaId) : salidaActual.empresaId,
      empresa: req.body.empresa.trim(),
      embarcacion: req.body.embarcacion ? req.body.embarcacion.trim() : salidaActual.embarcacion,
      tipo: req.body.tipo.trim().toLowerCase(),
      destino: req.body.destino.trim(),
      puerto: req.body.puerto.trim(),
      fechaHora: req.body.fechaHora.trim(),
      duracionHoras: req.body.duracionHoras !== undefined ? Number(req.body.duracionHoras) : salidaActual.duracionHoras,
      precio: Number(req.body.precio),
      cupos: cupos,
      cuposTotales: req.body.cuposTotales !== undefined ? Number(req.body.cuposTotales) : (salidaActual.cuposTotales || cupos),
      estado: req.body.estado ? req.body.estado.trim().toLowerCase() : (salidaActual.estado || 'programada'),
    };

    salidas[index] = salidaActualizada;
    await writeJson(FILES.SALIDAS, salidas);

    res.status(200).json(salidaActualizada);
  } catch (err) {
    next(err);
  }
}

// PATCH /api/salidas/:id/estado
// Cambia el estado: programada, abordando, zarpó, cancelada
export async function updateSalidaEstado(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: true, mensaje: 'El ID proporcionado debe ser un número válido.' });
    }

    const { estado } = req.body;
    const estadoError = validateEstado(estado);
    if (estadoError) {
      return res.status(400).json({ error: true, mensaje: estadoError });
    }

    const salidas = await readJson(FILES.SALIDAS);
    const index = salidas.findIndex((s) => s.id === id);

    if (index === -1) {
      return res.status(404).json({ error: true, mensaje: `Salida con ID ${id} no encontrada.` });
    }

    salidas[index].estado = estado.trim().toLowerCase();
    await writeJson(FILES.SALIDAS, salidas);

    res.status(200).json(salidas[index]);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/salidas/:id
export async function deleteSalida(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: true, mensaje: 'El ID proporcionado debe ser un número válido.' });
    }

    const salidas = await readJson(FILES.SALIDAS);
    const index = salidas.findIndex((s) => s.id === id);

    if (index === -1) {
      return res.status(404).json({ error: true, mensaje: `Salida con ID ${id} no encontrada.` });
    }

    salidas.splice(index, 1);
    await writeJson(FILES.SALIDAS, salidas);

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// GET /api/destinos
export async function getDestinos(req, res, next) {
  try {
    const salidas = await readJson(FILES.SALIDAS);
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
