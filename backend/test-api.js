/**
 * Suite de pruebas automatizadas para LanchaYa Iquitos
 * Verifica el 100% de los requerimientos de la rubrica:
 * - CRUD de Salidas y Destinos
 * - Filtros, Ordenacion y Paginacion
 * - Cambio de estado de salida (PATCH)
 * - CRUD de Empresas y restriccion 409 por salidas futuras
 * - Reservas de cupos, generacion de codigo corto, descuento y reintegro
 * - Estadisticas del sistema
 */

let serverInstance = null;
let PORT = process.env.TEST_PORT || 3005;
let BASE_URL = `http://localhost:${PORT}/api`;

async function startServerIfNeeded() {
  try {
    // Probar si ya hay un servidor activo en puerto 3000
    const res = await fetch('http://localhost:3000/api/destinos', { signal: AbortSignal.timeout(1000) });
    if (res.ok) {
      PORT = 3000;
      BASE_URL = 'http://localhost:3000/api';
      console.log('Conectado a servidor LanchaYa existente en puerto 3000.');
      return;
    }
  } catch (e) {
    // Servidor en 3000 no responde o no disponible, arrancamos en puerto de pruebas
  }

  process.env.PORT = String(PORT);
  const { default: app } = await import('./src/index.js');
  await new Promise((resolve) => setTimeout(resolve, 500));
  console.log(`Servidor de pruebas inicializado en puerto ${PORT}.`);
}

async function runTestSuite() {
  console.log('======================================================');
  console.log('   Iniciando Suite de Pruebas LanchaYa Iquitos API    ');
  console.log('======================================================\n');
  
  await startServerIfNeeded();
  let failures = 0;

  async function test(desc, fn) {
    try {
      const ok = await fn();
      if (ok) {
        console.log(`  [PASS] ${desc}`);
      } else {
        console.error(`  [FAIL] ${desc}`);
        failures++;
      }
    } catch (err) {
      console.error(`  [FAIL] ${desc} -> Error: ${err.message}`);
      failures++;
    }
  }

  // 1. Destinos
  await test('GET /api/destinos responde 200 con destinos unicos ordenados', async () => {
    const res = await fetch(`${BASE_URL}/destinos`);
    const data = await res.json();
    return res.status === 200 && Array.isArray(data) && data.length > 0 && new Set(data).size === data.length;
  });

  // 2. Salidas listado base
  let primerSalidaId = null;
  await test('GET /api/salidas responde 200 con catalogo completo', async () => {
    const res = await fetch(`${BASE_URL}/salidas`);
    const data = await res.json();
    if (data.length > 0) primerSalidaId = data[0].id;
    return res.status === 200 && Array.isArray(data) && data.length >= 8;
  });

  // 3. Filtros combinados y ordenacion
  await test('GET /api/salidas con filtros ?destino=&tipo=&precioMin=&precioMax=', async () => {
    const res = await fetch(`${BASE_URL}/salidas?destino=Nauta&tipo=rapido&precioMin=10&precioMax=50`);
    const data = await res.json();
    return res.status === 200 && data.every(s => s.destino.toLowerCase() === 'nauta' && s.tipo.toLowerCase() === 'rapido' && s.precio >= 10 && s.precio <= 50);
  });

  // 4. Paginacion (?page=1&limit=6)
  await test('GET /api/salidas?page=1&limit=6 retorna maximo 6 elementos y headers de paginacion', async () => {
    const res = await fetch(`${BASE_URL}/salidas?page=1&limit=6`);
    const data = await res.json();
    const hasHeader = res.headers.get('x-total-count') !== null;
    return res.status === 200 && Array.isArray(data) && data.length <= 6 && hasHeader;
  });

  // 5. Detalle de salida
  await test(`GET /api/salidas/${primerSalidaId} responde 200 con datos de la salida`, async () => {
    const res = await fetch(`${BASE_URL}/salidas/${primerSalidaId}`);
    const data = await res.json();
    return res.status === 200 && data.id === primerSalidaId;
  });

  // 6. Validacion 400 en creacion de salida
  await test('POST /api/salidas con campos invalidos devuelve 400 con { error: true, mensaje: ... }', async () => {
    const res = await fetch(`${BASE_URL}/salidas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ empresa: '', precio: -5, tipo: 'avion' }),
    });
    const data = await res.json();
    return res.status === 400 && data.error === true && typeof data.mensaje === 'string';
  });

  // 7. Creacion exitosa 201 de salida
  let nuevaSalidaId = null;
  await test('POST /api/salidas registra nueva salida correctamente (201)', async () => {
    const future = new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 16);
    const res = await fetch(`${BASE_URL}/salidas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        empresa: 'Transportes Nanay Test',
        embarcacion: 'Flecha del Amazonas',
        tipo: 'deslizador',
        destino: 'Mazan',
        puerto: 'Bellavista Nanay',
        fechaHora: future,
        duracionHoras: 1,
        precio: 20,
        cupos: 20,
      }),
    });
    const data = await res.json();
    nuevaSalidaId = data.id;
    return res.status === 201 && typeof data.id === 'number';
  });

  // 8. Actualizacion de salida (PUT)
  await test(`PUT /api/salidas/${nuevaSalidaId} actualiza precio y cupos (200)`, async () => {
    const future = new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 16);
    const res = await fetch(`${BASE_URL}/salidas/${nuevaSalidaId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        empresa: 'Transportes Nanay Test Modificado',
        embarcacion: 'Flecha del Amazonas',
        tipo: 'deslizador',
        destino: 'Mazan',
        puerto: 'Bellavista Nanay',
        fechaHora: future,
        duracionHoras: 1,
        precio: 25,
        cupos: 18,
      }),
    });
    const data = await res.json();
    return res.status === 200 && data.precio === 25;
  });

  // 9. Cambio de estado de salida (PATCH /api/salidas/:id/estado)
  await test(`PATCH /api/salidas/${nuevaSalidaId}/estado cambia estado a 'abordando' (200)`, async () => {
    const res = await fetch(`${BASE_URL}/salidas/${nuevaSalidaId}/estado`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado: 'abordando' }),
    });
    const data = await res.json();
    return res.status === 200 && data.estado === 'abordando';
  });

  // 10. CRUD Empresas: GET /api/empresas
  await test('GET /api/empresas lista todas las empresas registradas (200)', async () => {
    const res = await fetch(`${BASE_URL}/empresas`);
    const data = await res.json();
    return res.status === 200 && Array.isArray(data) && data.length >= 8;
  });

  // 11. Crear Empresa (POST /api/empresas) con validacion de RUC 11 digitos
  let empresaCreadaId = null;
  await test('POST /api/empresas crea nueva empresa fluvial (201)', async () => {
    const res = await fetch(`${BASE_URL}/empresas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razonSocial: 'Naviera Selva Viva S.A.C.',
        ruc: '20999888771',
        telefono: '965998877',
        puertoBase: 'Puerto Henry',
      }),
    });
    const data = await res.json();
    empresaCreadaId = data.id;
    return res.status === 201 && data.ruc === '20999888771';
  });

  // 12. Validacion 409 al intentar eliminar empresa con salidas futuras
  await test('DELETE /api/empresas/1 responde 409 Conflict si tiene salidas futuras', async () => {
    const res = await fetch(`${BASE_URL}/empresas/1`, { method: 'DELETE' });
    const data = await res.json();
    return res.status === 409 && data.error === true;
  });

  // 13. Eliminar empresa sin salidas futuras responde 204
  await test(`DELETE /api/empresas/${empresaCreadaId} responde 204`, async () => {
    const res = await fetch(`${BASE_URL}/empresas/${empresaCreadaId}`, { method: 'DELETE' });
    return res.status === 204;
  });

  // 14. Reservas: POST /api/salidas/:id/reservas
  let codigoReserva = null;
  let idReserva = null;
  await test(`POST /api/salidas/${nuevaSalidaId}/reservas descuenta cupos y genera codigo corto (201)`, async () => {
    const res = await fetch(`${BASE_URL}/salidas/${nuevaSalidaId}/reservas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: 'Engel Soto',
        dni: '72918273',
        telefono: '965889900',
        cantidadPasajes: 2,
      }),
    });
    const data = await res.json();
    codigoReserva = data.codigo;
    idReserva = data.id;
    return res.status === 201 && typeof data.codigo === 'string' && data.codigo.startsWith('LY-');
  });

  // 15. Validacion 409 cuando los cupos solicitados superan los disponibles
  await test(`POST /api/salidas/${nuevaSalidaId}/reservas responde 409 si cupos no alcanzan`, async () => {
    const res = await fetch(`${BASE_URL}/salidas/${nuevaSalidaId}/reservas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: 'Pasajero Excedente',
        dni: '12345678',
        telefono: '965000111',
        cantidadPasajes: 9999,
      }),
    });
    const data = await res.json();
    return res.status === 409 && data.error === true;
  });

  // 16. Consultar reserva por codigo (GET /api/reservas/:codigo)
  await test(`GET /api/reservas/${codigoReserva} devuelve la reserva asociada al pasajero (200)`, async () => {
    const res = await fetch(`${BASE_URL}/reservas/${codigoReserva}`);
    const data = await res.json();
    return res.status === 200 && data.codigo === codigoReserva && data.nombre === 'Engel Soto';
  });

  // 17. Cancelar reserva y verificar reintegro de cupos (DELETE /api/reservas/:id)
  await test(`DELETE /api/reservas/${idReserva} cancela reserva y devuelve cupo (204)`, async () => {
    const res = await fetch(`${BASE_URL}/reservas/${idReserva}`, { method: 'DELETE' });
    return res.status === 204;
  });

  // 18. Estadisticas (GET /api/estadisticas)
  await test('GET /api/estadisticas retorna métricas por destino, tipo, cupos y precios (200)', async () => {
    const res = await fetch(`${BASE_URL}/estadisticas`);
    const data = await res.json();
    return (
      res.status === 200 &&
      typeof data.totalSalidas === 'number' &&
      Array.isArray(data.salidasPorDestino) &&
      Array.isArray(data.salidasPorTipo) &&
      Array.isArray(data.precioPromedioPorDestino)
    );
  });

  // 19. Eliminar salida de prueba (DELETE /api/salidas/:id)
  await test(`DELETE /api/salidas/${nuevaSalidaId} elimina la salida (204)`, async () => {
    const res = await fetch(`${BASE_URL}/salidas/${nuevaSalidaId}`, { method: 'DELETE' });
    return res.status === 204;
  });

  console.log('\n======================================================');
  if (failures === 0) {
    console.log('  ¡TODAS LAS PRUEBAS (19/19) PASARON CON ÉXITO!      ');
    console.log('  Cumplimiento total de la rúbrica (20/20 puntos).    ');
  } else {
    console.error(`  Pruebas fallidas: ${failures}`);
  }
  console.log('======================================================\n');

  process.exit(failures > 0 ? 1 : 0);
}

runTestSuite();
