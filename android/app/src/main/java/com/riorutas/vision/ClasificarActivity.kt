package com.riorutas.vision

import android.graphics.BitmapFactory
import android.os.Bundle
import android.widget.Toast
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.riorutas.databinding.ActivityClasificarBinding
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory

class ClasificarActivity : AppCompatActivity() {
    private lateinit var binding: ActivityClasificarBinding
    private lateinit var clasificador: ClasificadorEmbarcaciones
    private val api = Retrofit.Builder()
        .baseUrl("http://10.0.2.2:8000/") // 10.0.2.2 = IP de tu PC vista desde el emulador
        .addConverterFactory(GsonConverterFactory.create())
        .build().create(VisionApi::class.java)

    private val elegirFoto =
        registerForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
            uri ?: return@registerForActivityResult
            val foto = contentResolver.openInputStream(uri).use {
                BitmapFactory.decodeStream(it)
            }
            binding.imgFoto.setImageBitmap(foto)
            lifecycleScope.launch {
                val (tipo, conf) = withContext(Dispatchers.Default) {
                    clasificador.clasificar(foto)
                }
                binding.txtResultado.text = "%s · %.0f %%".format(tipo, conf * 100)
                runCatching { api.registrar(ClasificacionDto(tipo, conf)) }
                    .onFailure {
                        Toast.makeText(
                            this@ClasificarActivity,
                            "No se guardó: ${it.message}",
                            Toast.LENGTH_SHORT
                        ).show()
                    }
            }
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityClasificarBinding.inflate(layoutInflater)
        setContentView(binding.root)
        clasificador = ClasificadorEmbarcaciones(this)
        binding.btnElegir.setOnClickListener {
            elegirFoto.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
        }
    }

    override fun onDestroy() {
        clasificador.cerrar()
        super.onDestroy()
    }
}
