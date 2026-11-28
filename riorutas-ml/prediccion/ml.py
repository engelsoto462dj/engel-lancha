import os
import json
from functools import lru_cache
from pathlib import Path

# Configurar KERAS_HOME dentro del directorio local para evitar problemas de permisos de sistema
os.environ.setdefault("KERAS_HOME", str(Path(__file__).resolve().parent))

import joblib
import keras
import pandas as pd

CARPETA = Path(__file__).resolve().parent / "modelos"

@lru_cache(maxsize=1)
def cargar():
    modelo = keras.models.load_model(CARPETA / "modelo_tiempo.keras")
    prep = joblib.load(CARPETA / "preprocesador.joblib")
    meta = json.loads((CARPETA / "metadata.json").read_text(encoding="utf-8"))
    return modelo, prep, meta

def predecir(datos: dict) -> float:
    modelo, prep, _ = cargar()
    X = prep.transform(pd.DataFrame([datos]))
    return float(modelo.predict(X, verbose=0)[0][0])
