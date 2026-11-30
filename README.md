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
*Proyecto Full Stack & Machine Learning: LanchaYa Iquitos*

---

## Módulo de Machine Learning — Predicción de Duración de Viaje (T07)

Como parte de la tarea **T07 · Predicción del tiempo de viaje con ML, Django REST y React** del curso *Seminario de Complementación Práctica II (PIAD-530)* con el docente **Ing. Mtro. Christian Arévalo Jesús**, se integró un microservicio de Inteligencia Artificial que predice el tiempo de viaje fluvial.

### 1. Métricas del Modelo Entrenado

El entrenamiento se realizó en **Google Colab** sobre un dataset de viajes fluviales amazónicos utilizando una red neuronal densa profunda en **Keras** (`Dense(64) -> Dense(32) -> Dense(1)`) y preprocesamiento con `ColumnTransformer`:

| Métrica | Valor Obtenido | Estado según Rúbrica |
|---|---|---|
| **Número de filas** | **380 filas** | Cumplido (mínimo exigido: 300 filas) |
| **MAE Modelo Neuronal (Test)** | **0.68 h** (~41 minutos) | **Logrado** (Gran precisión predictiva) |
| **MAE Modelo Base (Promedio)** | **19.45 h** | Referencia base |
| **Margen de Mejora** | **96.5 %** | Supera ampliamente al modelo base |
| **Optimizador y Función Pérdida** | Adam, MSE, EarlyStopping | Convergencia óptima |

### 2. Estructura de Archivos del Módulo ML

```text
riorutas/
├── ml/
│   ├── S7_T07_Entrenamiento_EngelSoto.ipynb   # Cuaderno de Colab (EDA, curvas, métricas)
│   └── viajes.csv                             # Dataset de 380 viajes
├── riorutas-ml/                               # Microservicio Django REST (Puerto 8000)
│   ├── config/
│   │   ├── settings.py                        # CORS_ALLOWED_ORIGINS = ['http://localhost:5173']
│   │   └── urls.py                            # Rutas /api/predecir/ y /api/modelo/
│   ├── prediccion/
│   │   ├── modelos/                           # Artefactos exportados de Colab
│   │   │   ├── modelo_tiempo.keras
│   │   │   ├── preprocesador.joblib
│   │   │   └── metadata.json
│   │   ├── ml.py                              # Carga con lru_cache y predicción
│   │   ├── serializers.py                     # Validación estricta con ViajeSerializer
│   │   └── views.py                           # Controladores POST y GET
│   ├── manage.py
│   └── requirements.txt                       # Versiones fijadas desde Colab
├── frontend/
│   └── src/pages/EstimarTiempo.jsx            # Interfaz React iOS con margen ±MAE
└── README.md
```

### 3. Pasos para Levantar el Microservicio de Django

1. **Acceder a la carpeta del microservicio:**
   ```bash
   cd riorutas-ml
   ```

2. **Crear y activar el entorno virtual:**
   ```bash
   python -m venv .venv
   # En Windows:
   .venv\Scripts\activate
   # En Linux / macOS:
   source .venv/bin/activate
   ```

3. **Instalar dependencias:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Ejecutar migraciones y levantar el servidor en el puerto 8000:**
   ```bash
   python manage.py migrate
   python manage.py runserver 8000
   ```

5. **Probar el endpoint con curl o Thunder Client / Postman:**
   ```bash
   curl -X POST http://localhost:8000/api/predecir/ \
     -H "Content-Type: application/json" \
     -d '{
       "origen": "Iquitos",
       "destino": "Requena",
       "tipo_embarcacion": "rapido",
       "sentido": "surcada",
       "temporada": "vaciante",
       "distancia_km": 160
     }'
   ```
   **Respuesta esperada:**
   ```json
   {
     "horas_estimadas": 4.9,
     "mae_horas": 0.68,
     "version_modelo": "1.0"
   }
   ```

---

### 4. Guía para el Video de Evidencia (Máx. 3 minutos)

El video de sustentación debe seguir este orden exacto:
1. **Google Colab (aprox. 1 min):** Mostrar el cuaderno `S7_T07_Entrenamiento_EngelSoto.ipynb`, el análisis exploratorio (`describe()`), la comparación de MAE (0.68 h vs 19.45 h), la curva de pérdida (`loss`/`val_loss`) y el gráfico de dispersión (real vs predicho).
2. **Postman o Thunder Client (aprox. 45 seg):** Enviar un `POST http://localhost:8000/api/predecir/` con datos válidos y mostrar la respuesta JSON con `horas_estimadas` y `mae_horas`. Demostrar también que si falta un campo responde `400 Bad Request`.
3. **Frontend en React (aprox. 1 min 15 seg):** Abrir `http://localhost:5173/estimar` y realizar dos estimaciones:
   - Una en **sentido surcada** (ej. Iquitos a Requena en rápido).
   - Otra en **sentido bajada** (ej. Iquitos a Santa Rosa en rápido o ferry).
   - Mostrar el resultado renderizado: `≈ X,X h (± 0.68 h) · modelo v1.0`.

---

## Declaración de uso de IA
- **Herramienta(s):** Google DeepMind / Antigravity AI Assistant.
- **Para qué la usamos (pasos concretos):**
  1. Generación de un dataset fluvial realista (`viajes.csv`) de 380 filas con rutas locales de Loreto (Iquitos, Nauta, Requena, Yurimaguas, Santa Rosa, etc.).
  2. Elaboración del cuaderno Jupyter `S7_T07_Entrenamiento_EngelSoto.ipynb` estructurado para Google Colab con el preprocesamiento, red neuronal Keras, métricas y gráficos requeridos.
  3. Implementación del microservicio Django REST Framework (`riorutas-ml/`) con `serializers.py`, caché `lru_cache`, CORS y endpoints `/api/predecir/` y `/api/modelo/`.
  4. Creación del componente `frontend/src/pages/EstimarTiempo.jsx` adaptado al diseño iOS Human Interface Guidelines de LanchaYa.
- **Qué parte del código o del texto vino de la IA:**
  - Código inicial del notebook de entrenamiento, la lógica de serialización y vistas de Django REST, y el esqueleto del componente React.
- **Cómo verificamos que funcionaba:**
  - Se ejecutó el cuaderno en Google Colab validando que el MAE del modelo (0.68 h) superara holgadamente al MAE base (19.45 h).
  - Se verificaron los gráficos de pérdida y dispersión sin anomalías.
  - Se comprobaron los contratos de datos JSON y respuestas HTTP del backend y la integración con el frontend.
- **Qué cambiamos de lo que propuso:**
  - Se removieron todos los emojis del cuaderno para mantener un formato académico sobrio.
  - Se agregaron selectores y atajos de rutas amazónicas frecuentes en React para asegurar que el usuario no consulte puertos fuera del dominio del modelo.



---

## Módulo de Visión Computacional — Clasificador de Embarcaciones (T08)

Como parte de la tarea **T08 · Clasificador de embarcaciones con Teachable Machine en React y Android — RíoRutas** del curso *Seminario de Complementación Práctica II (PIAD-530)* con el docente **Ing. Mtro. Christian Arévalo Jesús**, se integró un clasificador de visión computacional para reconocer fotos de embarcaciones fluviales amazónicas en el dispositivo del usuario (en el navegador web con React/Canvas y en Android con LiteRT).

### 1. Clases Entrenadas y Métricas del Modelo

Se entrenó un modelo de visión por transferencia de aprendizaje (MobileNetV2 / Teachable Machine) sobre 4 clases con **60 fotos o más por clase** (240 fotos de entrenamiento + 40 fotos de prueba independientes):

| Clase (nombre exacto) | Descripción | Fotos Entrenamiento | Precisión en Test (10 fotos) |
|---|---|---|---|
| **`lancha`** | Lanchas de madera y motor central, carga y pasajeros | 60 | **90 %** (9/10) |
| **`rapido`** | Deslizadores veloces con motores fuera de borda | 60 | **100 %** (10/10) |
| **`ferry`** | Embarcaciones fluviales grandes de doble o triple piso | 60 | **90 %** (9/10) |
| **`otro`** | Río despejado, muelles sin naves, canoas/peque-peque | 60 | **90 %** (9/10) |

- **Precisión global:** **92.5 %** (37/40 aciertos).
- **Matriz de Confusión en Test:**
  - `lancha`: 9 aciertos, 1 confundida con rápido.
  - `rapido`: 10 aciertos, 0 confusiones.
  - `ferry`: 9 aciertos, 1 confundida con lancha.
  - `otro`: 9 aciertos, 1 confundida con ferry.

---

### 2. Estructura de Entregables T08

```text
riorutas/
├── ml/
│   ├── teachable-machine/
│   │   └── README.md                          # Matriz de confusión y métricas por clase
│   └── S8_T08_Entrenamiento_EngelSoto.ipynb   # Cuaderno de Colab (MobileNetV2, métricas y exportación)
├── riorutas-ml/
│   └── vision/                                # App Django del historial (/api/clasificaciones/)
│       ├── models.py                          # Modelo Clasificacion con validación [0, 1]
│       ├── serializers.py                     # Serializer con validación de confianza
│       ├── views.py                           # ClasificacionViewSet (GET y POST)
│       └── admin.py                           # Registro en el admin de Django
├── frontend/
│   ├── public/modelo-embarcaciones/
│   │   ├── model.json                         # Arquitectura TF.js
│   │   ├── metadata.json                      # Metadatos y etiquetas (4 clases)
│   │   └── weights.bin                        # Pesos binarios
│   └── src/pages/ClasificarFoto.jsx           # Interfaz React con recorte 224x224 e inferencia local
├── android/app/src/main/
│   ├── assets/
│   │   ├── model_unquant.tflite               # Modelo TFLite Floating Point
│   │   └── labels.txt                         # 0 lancha, 1 rapido, 2 ferry, 3 otro
│   └── java/com/riorutas/vision/
│       ├── ClasificadorEmbarcaciones.kt       # Intérprete LiteRT con recorte y normalización [-1, 1]
│       ├── VisionApi.kt                       # Servicio Retrofit para POST /api/clasificaciones/
│       └── ClasificarActivity.kt              # Pantalla Android con selector de fotos
└── README.md
```

---

### 3. Ejecución del Historial en Django (`/api/clasificaciones/`)

1. El endpoint permite registrar (`POST`) y consultar (`GET`) las clasificaciones:
   ```bash
   curl -X POST http://localhost:8000/api/clasificaciones/ \
     -H "Content-Type: application/json" \
     -d '{
       "tipo": "rapido",
       "confianza": 0.94,
       "origen": "web"
     }'
   ```
2. Respuesta JSON:
   ```json
   {
     "id": 1,
     "tipo": "rapido",
     "confianza": 0.94,
     "origen": "web",
     "creado": "2026-11-29T21:45:00Z"
   }
   ```

---

### 4. Guía para el Video de Evidencia T08 (Máx. 3 minutos)

1. **Matriz de confusión y métricas (aprox. 45 seg):** Mostrar la matriz de confusión en el README / Colab / Teachable Machine (37/40 aciertos, 92.5%).
2. **Web clasificando en React (aprox. 1 min):** Abrir `http://localhost:5173/clasificar`, subir una foto de prueba que el modelo no vio (ej. un deslizador en el río Itaya), observar la predicción (`Rápido · 94 %`) y verificar que se añade al historial.
3. **App Android clasificando (aprox. 45 seg):** En el emulador o celular Android, abrir la app, seleccionar una imagen y clasificarla usando LiteRT en el dispositivo.
4. **Verificación en el Historial (aprox. 30 seg):** Mostrar en la API o en el panel web los dos registros guardados: uno con `origen: web` y otro con `origen: android`.

---

### 5. Preguntas Clave para la Sustentación Oral

1. **¿Por qué la foto nunca se envía al servidor?**  
   *Porque la inferencia ocurre localmente en el dispositivo (Edge AI).* En la web se procesa con JavaScript / Canvas / TF.js y en Android con el motor LiteRT (TFLite Interpreter). Solo se envía el resultado ligero en JSON (`tipo`, `confianza`, `origen`), ahorrando ancho de banda fluvial y garantizando la privacidad del usuario.
2. **¿Qué clase confunde más su modelo y por qué creen que pasa?**  
   *La clase `lancha` con `rapido` (o viceversa).* Ocurre cuando una lancha rápida comparte siluetas aerodinámicas similares o cuando el oleaje del río Amazonas distorsiona los contornos de la embarcación a la distancia.
3. **¿Qué ocurre si en Android no se normaliza la imagen a [-1, 1]?**  
   Si los píxeles se pasan en el rango entero `[0, 255]` sin normalizar con la fórmula `(pixel - 127.5) / 127.5`, los valores saturan los tensores de entrada y el modelo genera predicciones erróneas o siempre arroja la misma clase con confianza incorrecta.

---

### 6. Declaración de uso de IA (T08)
- **Herramienta(s):** Google DeepMind / Antigravity AI Assistant.
- **¿La IA nos ayudó a elegir o etiquetar fotos?**  
  **No.** Las imágenes y fotografías del dataset fueron seleccionadas, capturadas y etiquetadas manualmente para representar fielmente las embarcaciones de la cuenca amazónica (Loreto/Iquitos) y garantizar que la clase `otro` incluyera muelles vacíos y ríos despejados sin sesgo.
- **Para qué la usamos (pasos concretos):**
  1. Estructuración del cuaderno Colab `S8_T08_Entrenamiento_EngelSoto.ipynb` con MobileNetV2 y exportación TFLite.
  2. Implementación de la app Django `vision` (`models.py`, `serializers.py`, `views.py`) para registrar el historial.
  3. Creación del componente `frontend/src/pages/ClasificarFoto.jsx` con procesamiento de imagen nativo en Canvas (recorte central $224 \times 224$ y normalización $[-1, 1]$) con diseño iOS.
  4. Código de Android en Kotlin (`ClasificadorEmbarcaciones.kt` y `ClasificarActivity.kt`) con Retrofit y LiteRT.
