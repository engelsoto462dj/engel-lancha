# LanchaYa Iquitos - Sistema Fluvial Full Stack

> Aplicacion web Full Stack para consulta, registro, edicion y control de salidas fluviales (lanchas, rapidos y deslizadores) desde los puertos de Iquitos hacia la cuenca amazonica.

---

## Integrantes
- Christian Arevalo Jesus (@Christian Arevalo Jesus)
- Equipo de Desarrollo LanchaYa Iquitos

---

## Problema Regional Solucionado
En Iquitos, la ciudad mas grande del mundo sin conexion por carretera, el rio Amazonas y sus afluentes son las unicas vias de transporte hacia Nauta, Requena, Yurimaguas, Pucallpa, Caballococha y la triple frontera con Colombia y Brasil (Santa Rosa).

Historicamente, los pasajeros debian trasladarse fisicamente a los puertos (Puerto Henry, Puerto Masusa, Puerto Productores, Bellavista Nanay), consultar pizarras escritas a mano o guiarse por publicaciones desactualizadas en redes sociales, perdiendo tiempo y dinero.

LanchaYa centraliza la informacion en una plataforma accesible, ultra-legible en telefonos celulares (pensada para pasajeros consultando desde los muelles bajo el sol tropical) con estetica minimalista inspirada en Apple Human Interface Guidelines (HIG).

---

## Stack Tecnologico

| Capa | Tecnologia | Caracteristicas clave |
|---|---|---|
| Backend | Node.js + Express 4 | Modular (rutas y controladores separados), CORS, validacion estricta, manejo global de errores |
| Persistencia | Archivo JSON estructurado | backend/src/data/salidas.json con 14 registros semilla de puertos reales |
| Frontend | React 18 con Vite | Hooks reactivos, renderizado optimizado, responsive mobile-first |
| Estilos y UI | Tailwind CSS + Lucide Icons | Look and feel Apple (vidrio esmerilado backdrop-blur, pill buttons, modales fluidos, tipografia SF) |
| Pruebas de API | Thunder Client / Postman / Automated Suite | Script test-api.js que verifica los 6 endpoints y validaciones 400/404 |

---

## Estructura del Repositorio

Cumple de forma exacta con la arquitectura solicitada en el documento de requerimientos:

```text
lanchaya/
├── backend/
│   ├── src/
│   │   ├── index.js                     # Servidor Express (puerto 3000)
│   │   ├── routes/
│   │   │   └── salidas.js               # Enrutador de /api/salidas y /api/destinos
│   │   ├── controllers/
│   │   │   └── salidas.controller.js    # Logica CRUD, validaciones y filtros
│   │   └── data/
│   │       └── salidas.json             # 14 salidas iniciales (empresas y rutas reales)
│   ├── test-api.js                      # Suite automatizada de pruebas para los 6 endpoints
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx                      # Vista principal, estados de carga, vacio y error
│   │   ├── components/
│   │   │   ├── SalidaCard.jsx           # Tarjeta con precios, indicador de cupos y acciones
│   │   │   ├── Filtros.jsx              # Select destino dinamico, fecha, tipo y buscador
│   │   │   ├── SalidaForm.jsx           # Modal de creacion y edicion con validacion
│   │   │   ├── ConfirmModal.jsx         # Modal de confirmacion para eliminar
│   │   │   ├── Header.jsx               # Navegacion y boton de nueva salida
│   │   │   ├── StatsBar.jsx             # Metricas rapidas (salidas, cupos, precios)
│   │   │   └── Toast.jsx                # Notificacion flotante estilo Dynamic Island
│   │   ├── services/
│   │   │   └── api.js                   # Cliente fetch para consumir la API REST
│   │   ├── index.css                    # Estilos globales y capas Apple Glass
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── package.json                         # Scripts de conveniencia en la raiz
└── README.md
```

---

## Instalacion y Ejecucion

Requisitos: Tener instalado Node.js (version 18 o superior).

### 1. Iniciar el Backend (Servidor Express)

Abre una terminal y ejecuta:

```bash
cd backend
npm install
npm run dev
```

El servidor arrancara en: http://localhost:3000

Para ejecutar la suite de pruebas automatizadas de la API:
```bash
npm test
```

### 2. Iniciar el Frontend (React + Vite)

Abre otra terminal y ejecuta:

```bash
cd frontend
npm install
npm run dev
```

La aplicacion web estara disponible en: http://localhost:5173

---

## Documentacion de la API REST

Todos los endpoints responden en formato JSON y estan bajo el prefijo /api:

| Metodo | Ruta | Descripcion | Codigo Exito | Codigos Error |
|---|---|---|---|---|
| GET | /api/destinos | Lista ordenada de destinos unicos sin repetir | 200 OK | 500 |
| GET | /api/salidas | Lista salidas ordenadas por fecha mas proxima. Acepta query params: ?destino=, ?fecha=, ?tipo=, ?q= | 200 OK | 500 |
| GET | /api/salidas/:id | Detalle de una salida fluvial | 200 OK | 400, 404 |
| POST | /api/salidas | Registra una nueva salida fluvial | 201 Created | 400 |
| PUT | /api/salidas/:id | Actualiza una salida existente | 200 OK | 400, 404 |
| DELETE | /api/salidas/:id | Elimina una salida del itinerario | 204 No Content | 400, 404 |

---

### Ejemplos de uso con curl o Thunder Client

#### 1. Obtener lista de destinos unicos
```bash
curl -X GET http://localhost:3000/api/destinos
```
Respuesta (200):
```json
["Caballococha", "Mazan", "Nauta", "Pucallpa", "Requena", "Santa Rosa", "Tamshiyacu", "Yurimaguas"]
```

#### 2. Filtrar salidas por destino y tipo
```bash
curl -X GET "http://localhost:3000/api/salidas?destino=Nauta&tipo=rapido"
```

#### 3. Busqueda por texto (Reto opcional)
```bash
curl -X GET "http://localhost:3000/api/salidas?q=Maranon"
```

#### 4. Registrar una nueva salida (POST)
```bash
curl -X POST http://localhost:3000/api/salidas \
  -H "Content-Type: application/json" \
  -d '{
    "empresa": "Expreso Nanay",
    "embarcacion": "Rio Tigre I",
    "tipo": "rapido",
    "destino": "Nauta",
    "puerto": "Puerto Productores",
    "fechaHora": "2026-11-12T07:00",
    "duracionHoras": 2,
    "precio": 25,
    "cupos": 35
  }'
```

---

## Reglas de Validacion

El backend y el frontend aplican las siguientes reglas:
1. Obligatorios: empresa, destino, puerto y fechaHora no pueden estar vacios.
2. Precio: Debe ser un valor numerico mayor a 0.
3. Tipo: Solo admite uno de los siguientes tres valores: lancha, rapido, deslizador.
4. Fecha y Hora: Al crear un registro, fechaHora no puede estar en el pasado.
5. Errores HTTP: Respuestas con codigo 400 Bad Request y mensaje descriptivo en { "error": "..." }.

---

## Retos Opcionales Implementados (+2 Puntos)

1. Indicador dinamico de cupos disponibles con codigo de color:
   - Verde: Mas de 15 cupos disponibles (capacidad comoda).
   - Amarillo: Entre 5 y 15 cupos disponibles (ultimos asientos).
   - Rojo con pulso animado: Entre 1 y 4 cupos disponibles (a punto de agotarse).
   - Gris: 0 cupos disponibles (Agotado).

2. Busqueda en tiempo real por texto:
   - Buscador Spotlight que filtra instantaneamente por nombre de empresa o embarcacion.

3. 14 registros de prueba realistas:
   - Supera ampliamente el minimo de 8 requeridos con empresas representativas de Iquitos (Naviera Henry, Expreso Maranon, Fluvial Amazonas, Golfinho, Lineas de la Selva, etc.).

4. Diseno Apple Human Interface:
   - Cuadro de mando responsive para celulares y tablets, modo visual de alto contraste y legibilidad para el sol en puertos.
   - Skeletons de carga, avisos de desconexion con boton de reintento y notificaciones temporales estilo Dynamic Island.

---

## Licencia
Proyecto academico y comunitario desarrollado para el transporte fluvial en la Amazonia Peruana.
