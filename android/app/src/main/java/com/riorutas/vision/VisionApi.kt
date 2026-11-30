package com.riorutas.vision

import retrofit2.http.Body
import retrofit2.http.POST

data class ClasificacionDto(
    val tipo: String,
    val confianza: Float,
    val origen: String = "android"
)

interface VisionApi {
    @POST("api/clasificaciones/")
    suspend fun registrar(@Body c: ClasificacionDto): ClasificacionDto
}
