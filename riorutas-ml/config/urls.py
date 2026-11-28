from django.urls import path
from prediccion import views

urlpatterns = [
    path('api/predecir/', views.predecir, name='predecir_tiempo'),
    path('api/modelo/', views.info_modelo, name='info_modelo'),
]
