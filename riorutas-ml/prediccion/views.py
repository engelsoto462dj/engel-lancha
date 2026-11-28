from rest_framework.decorators import api_view
from rest_framework.response import Response
from . import ml
from .serializers import ViajeSerializer

@api_view(["GET", "POST"])
def predecir(request):
    if request.method == "GET":
        return Response({
            "descripcion": "Endpoint de predicción de tiempo de viaje fluvial con Redes Neuronales.",
            "metodo_requerido": "POST",
            "ejemplo_body": {
                "origen": "Iquitos",
                "destino": "Requena",
                "tipo_embarcacion": "rapido",
                "sentido": "surcada",
                "temporada": "vaciante",
                "distancia_km": 160
            }
        })

    s = ViajeSerializer(data=request.data)
    s.is_valid(raise_exception=True)  # responde 400 si falta un campo
    horas = ml.predecir(s.validated_data)
    _, _, meta = ml.cargar()
    return Response({
        "horas_estimadas": round(horas, 1),
        "mae_horas": meta["mae_test"],
        "version_modelo": meta["version"]
    })

@api_view(["GET"])
def info_modelo(request):
    return Response(ml.cargar()[2])
