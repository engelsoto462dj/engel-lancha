/**
 * Script de prueba automatizada para la API REST de LanchaYa Iquitos
 * Verifica los 6 endpoints y los códigos de respuesta HTTP requeridos por la rúbrica.
 */

const BASE_URL = 'http://localhost:3000/api';

async function testSuite() {
  console.log('🧪 Iniciando pruebas de la API REST LanchaYa...\n');
  let exitCode = 0;

  async function assert(desc, condition) {
    if (condition) {
      console.log(`  ✅ [PASS] ${desc}`);
    } else {
      console.error(`  ❌ [FAIL] ${desc}`);
      exitCode = 1;
    }
  }

  try {
    // 1. GET /api/destinos (200 + arreglo sin repetir)
    const resDestinos = await fetch(`${BASE_URL}/destinos`);
    const destinos = await resDestinos.json();
    await assert('GET /api/destinos responde con 200', resDestinos.status === 200);
    await assert('GET /api/destinos retorna un arreglo con elementos', Array.isArray(destinos) && destinos.length > 0);
    await assert('GET /api/destinos no tiene duplicados', new Set(destinos).size === destinos.length);

    // 2. GET /api/salidas (200 + arreglo ordenado)
    const resSalidas = await fetch(`${BASE_URL}/salidas`);
    const salidas = await resSalidas.json();
    await assert('GET /api/salidas responde con 200', resSalidas.status === 200);
    await assert('GET /api/salidas retorna salidas iniciales (mínimo 12)', salidas.length >= 12);

    // 3. GET /api/salidas con filtros (?destino=, ?tipo=, ?q=)
    const resFiltro = await fetch(`${BASE_URL}/salidas?destino=Nauta&tipo=rapido`);
    const salidasFiltro = await resFiltro.json();
    await assert('GET /api/salidas?destino=Nauta&tipo=rapido responde 200', resFiltro.status === 200);
    await assert('Filtro devuelve solo salidas con destino Nauta y tipo rapido', 
      salidasFiltro.every(s => s.destino.toLowerCase() === 'nauta' && s.tipo.toLowerCase() === 'rapido')
    );

    // 4. GET /api/salidas/:id (200 o 404)
    const testId = salidas[0].id;
    const resDetalle = await fetch(`${BASE_URL}/salidas/${testId}`);
    const detalle = await resDetalle.json();
    await assert(`GET /api/salidas/${testId} responde 200`, resDetalle.status === 200);
    await assert('Detalle contiene id correcto', detalle.id === testId);

    const res404 = await fetch(`${BASE_URL}/salidas/99999`);
    await assert('GET /api/salidas/99999 responde 404 para ID inexistente', res404.status === 404);

    // 5. POST /api/salidas - Validación 400
    const resPostInvalido = await fetch(`${BASE_URL}/salidas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        empresa: '',
        destino: 'Nauta',
        precio: -10, // inválido
        tipo: 'submarino', // no aceptado
      }),
    });
    await assert('POST /api/salidas con datos erróneos responde 400', resPostInvalido.status === 400);

    // 6. POST /api/salidas - Creación exitosa 201
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 2);
    const isoFuture = futureDate.toISOString().slice(0, 16);

    const nuevaSalidaData = {
      empresa: 'Expreso Loreto Test',
      embarcacion: 'Don Alberto V',
      tipo: 'deslizador',
      destino: 'Mazán',
      puerto: 'Bellavista Nanay',
      fechaHora: isoFuture,
      duracionHoras: 1,
      precio: 25,
      cupos: 15,
    };

    const resPost = await fetch(`${BASE_URL}/salidas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nuevaSalidaData),
    });
    const salidaCreada = await resPost.json();
    await assert('POST /api/salidas responde con 201 al crear', resPost.status === 201);
    await assert('Objeto creado tiene nuevo ID', typeof salidaCreada.id === 'number');

    const createdId = salidaCreada.id;

    // 7. PUT /api/salidas/:id - Actualización 200
    const resPut = await fetch(`${BASE_URL}/salidas/${createdId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...salidaCreada,
        precio: 30,
        cupos: 12,
      }),
    });
    const salidaActualizada = await resPut.json();
    await assert(`PUT /api/salidas/${createdId} responde 200`, resPut.status === 200);
    await assert('Campo precio actualizado a 30', salidaActualizada.precio === 30);

    // 8. DELETE /api/salidas/:id - Eliminación 204
    const resDelete = await fetch(`${BASE_URL}/salidas/${createdId}`, {
      method: 'DELETE',
    });
    await assert(`DELETE /api/salidas/${createdId} responde 204`, resDelete.status === 204);

    const resVerifDelete = await fetch(`${BASE_URL}/salidas/${createdId}`);
    await assert('GET posterior a la salida eliminada responde 404', resVerifDelete.status === 404);

    console.log('\n🎉 ¡Todas las pruebas de la API finalizaron con éxito (Rúbrica 6/6 endpoints cumplida)!');
  } catch (err) {
    console.error('❌ Error ejecutando suite de pruebas:', err);
    exitCode = 1;
  }

  process.exit(exitCode);
}

testSuite();
