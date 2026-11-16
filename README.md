# LanchaYa Iquitos - Sistema Fluvial Full Stack

> Aplicación web Full Stack para consulta, registro, edición y control de salidas fluviales (lanchas, rápidos y deslizadores), gestión de empresas navieras, reserva de cupos y métricas en tiempo real desde los puertos de Iquitos hacia toda la cuenca amazónica.

---

## Integrante
- **Engel Soto**

---

## Problema Regional Solucionado
En Iquitos, la ciudad más grande del mundo sin conexión terrestre por carretera, el río Amazonas y sus afluentes son las únicas vías de comunicación hacia Nauta, Requena, Yurimaguas, Pucallpa, Caballococha y la triple frontera con Colombia y Brasil (Santa Rosa).

Tradicionalmente, los pasajeros debían trasladarse físicamente a los puertos fluviales (Puerto Henry, Puerto Masusa, Puerto Productores, Bellavista Nanay), guiarse por pizarras manuales con tiza o publicaciones desactualizadas en redes sociales, perdiendo tiempo y dinero.

**LanchaYa** unifica la oferta fluvial en una plataforma rápida, ultra-legible en teléfonos móviles bajo el sol tropical de los muelles, inspirada en las guías de diseño de Apple (iOS Human Interface Guidelines): esquinas redondeadas, controles segmentados, modales fluidos, vidrio esmerilado (`backdrop-blur`) y modo oscuro nativo.

---

## Arquitectura y Stack Tecnológico

| Capa | Tecnología | Características implementadas |
|---|---|---|
| **Backend** | Node.js + Express 4 | Arquitectura modular (rutas, controladores, middleware logger de tiempo en ms, `validators.js`), respuestas uniformes `{ error: true, mensaje: "..." }` |
| **Persistencia** | JSON estructurado | Archivos `salidas.json` (14 salidas reales), `empresas.json` (8 empresas locales) y `reservas.json` |
| **Frontend** | React + Vite | Diseño iOS puro, hooks reactivos, tabs segmentadas, cuenta regresiva en tiempo real, persistencia de filtros en `localStorage`, Modo Oscuro |
| **Estilos & UI** | Tailwind CSS + Lucide Icons | Estética iOS Cupertino, tarjetas Apple Glass, barras de progreso de cupos por color, badges de estado |
| **Pruebas y API** | Thunder Client / Postman / Suite de Pruebas | Archivos exportados `thunder-collection_lanchaya.json`, `postman_collection_lanchaya.json` y scripts de prueba |

---

## Estructura del Repositorio

```text
lanchaya/
├── backend/
│   ├── src/
│   │   ├── index.js                     # Servidor Express (puerto 3000 o .env)
│   │   ├── validators.js                # Validaciones centralizadas (Salidas, Empresas, Reservas, Estados)
│   │   ├── middleware/
│   │   │   └── logger.js                # Middleware logger con tiempo de respuesta en ms
│   │   ├── routes/
│   │   │   ├── salidas.js               # Rutas de salidas y destinos
│   │   │   ├── empresas.js              # Rutas de gestión de empresas
│   │   │   ├── reservas.js              # Rutas de reserva y consulta por código
│   │   │   └── estadisticas.js          # Rutas de métricas y estadísticas
│   │   ├── controllers/
│   │   │   ├── salidas.controller.js    # CRUD de salidas, filtros avanzados, PATCH estado, paginación
│   │   │   ├── empresas.controller.js   # CRUD empresas y restricción 409 por salidas futuras
│   │   │   ├── reservas.controller.js   # Reserva, código corto, descuento y cancelación con reintegro
│   │   │   └── estadisticas.controller.js# Agrupaciones por destino, tipo y precios
│   │   ├── utils/
│   │   │   └── db.js                    # Capa de persistencia JSON segura con DATA_PATH
│   │   └── data/
│   │       ├── salidas.json             # 14 salidas iniciales
│   │       ├── empresas.json            # 8 empresas fluviales de Iquitos
│   │       └── reservas.json            # Reservas activas con código corto
│   ├── .env                             # Variables de entorno (PORT, DATA_PATH)
│   ├── .env.example
│   ├── thunder-collection_lanchaya.json # Colección exportada de Thunder Client
│   ├── postman_collection_lanchaya.json # Colección exportada de Postman
│   ├── test-api.js                      # Suite automatizada de pruebas HTTP
│   ├── test-controllers.js              # Pruebas unitarias directas
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx                      # Cuadro de mando principal y gestión de pestañas
│   │   ├── components/
│   │   │   ├── Header.jsx               # Navegación por pestañas iOS y toggle Dark Mode
│   │   │   ├── SalidaCard.jsx           # Tarjeta de salida con badges de estado y selector rápido
│   │   │   ├── SalidaDetalleModal.jsx   # Vista de detalle con cuenta regresiva dinámica en tiempo real
│   │   │   ├── SalidaForm.jsx           # Formulario con select dinámico de empresas
│   │   │   ├── ReservaModal.jsx         # Modal de reserva y ticket de abordaje Apple Wallet
│   │   │   ├── EmpresasView.jsx         # Directorio de navieras con RUC y salidas activas
│   │   │   ├── EmpresaFormModal.jsx     # Registro y edición de empresas con validación de RUC
│   │   │   ├── ReservasView.jsx         # Buscador de reservas por código corto y cancelación
│   │   │   ├── EstadisticasView.jsx     # Gráficos de barras SVG de rutas y precios promedio
│   │   │   ├── Filtros.jsx              # Buscador Spotlight, filtros de precio, hoy/48h y paginación
│   │   │   ├── StatsBar.jsx             # Métricas rápidas en la cabecera
│   │   │   ├── ConfirmModal.jsx         # Modal de confirmación para eliminaciones
│   │   │   └── Toast.jsx                # Notificaciones estilo Dynamic Island
│   │   ├── services/
│   │   │   └── api.js                   # Cliente fetch para todos los módulos
│   │   ├── index.css                    # Estilos globales y soporte completo Dark Mode
│   │   └── main.jsx
│   ├── .env                             # VITE_API_URL
│   ├── .env.example
│   ├── vite.config.js
│   └── package.json
└── README.md
```

---

## Instalación y Ejecución

### Requisitos previos
- Node.js (versión 18 o superior)
- npm

### 1. Iniciar el Backend (Servidor Express)

Abre una terminal en la carpeta `backend`:

```bash
cd backend
npm install
npm run dev
```

El servidor iniciará en: **http://localhost:3000**

Para ejecutar la suite de pruebas unitarias y de validación:
```bash
npm run test:unit
```
O con el servidor activo:
```bash
npm test
```

### 2. Iniciar el Frontend (React + Vite)

Abre otra terminal en la carpeta `frontend`:

```bash
cd frontend
npm install
npm run dev
```

La aplicación web estará disponible en: **http://localhost:5173**

---

## Documentación de la API REST

Todos los endpoints responden en formato JSON uniforme y están agrupados bajo el prefijo `/api`:

### 1. Salidas Fluviales y Destinos

| Método | Ruta | Descripción | Respuestas |
|---|---|---|---|
| `GET` | `/api/destinos` | Lista de destinos únicos ordenados alfabéticamente | `200` |
| `GET` | `/api/salidas` | Lista salidas con filtros (`?destino=`, `?fecha=`, `?tipo=`, `?q=`, `?precioMin=`, `?precioMax=`, `?orden=`, `?dir=`, `?rango=hoy\|48h`, `?page=1&limit=6`) | `200` |
| `GET` | `/api/salidas/:id` | Detalle de una salida | `200`, `404` |
| `POST` | `/api/salidas` | Registra una salida fluvial con validaciones | `201`, `400` |
| `PUT` | `/api/salidas/:id` | Actualiza una salida existente | `200`, `400`, `404` |
| `PATCH` | `/api/salidas/:id/estado` | Cambia estado (`programada`, `abordando`, `zarpó`, `cancelada`) | `200`, `400`, `404` |
| `DELETE` | `/api/salidas/:id` | Elimina una salida | `204`, `400`, `404` |

### 2. Gestión de Empresas Fluviales

| Método | Ruta | Descripción | Respuestas |
|---|---|---|---|
| `GET` | `/api/empresas` | Lista todas las empresas navieras | `200` |
| `GET` | `/api/empresas/:id` | Detalle de una empresa | `200`, `404` |
| `GET` | `/api/empresas/:id/salidas` | Lista todas las salidas de esa empresa | `200`, `404` |
| `POST` | `/api/empresas` | Registra empresa (Razón Social, RUC 11 dígitos, teléfono, puerto base) | `201`, `400` |
| `PUT` | `/api/empresas/:id` | Actualiza datos de la empresa | `200`, `400`, `404` |
| `DELETE` | `/api/empresas/:id` | Elimina empresa (**Rechaza con 409** si tiene salidas futuras) | `204`, `400`, `409` |

### 3. Reservas de Cupos (Sin Pago)

| Método | Ruta | Descripción | Respuestas |
|---|---|---|---|
| `POST` | `/api/salidas/:id/reservas` | Reserva cupos (Nombre, DNI 8 dígitos, teléfono, cantidad). Descuenta cupos y genera código corto (ej. `LY-4F7K2`). **Rechaza con 409** si cupos no alcanzan | `201`, `400`, `409` |
| `GET` | `/api/salidas/:id/reservas` | Lista las reservas de una salida | `200`, `404` |
| `GET` | `/api/reservas/:codigo` | Consulta boleto por código alfanumérico para el pasajero | `200`, `404` |
| `DELETE` | `/api/reservas/:id` | Cancela reserva y **reintegra los cupos a la embarcación** | `204`, `404` |

### 4. Estadísticas del Sistema

| Método | Ruta | Descripción | Respuestas |
|---|---|---|---|
| `GET` | `/api/estadisticas` | Total de salidas por destino, por tipo de nave, cupos reservados y precio promedio por destino | `200` |

---

## Funcionalidades Destacadas

1. **Diseño iOS Human Interface (HIG)**:
   - Navegación superior con barra de segmentos estilo iOS.
   - Modo Oscuro nativo con toggle en la barra y persistencia en `localStorage`.
   - Modales fluidos, microinteracciones táctiles y sombras sutiles.
2. **Cuenta Regresiva en Tiempo Real**:
   - Cada salida cuenta con un temporizador dinámico que calcula días, horas, minutos y segundos exactos hasta el zarpe.
3. **Indicador de Cupos con Código de Color**:
   - Verde: más del 50% de cupos disponibles.
   - Amarillo: entre 20% y 50% de cupos disponibles.
   - Rojo con pulso visual: menos del 20% disponible (últimos asientos).
4. **Boleto Digital Apple Wallet**:
   - Al reservar se genera una tarjeta de pase de abordaje con código único `LY-XXXXX`, botón de copiado rápido y botón para compartir por WhatsApp.
5. **Control de Flota y Estados Fluviales**:
   - Estados: `programada`, `abordando` (con indicador parpadeante), `zarpó` y `cancelada`.
   - Una salida que ya zarpó o fue cancelada no admite reservas adicionales.
6. **Protección de Integridad Naviera**:
   - Una empresa no puede ser eliminada si cuenta con itinerarios futuros pendientes en el río (código HTTP 409 Conflict).
7. **Búsqueda Avanzada y Paginación**:
   - Buscador por texto en tiempo real, filtros por rango de precio, botones rápidos de "Hoy" y "Próximas 48h", y paginación de 6 elementos por página.
   - Persistencia automática de los filtros en `localStorage`.

---

## Autor
**Engel Soto**  
*Proyecto Full Stack: LanchaYa Iquitos*
