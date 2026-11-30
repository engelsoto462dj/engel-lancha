from django.urls import path
from rest_framework.routers import DefaultRouter
from prediccion import views as pred_views
from vision.views import ClasificacionViewSet

router = DefaultRouter()
router.register('api/clasificaciones', ClasificacionViewSet, basename='clasificacion')

urlpatterns = [
    path('api/predecir/', pred_views.predecir, name='predecir_tiempo'),
    path('api/modelo/', pred_views.info_modelo, name='info_modelo'),
] + router.urls
