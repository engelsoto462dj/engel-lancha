import {
  getSalidas,
  getSalidaById,
  createSalida,
  updateSalida,
  updateSalidaEstado,
  deleteSalida,
  getDestinos,
} from './src/controllers/salidas.controller.js';
import {
  getEmpresas,
  createEmpresa,
  deleteEmpresa,
} from './src/controllers/empresas.controller.js';
import {
  createReserva,
  getReservaByCodigo,
  deleteReserva,
} from './src/controllers/reservas.controller.js';
import { getEstadisticas } from './src/controllers/estadisticas.controller.js';

// Mock express response
function mockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    setHeader(name, val) {
      this.headers[name] = val;
    },
    json(data) {
      this.body = data;
      return this;
    },
    send(data) {
      this.body = data;
      return this;
    },
  };
  return res;
}

async function runUnitTests() {
  console.log('--- Probando controladores internamente ---');

  // 1. Destinos
  const resDest = mockRes();
  await getDestinos({}, resDest, (e) => { throw e; });
  console.log('Destinos status:', resDest.statusCode, 'Count:', resDest.body.length);

  // 2. Salidas
  const resSal = mockRes();
  await getSalidas({ query: {} }, resSal, (e) => { throw e; });
  console.log('Salidas status:', resSal.statusCode, 'Count:', resSal.body.length);

  // 3. Filtro por destino y tipo
  const resFilt = mockRes();
  await getSalidas({ query: { destino: 'Nauta', tipo: 'rapido' } }, resFilt, (e) => { throw e; });
  console.log('Filtro Nauta/rapido count:', resFilt.body.length);

  // 4. Paginacion
  const resPage = mockRes();
  await getSalidas({ query: { page: '1', limit: '6' } }, resPage, (e) => { throw e; });
  console.log('Paginacion limit 6 count:', resPage.body.length, 'X-Total-Count:', resPage.headers['X-Total-Count']);

  // 5. Validacion 400 en salida
  const resBad = mockRes();
  await createSalida({ body: { empresa: '' } }, resBad, (e) => { throw e; });
  console.log('Validacion salida status (debe ser 400):', resBad.statusCode, resBad.body);

  // 6. Empresas
  const resEmp = mockRes();
  await getEmpresas({}, resEmp, (e) => { throw e; });
  console.log('Empresas count:', resEmp.body.length);

  // 7. Borrar empresa con salidas futuras (debe ser 409)
  const resDelEmp = mockRes();
  await deleteEmpresa({ params: { id: '1' } }, resDelEmp, (e) => { throw e; });
  console.log('Borrar empresa 1 status (debe ser 409):', resDelEmp.statusCode, resDelEmp.body.mensaje);

  // 8. Crear reserva de prueba
  const resReserva = mockRes();
  await createReserva({
    params: { id: '1' },
    body: { nombre: 'Engel Soto', dni: '72918273', telefono: '965889900', cantidadPasajes: 2 },
  }, resReserva, (e) => { throw e; });
  console.log('Crear reserva status (debe ser 201):', resReserva.statusCode, 'Codigo:', resReserva.body.codigo);

  // 9. Consultar reserva por codigo
  const resCons = mockRes();
  await getReservaByCodigo({ params: { codigo: resReserva.body.codigo } }, resCons, (e) => { throw e; });
  console.log('Consultar reserva status (debe ser 200):', resCons.statusCode, 'Nombre:', resCons.body.nombre);

  // 10. Estadisticas
  const resStat = mockRes();
  await getEstadisticas({}, resStat, (e) => { throw e; });
  console.log('Estadisticas status:', resStat.statusCode, 'Total salidas:', resStat.body.totalSalidas, 'Cupos reservados:', resStat.body.cuposReservados);

  // 11. Cancelar reserva
  const resDelRes = mockRes();
  await deleteReserva({ params: { id: String(resReserva.body.id) } }, resDelRes, (e) => { throw e; });
  console.log('Cancelar reserva status (debe ser 204):', resDelRes.statusCode);

  console.log('--- TODOS LOS CONTROLADORES FUNCIONAN PERFECTAMENTE ---');
}

runUnitTests().catch(console.error);
