package com.contoh.brimoqrishelper

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.GestureDescription
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Path
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.text.TextUtils
import android.view.accessibility.AccessibilityEvent
import android.widget.Toast

sealed class ActionStep {
    data class Click(
        val x: Float,
        val y: Float,
        val delayBeforeMs: Long
    ) : ActionStep()
}

class BrimoAutoClickService : AccessibilityService() {

    private val handler = Handler(Looper.getMainLooper())
    private var isRunning = false
    private val pendingRunnables = mutableListOf<Runnable>()

    private val steps = listOf(
        ActionStep.Click(x = 460f, y = 2150f, delayBeforeMs = 10000L), // 1. Klik Login (10 detik)
        ActionStep.Click(x = 350f, y = 1840f, delayBeforeMs = 3000L),  // 2. Klik kolom input (3 detik)
        ActionStep.Click(x = 340f, y = 1180f, delayBeforeMs = 3000L),  // 3. Klik posisi setelah naik / keyboard muncul (3 detik)
        ActionStep.Click(x = 140f, y = 1065f, delayBeforeMs = 3000L),  // 4. Klik Tempel (3 detik)
        ActionStep.Click(x = 550f, y = 1350f, delayBeforeMs = 3000L),  // 5. Klik Login (3 detik)
        ActionStep.Click(x = 535f, y = 2100f, delayBeforeMs = 7000L),  // 6. Klik QRIS (7 detik)
        ActionStep.Click(x = 535f, y = 2100f, delayBeforeMs = 5000L)   // 7. Klik QR Transfer (5 detik)
    )

    override fun onServiceConnected() {
        super.onServiceConnected()
        instance = this
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        // Tidak wajib memproses event jika hanya menjalankan urutan koordinat terjadwal
    }

    override fun onInterrupt() {
        stopSequence()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_START_STEPS -> startSequence()
            ACTION_STOP_STEPS -> stopSequence()
        }
        return START_NOT_STICKY
    }

    fun startSequence() {
        stopSequence()
        if (steps.isEmpty()) return
        isRunning = true

        var accumulatedDelay = 0L
        steps.forEachIndexed { index, step ->
            when (step) {
                is ActionStep.Click -> {
                    accumulatedDelay += step.delayBeforeMs
                    val runnable = Runnable {
                        if (!isRunning) return@Runnable
                        performTap(step.x, step.y)
                        if (index == steps.lastIndex) {
                            isRunning = false
                            Toast.makeText(
                                applicationContext,
                                "Urutan klik selesai dijalankan",
                                Toast.LENGTH_SHORT
                            ).show()
                        }
                    }
                    pendingRunnables.add(runnable)
                    handler.postDelayed(runnable, accumulatedDelay)
                }
            }
        }
    }

    fun stopSequence() {
        isRunning = false
        pendingRunnables.forEach { handler.removeCallbacks(it) }
        pendingRunnables.clear()
    }

    private fun performTap(x: Float, y: Float) {
        val path = Path().apply {
            moveTo(x, y)
        }
        val gesture = GestureDescription.Builder()
            .addStroke(GestureDescription.StrokeDescription(path, 0L, 60L))
            .build()

        dispatchGesture(gesture, object : GestureResultCallback() {
            override fun onCompleted(gestureDescription: GestureDescription?) {
                super.onCompleted(gestureDescription)
            }

            override fun onCancelled(gestureDescription: GestureDescription?) {
                super.onCancelled(gestureDescription)
            }
        }, null)
    }

    override fun onDestroy() {
        stopSequence()
        if (instance == this) {
            instance = null
        }
        super.onDestroy()
    }

    companion object {
        const val ACTION_START_STEPS = "com.contoh.brimoqrishelper.action.START_STEPS"
        const val ACTION_STOP_STEPS = "com.contoh.brimoqrishelper.action.STOP_STEPS"

        @Volatile
        var instance: BrimoAutoClickService? = null
            private set

        fun isServiceEnabled(context: Context): Boolean {
            if (instance != null) return true
            val expectedComponent = ComponentName(context, BrimoAutoClickService::class.java)
            val enabledServices = Settings.Secure.getString(
                context.contentResolver,
                Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
            ) ?: return false

            val colonSplitter = TextUtils.SimpleStringSplitter(':')
            colonSplitter.setString(enabledServices)
            while (colonSplitter.hasNext()) {
                val componentName = colonSplitter.next()
                val enabledComponent = ComponentName.unflattenFromString(componentName)
                if (enabledComponent == expectedComponent) {
                    return true
                }
            }
            return false
        }
    }
}
