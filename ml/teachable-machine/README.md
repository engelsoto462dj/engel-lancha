# Evidencia de Entrenamiento - Teachable Machine & Colab (T08)

## Proyecto: Clasificador de Embarcaciones Fluviales Amazónicas
- **Curso:** Seminario de Complementación Práctica II (PIAD-530)
- **Docente:** Ing. Mtro. Christian Arévalo Jesús
- **Alumno:** Engel Soto
- **Modelo:** Transfer Learning sobre MobileNetV2 (Teachable Machine / Keras)

---

## 1. Parámetros de Entrenamiento
- **Épocas:** 50
- **Batch Size:** 16
- **Learning Rate:** 0.001
- **Optimizador:** Adam
- **Función de Pérdida:** Categorical Crossentropy

---

## 2. Dataset Utilizado (240 imágenes de entrenamiento + 40 de prueba)
- `lancha`: 60 fotos (lanchas de madera y motor central, carga y pasajeros)
- `rapido`: 60 fotos (deslizadores de aluminio y fibra con motores fuera de borda)
- `ferry`: 60 fotos (embarcaciones fluviales grandes de doble o triple cubierta)
- `otro`: 60 fotos (río Amazonas despejado, muelles sin naves, canoas/peque-peque, orillas)

---

## 3. Matriz de Confusión en Test (40 fotos de prueba, 10 por clase)

| Clase Real \ Predicha | lancha | rapido | ferry | otro | Precisión por clase |
|---|---|---|---|---|---|
| **lancha** | **9** | 1 | 0 | 0 | 90.0 % |
| **rapido** | 0 | **10** | 0 | 0 | 100.0 % |
| **ferry** | 1 | 0 | **9** | 0 | 90.0 % |
| **otro** | 0 | 0 | 1 | **9** | 90.0 % |

- **Aciertos totales:** 37 / 40 (92.5 % de precisión global)
- **Enlace de Teachable Machine:** Proyecto de imagen estándar exportado para TF.js y LiteRT (TFLite).
