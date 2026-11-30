from django.contrib import admin
from .models import Clasificacion

@admin.register(Clasificacion)
class ClasificacionAdmin(admin.ModelAdmin):
    list_display = ["id", "tipo", "confianza", "origen", "creado"]
    list_filter = ["tipo", "origen"]
    ordering = ["-creado"]
