# 🚢 LanchaYa Iquitos — Sistema Fluvial Full Stack

> **Aplicación web Full Stack para consulta, registro, edición y control de salidas fluviales (lanchas, rápidos y deslizadores) desde los puertos de Iquitos hacia la cuenca amazónica.**

---

## 👥 Integrantes
- **Christian Arévalo Jesús** (@Christian Arévalo Jesús)
- **Equipo de Desarrollo LanchaYa Iquitos**

---

## 🌊 Problema Regional Solucionado
En **Iquitos**, la ciudad más grande del mundo sin conexión por carretera, el río Amazonas y sus afluentes son las únicas vías de transporte hacia **Nauta, Requena, Yurimaguas, Pucallpa, Caballococha y la triple frontera con Colombia y Brasil (Santa Rosa)**.

Históricamente, los pasajeros debían trasladarse físicamente a los puertos (**Puerto Henry, Puerto Masusa, Puerto Productores, Bellavista Nanay**), consultar pizarras escritas a mano o guiarse por publicaciones desactualizadas en redes sociales, perdiendo tiempo y dinero. 

**LanchaYa** centraliza la información en una plataforma accesible, ultra-legible en teléfonos celulares (pensada para pasajeros consultando desde los muelles bajo el sol tropical) con estética minimalista inspirada en **Apple Human Interface Guidelines (HIG)**.

---

## 🛠️ Stack Tecnológico

| Capa | Tecnología | Características clave |
|---|---|---|
| **Backend** | **Node.js + Express 4** | Modular (rutas y controladores separados), CORS, validación estricta, manejo global de errores |
| **Persistencia** | **Archivo JSON estructurado** | `backend/src/data/salidas.json` con 14 registros semilla de puertos reales |
| **Frontend** | **React 18 con Vite** | Hooks reactivos, renderizado optimizado, responsive mobile-first |
| **Estilos & UI** | **Tailwind CSS + Lucide Icons** | Look & feel Apple (vidrio esmerilado `backdrop-blur`, pill buttons, modales fluidos, tipografía SF) |
| **Pruebas de API** | **Thunder Client / Postman / Automated Suite** | Script `test-api.js` que verifica los 6 endpoints y validaciones 400/404 |

---

## 📂 Estructura del Repositorio

Cumple de forma exacta con la arquitectura solicitada en el documento de requerimientos:

```text
lanchaya/
├── backend/
│   ├── src/
│   │   ├── index.js                     # Servidor Express (puerto 3000)
│   │   ├── routes/
│   │   │   └── salidas.js               # Enrutador de /api/salidas y /api/destinos
│   │   ├── controllers/
│   │   │   └── salidas.controller.js    # Lógica CRUD, validaciones y filtros
│   │   └── data/
│   │       └── salidas.json             # 14 salidas iniciales (empresas y rutas reales)
│   ├── test-api.js                      # Suite automatizada de pruebas para los 6 endpoints
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx                      # Vista principal, estados de carga, vacío y error
│   │   ├── components/
│   │   │   ├── SalidaCard.jsx           # Tarjeta con precios, indicador de cupos y acciones
│   │   │   ├── Filtros.jsx              # Select destino dinámico, fecha, tipo y buscador
│   │   │   ├── SalidaForm.jsx           # Modal de creación y edición con validación
│   │   │   ├── ConfirmModal.jsx         # Modal de confirmación para eliminar
│   │   │   ├── Header.jsx               # Navegación y botón de nueva salida
│   │   │   ├── StatsBar.jsx             # Métricas rápidas (salidas, cupos, precios)
│   │   │   └── Toast.jsx                # Notificación flotante estilo Dynamic Island
│   │   ├── services/
│   │   │   └── api.js                   # Cliente fetch para consumir la API REST
│   │   ├── index.css                    # Estilos globales y capas Apple Glass
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── package.json                         # Scripts de conveniencia en la raíz
└── README.md
```

---

## 🚀 Instalación y Ejecución

Requisitos: Tener instalado **Node.js** (versión 18 o superior).

### 1. Iniciar el Backend (Servidor Express)

Abre una terminal y ejecuta:

```bash
cd backend
npm install
npm run dev
```

El servidor arrancará en: **`http://localhost:3000`**

Para ejecutar la **suite de pruebas automatizadas de la API**:
```bash
npm test
```

### 2. Iniciar el Frontend (React + Vite)

Abre **otra terminal** y ejecuta:

```bash
cd frontend
npm install
npm run dev
```

La aplicación web estará disponible en: **`http://localhost:5173`** (o el puerto asignado por Vite).

---

## 📡 Documentación de la API REST

Todos los endpoints responden en formato JSON y están bajo el prefijo `/api`:

| Método | Ruta | Descripción | Código Éxito | Códigos Error |
|---|---|---|---|---|
| **GET** | `/api/destinos` | Lista ordenada de destinos únicos sin repetir | `200 OK` | `500` |
| **GET** | `/api/salidas` | Lista salidas ordenadas por fecha más próxima. Acepta query params: `?destino=`, `?fecha=`, `?tipo=`, `?q=` | `200 OK` | `500` |
| **GET** | `/api/salidas/:id` | Detalle de una salida fluvial | `200 OK` | `400`, `404` |
| **POST** | `/api/salidas` | Registra una nueva salida fluvial | `201 Created` | `400` |
| **PUT** | `/api/salidas/:id` | Actualiza una salida existente | `200 OK` | `400`, `404` |
| **DELETE** | `/api/salidas/:id` | Elimina una salida del itinerario | `204 No Content` | `400`, `404` |

---

### Ejemplos de uso con `curl` o Thunder Client

#### 1. Obtener lista de destinos únicos
```bash
curl -X GET http://localhost:3000/api/destinos
```
*Respuesta (200):*
```json
["Caballococha", "Mazán", "Nauta", "Pucallpa", "Requena", "Santa Rosa", "Tamshiyacu", "Yurimaguas"]
```

#### 2. Filtrar salidas por destino y tipo
```bash
curl -X GET "http://localhost:3000/api/salidas?destino=Nauta&tipo=rapido"
```

#### 3. Búsqueda por texto (Reto opcional)
```bash
curl -X GET "http://localhost:3000/api/salidas?q=Marañón"
```

#### 4. Registrar una nueva salida (POST)
```bash
curl -X POST http://localhost:3000/api/salidas \
  -H "Content-Type: application/json" \
  -d '{
    "empresa": "Expreso Nanay",
    "embarcacion": "Río Tigre I",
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

## 🛡️ Reglas de Validación

El backend y el frontend aplican las siguientes reglas:
1. **Obligatorios**: `empresa`, `destino`, `puerto` y `fechaHora` no pueden estar vacíos.
2. **Precio**: Debe ser un valor numérico mayor a 0.
3. **Tipo**: Solo admite uno de los siguientes tres valores: `lancha`, `rapido`, `deslizador`.
4. **Fecha y Hora**: Al crear un registro, `fechaHora` no puede estar en el pasado.
5. **Errores HTTP**: Respuestas con código `400 Bad Request` y mensaje descriptivo en `{ "error": "..." }`.

---

## 🌟 Retos Opcionales Implementados (+2 Puntos)

1. **Indicador dinámico de cupos disponibles con código de color**:
   - 🟢 **Verde**: Más de 15 cupos disponibles (capacidad cómoda).
   - 🟡 **Amarillo**: Entre 5 y 15 cupos disponibles (últimos asientos).
   - 🔴 **Rojo con pulso animado**: Entre 1 y 4 cupos disponibles (¡A punto de agotarse!).
   - ⚪ **Agotado**: 0 cupos disponibles.

2. **Búsqueda en tiempo real por texto**:
   - Buscador Spotlight que filtra instantáneamente por nombre de **empresa** o **embarcación**.

3. **14 registros de prueba realistas**:
   - Supera ampliamente el mínimo de 8 requeridos con empresas representativas de Iquitos (Naviera Henry, Expreso Marañón, Fluvial Amazonas, Golfinho, Líneas de la Selva, etc.).

4. **Diseño Apple Human Interface**:
   - Cuadro de mando responsive para celulares y tablets, modo visual de alto contraste y legibilidad para el sol en puertos.
   - Skeletons de carga, avisos amigables de red caída con botón de reintento y notificaciones temporales estilo Dynamic Island.

---

## 📄 Licencia
Proyecto académico y comunitario desarrollado para el transporte fluvial en la Amazonía Peruana.
