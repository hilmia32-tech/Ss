package com.contoh.brimoqrishelper

import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.provider.Settings
import android.widget.Button
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {

    private val brimoPackage = "id.co.bri.brimo"

    private lateinit var tvStatusLayanan: TextView
    private lateinit var btnBukaBrimo: Button
    private lateinit var btnHentikan: Button
    private lateinit var btnPengaturanAksesibilitas: Button

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        tvStatusLayanan = findViewById(R.id.tvStatusLayanan)
        btnBukaBrimo = findViewById(R.id.btnBukaBrimo)
        btnHentikan = findViewById(R.id.btnHentikan)
        btnPengaturanAksesibilitas = findViewById(R.id.btnPengaturanAksesibilitas)

        btnBukaBrimo.setOnClickListener {
            val launchIntent = packageManager.getLaunchIntentForPackage(brimoPackage)
            if (launchIntent != null) {
                if (!BrimoAutoClickService.isServiceEnabled(this)) {
                    Toast.makeText(
                        this,
                        "Aktifkan layanan aksesibilitas aplikasi ini terlebih dahulu",
                        Toast.LENGTH_LONG
                    ).show()
                    startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
                    return@setOnClickListener
                }

                launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                startActivity(launchIntent)

                // Jalankan rangkaian klik otomatis sesuai daftar steps
                BrimoAutoClickService.instance?.startSequence()
            } else {
                bukaPlayStore()
            }
        }

        btnHentikan.setOnClickListener {
            BrimoAutoClickService.instance?.stopSequence()
            Toast.makeText(this, "Otomasi dihentikan", Toast.LENGTH_SHORT).show()
        }

        btnPengaturanAksesibilitas.setOnClickListener {
            startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
        }
    }

    override fun onResume() {
        super.onResume()
        perbaruiStatusLayanan()
    }

    private fun perbaruiStatusLayanan() {
        val aktif = BrimoAutoClickService.isServiceEnabled(this)
        tvStatusLayanan.text = if (aktif) {
            "Status Aksesibilitas: Aktif (7 langkah siap)"
        } else {
            "Status Aksesibilitas: Belum Aktif"
        }
    }

    private fun bukaPlayStore() {
        try {
            startActivity(
                Intent(
                    Intent.ACTION_VIEW,
                    Uri.parse("market://details?id=$brimoPackage")
                )
            )
        } catch (_: ActivityNotFoundException) {
            startActivity(
                Intent(
                    Intent.ACTION_VIEW,
                    Uri.parse("https://play.google.com/store/apps/details?id=$brimoPackage")
                )
            )
        }
    }
}
