import { readJson, FILES } from '../utils/db.js';

// GET /api/estadisticas
export async function getEstadisticas(req, res, next) {
  try {
    const salidas = await readJson(FILES.SALIDAS);
    const empresas = await readJson(FILES.EMPRESAS);
    const reservas = await readJson(FILES.RESERVAS);

    // 1. Total de salidas
    const totalSalidas = salidas.length;

    // 2. Total de salidas por destino
    const destinosMap = {};
    // 3. Precio promedio por destino
    const preciosPorDestinoMap = {};

    salidas.forEach((s) => {
      const dest = s.destino || 'Desconocido';
      destinosMap[dest] = (destinosMap[dest] || 0) + 1;

      if (!preciosPorDestinoMap[dest]) {
        preciosPorDestinoMap[dest] = { total: 0, count: 0 };
      }
      preciosPorDestinoMap[dest].total += Number(s.precio) || 0;
      preciosPorDestinoMap[dest].count += 1;
    });

    const salidasPorDestino = Object.entries(destinosMap).map(([destino, count]) => ({
      destino,
      total: count,
    }));

    const precioPromedioPorDestino = Object.entries(preciosPorDestinoMap).map(([destino, info]) => ({
      destino,
      precioPromedio: Number((info.total / info.count).toFixed(2)),
    }));

    // 4. Total de salidas por tipo de embarcación
    const tiposMap = { lancha: 0, rapido: 0, deslizador: 0 };
    salidas.forEach((s) => {
      const t = (s.tipo || '').toLowerCase();
      if (tiposMap[t] !== undefined) {
        tiposMap[t] += 1;
      } else {
        tiposMap[t] = 1;
      }
    });

    const salidasPorTipo = Object.entries(tiposMap).map(([tipo, count]) => ({
      tipo,
      total: count,
    }));

    // 5. Cupos reservados
    const cuposReservados = reservas.reduce((acc, r) => acc + (Number(r.cantidadPasajes) || 0), 0);
    const cuposDisponiblesTotal = salidas.reduce((acc, s) => acc + (Number(s.cupos) || 0), 0);

    // 6. Resumen general
    res.status(200).json({
      totalSalidas,
      totalEmpresas: empresas.length,
      totalReservas: reservas.length,
      cuposReservados,
      cuposDisponiblesTotal,
      salidasPorDestino,
      salidasPorTipo,
      precioPromedioPorDestino,
    });
  } catch (err) {
    next(err);
  }
}
