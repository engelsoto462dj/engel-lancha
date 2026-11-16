import { readJson, writeJson, FILES } from '../utils/db.js';
import { validateEmpresa } from '../validators.js';

// GET /api/empresas
export async function getEmpresas(req, res, next) {
  try {
    const empresas = await readJson(FILES.EMPRESAS);
    res.status(200).json(empresas);
  } catch (err) {
    next(err);
  }
}

// GET /api/empresas/:id
export async function getEmpresaById(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: true, mensaje: 'El ID de la empresa debe ser un número válido.' });
    }

    const empresas = await readJson(FILES.EMPRESAS);
    const empresa = empresas.find((e) => e.id === id);

    if (!empresa) {
      return res.status(404).json({ error: true, mensaje: `Empresa con ID ${id} no encontrada.` });
    }

    res.status(200).json(empresa);
  } catch (err) {
    next(err);
  }
}

// GET /api/empresas/:id/salidas
export async function getSalidasByEmpresa(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: true, mensaje: 'El ID de la empresa debe ser un número válido.' });
    }

    const empresas = await readJson(FILES.EMPRESAS);
    const empresa = empresas.find((e) => e.id === id);
    if (!empresa) {
      return res.status(404).json({ error: true, mensaje: `Empresa con ID ${id} no encontrada.` });
    }

    const salidas = await readJson(FILES.SALIDAS);
    const salidasEmpresa = salidas.filter((s) => s.empresaId === id || s.empresa.toLowerCase() === empresa.razonSocial.toLowerCase());

    res.status(200).json(salidasEmpresa);
  } catch (err) {
    next(err);
  }
}

// POST /api/empresas
export async function createEmpresa(req, res, next) {
  try {
    const errors = validateEmpresa(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: true, mensaje: errors.join(' '), details: errors });
    }

    const empresas = await readJson(FILES.EMPRESAS);
    
    // Verificar RUC duplicado
    const rucExiste = empresas.some((e) => e.ruc === req.body.ruc.trim());
    if (rucExiste) {
      return res.status(400).json({ error: true, mensaje: 'Ya existe una empresa registrada con ese número de RUC.' });
    }

    const nextId = empresas.length > 0 ? Math.max(...empresas.map((e) => e.id || 0)) + 1 : 1;
    const nuevaEmpresa = {
      id: nextId,
      razonSocial: req.body.razonSocial.trim(),
      ruc: req.body.ruc.trim(),
      telefono: req.body.telefono.trim(),
      puertoBase: req.body.puertoBase.trim(),
    };

    empresas.push(nuevaEmpresa);
    await writeJson(FILES.EMPRESAS, empresas);

    res.status(201).json(nuevaEmpresa);
  } catch (err) {
    next(err);
  }
}

// PUT /api/empresas/:id
export async function updateEmpresa(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: true, mensaje: 'El ID de la empresa debe ser un número válido.' });
    }

    const empresas = await readJson(FILES.EMPRESAS);
    const index = empresas.findIndex((e) => e.id === id);

    if (index === -1) {
      return res.status(404).json({ error: true, mensaje: `Empresa con ID ${id} no encontrada.` });
    }

    const errors = validateEmpresa(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: true, mensaje: errors.join(' '), details: errors });
    }

    // Verificar si el RUC modificado pertenece a otra empresa
    const rucExiste = empresas.some((e) => e.ruc === req.body.ruc.trim() && e.id !== id);
    if (rucExiste) {
      return res.status(400).json({ error: true, mensaje: 'El número de RUC ya está registrado por otra empresa.' });
    }

    const empresaActualizada = {
      ...empresas[index],
      razonSocial: req.body.razonSocial.trim(),
      ruc: req.body.ruc.trim(),
      telefono: req.body.telefono.trim(),
      puertoBase: req.body.puertoBase.trim(),
    };

    empresas[index] = empresaActualizada;
    await writeJson(FILES.EMPRESAS, empresas);

    res.status(200).json(empresaActualizada);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/empresas/:id
// Regla: no se puede eliminar una empresa con salidas futuras (responder 409)
export async function deleteEmpresa(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: true, mensaje: 'El ID de la empresa debe ser un número válido.' });
    }

    const empresas = await readJson(FILES.EMPRESAS);
    const index = empresas.findIndex((e) => e.id === id);

    if (index === -1) {
      return res.status(404).json({ error: true, mensaje: `Empresa con ID ${id} no encontrada.` });
    }

    const empresa = empresas[index];
    const salidas = await readJson(FILES.SALIDAS);
    const now = new Date();

    const salidasFuturas = salidas.filter((s) => {
      const matchEmpresa = s.empresaId === id || s.empresa.toLowerCase() === empresa.razonSocial.toLowerCase();
      if (!matchEmpresa) return false;
      const fechaSalida = new Date(s.fechaHora);
      return fechaSalida >= now && s.estado !== 'cancelada';
    });

    if (salidasFuturas.length > 0) {
      return res.status(409).json({
        error: true,
        mensaje: `No se puede eliminar la empresa "${empresa.razonSocial}" porque tiene ${salidasFuturas.length} salida(s) futura(s) programada(s).`,
        salidasFuturas: salidasFuturas.map((s) => ({ id: s.id, destino: s.destino, fechaHora: s.fechaHora })),
      });
    }

    empresas.splice(index, 1);
    await writeJson(FILES.EMPRESAS, empresas);

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
