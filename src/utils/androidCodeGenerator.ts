import type { ClickStep, GeneratedFile, ProjectConfig } from '../types/automation';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeKotlinString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

export function generateAndroidProjectFiles(
  config: ProjectConfig,
  steps: ClickStep[]
): GeneratedFile[] {
  const safePackage = config.applicationId.trim() || 'com.contoh.brimoqrishelper';
  const packagePath = safePackage.replace(/\./g, '/');
  const targetPkg = config.targetPackage.trim() || 'id.co.bri.brimo';
  const appName = config.appName.trim() || 'BRImo Helper';
  const strokeMs = Math.max(10, Math.round(config.strokeDurationMs || 60));

  const stepsCode =
    steps.length === 0
      ? '        // Belum ada langkah koordinat yang ditambahkan'
      : steps
          .map((step, index) => {
            const xVal = `${Math.round(step.x)}f`;
            const yVal = `${Math.round(step.y)}f`;
            const delayVal = `${Math.max(0, Math.round(step.delayBeforeMs))}L`;
            const secondsLabel = (Math.max(0, step.delayBeforeMs) / 1000)
              .toFixed(1)
              .replace(/\.0$/, '');
            const comment = `// ${index + 1}. ${step.label} (${secondsLabel} detik)`;
            const comma = index < steps.length - 1 ? ',' : '';
            return `        ActionStep.Click(x = ${xVal}, y = ${yVal}, delayBeforeMs = ${delayVal})${comma} ${comment}`;
          })
          .join('\n');

  const serviceKt = `package ${safePackage}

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
${stepsCode}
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
            .addStroke(GestureDescription.StrokeDescription(path, 0L, ${strokeMs}L))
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
        const val ACTION_START_STEPS = "${safePackage}.action.START_STEPS"
        const val ACTION_STOP_STEPS = "${safePackage}.action.STOP_STEPS"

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
`;

  const mainActivityKt = `package ${safePackage}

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

    private val brimoPackage = "${escapeKotlinString(targetPkg)}"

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
            "Status Aksesibilitas: Aktif (${steps.length} langkah siap)"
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
`;

  const manifestXml = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <queries>
        <package android:name="${escapeXml(targetPkg)}" />
    </queries>

    <application
        android:allowBackup="true"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.AppCompat.Light.NoActionBar">

        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <service
            android:name=".BrimoAutoClickService"
            android:exported="false"
            android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE">
            <intent-filter>
                <action android:name="android.accessibilityservice.AccessibilityService" />
            </intent-filter>

            <meta-data
                android:name="android.accessibilityservice"
                android:resource="@xml/accessibility_service_config" />
        </service>

    </application>
</manifest>
`;

  const accessibilityConfigXml = `<?xml version="1.0" encoding="utf-8"?>
<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityEventTypes="typeWindowStateChanged"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:accessibilityFlags="flagDefault"
    android:canPerformGestures="true"
    android:description="@string/accessibility_service_description"
    android:notificationTimeout="100" />
`;

  const stringsXml = `<resources>
    <string name="app_name">${escapeXml(appName)}</string>
    <string name="accessibility_service_description">${escapeXml(
      config.serviceDescription
    )}</string>
</resources>
`;

  const activityMainXml = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:gravity="center_vertical"
    android:orientation="vertical"
    android:padding="24dp">

    <TextView
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:text="@string/app_name"
        android:textColor="#0F172A"
        android:textSize="22sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/tvStatusLayanan"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="8dp"
        android:text="Status Aksesibilitas: Memeriksa..."
        android:textColor="#475569"
        android:textSize="14sp" />

    <Button
        android:id="@+id/btnBukaBrimo"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="24dp"
        android:text="Buka Aplikasi BRImo" />

    <Button
        android:id="@+id/btnHentikan"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="12dp"
        android:text="Hentikan Urutan Klik" />

    <Button
        android:id="@+id/btnPengaturanAksesibilitas"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="12dp"
        android:text="Buka Pengaturan Aksesibilitas" />

</LinearLayout>
`;

  const buildGradleKts = `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "${safePackage}"
    compileSdk = 34

    defaultConfig {
        applicationId = "${safePackage}"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
}
`;

  const rootBuildGradleKts = `plugins {
    id("com.android.application") version "8.5.2" apply false
    id("org.jetbrains.kotlin.android") version "1.9.24" apply false
}
`;

  const settingsGradleKts = `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "${escapeKotlinString(appName)}"
include(":app")
`;

  const gradleProperties = `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`;

  const proguardRules = `# Keep AccessibilityService class
-keep class ${safePackage}.BrimoAutoClickService { *; }
`;

  const githubWorkflowYml = `name: Build Debug APK

on:
  workflow_dispatch:
  push:
    branches: [ main, master ]
    paths-ignore:
      - 'apk/**'

permissions:
  contents: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v5

      - name: Set up JDK 17
        uses: actions/setup-java@v5
        with:
          java-version: '17'
          distribution: 'temurin'

      - name: Accept Android SDK Licenses
        run: |
          SDK_MGR=$(command -v sdkmanager || find "\${ANDROID_HOME:-/usr/local/lib/android/sdk}" -name sdkmanager 2>/dev/null | head -n 1 || true)
          if [ -n "$SDK_MGR" ]; then
            yes | "$SDK_MGR" --licenses > /dev/null 2>&1 || true
          fi

      - name: Setup Gradle
        uses: gradle/actions/setup-gradle@v5
        with:
          gradle-version: '8.7'

      - name: Build Debug APK
        run: gradle assembleDebug --no-daemon --stacktrace

      - name: Upload APK Artifact
        uses: actions/upload-artifact@v7
        with:
          name: brimo-helper-debug-apk
          path: app/build/outputs/apk/debug/*.apk

      - name: Commit APK to Repo (apk/)
        continue-on-error: true
        run: |
          mkdir -p apk
          cp app/build/outputs/apk/debug/app-debug.apk apk/brimo-qris-helper-debug.apk
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add apk/brimo-qris-helper-debug.apk
          if ! git diff --cached --quiet; then
            git commit -m "Tambahkan APK hasil build otomatis [skip ci]"
            git push
          fi

      - name: Publish APK to GitHub Releases
        continue-on-error: true
        env:
          GH_TOKEN: \${{ secrets.GITHUB_TOKEN }}
        run: |
          if gh release view latest-apk >/dev/null 2>&1; then
            gh release upload latest-apk apk/brimo-qris-helper-debug.apk --clobber
          else
            gh release create latest-apk apk/brimo-qris-helper-debug.apk --title "BRImo Helper APK" --notes "APK Android AccessibilityService siap pasang."
          fi
`;

  return [
    {
      id: 'service',
      path: `app/src/main/java/${packagePath}/BrimoAutoClickService.kt`,
      name: 'BrimoAutoClickService.kt',
      language: 'kotlin',
      description:
        'AccessibilityService untuk mengeksekusi gesture tap berurutan dengan Handler dan dispatchGesture.',
      content: serviceKt,
    },
    {
      id: 'main-activity',
      path: `app/src/main/java/${packagePath}/MainActivity.kt`,
      name: 'MainActivity.kt',
      language: 'kotlin',
      description:
        'Activity utama untuk memeriksa status layanan aksesibilitas, membuka BRImo, dan memicu urutan klik.',
      content: mainActivityKt,
    },
    {
      id: 'manifest',
      path: 'app/src/main/AndroidManifest.xml',
      name: 'AndroidManifest.xml',
      language: 'xml',
      description:
        'Registrasi MainActivity, BrimoAutoClickService (BIND_ACCESSIBILITY_SERVICE), dan <queries> paket target.',
      content: manifestXml,
    },
    {
      id: 'a11y-config',
      path: 'app/src/main/res/xml/accessibility_service_config.xml',
      name: 'accessibility_service_config.xml',
      language: 'xml',
      description:
        'Konfigurasi meta-data AccessibilityService dengan canPerformGestures="true".',
      content: accessibilityConfigXml,
    },
    {
      id: 'strings',
      path: 'app/src/main/res/values/strings.xml',
      name: 'strings.xml',
      language: 'xml',
      description: 'Nama aplikasi dan deskripsi layanan aksesibilitas.',
      content: stringsXml,
    },
    {
      id: 'layout',
      path: 'app/src/main/res/layout/activity_main.xml',
      name: 'activity_main.xml',
      language: 'xml',
      description: 'Layout antarmuka tombol Buka Aplikasi BRImo, Hentikan, dan Pengaturan.',
      content: activityMainXml,
    },
    {
      id: 'gradle',
      path: 'app/build.gradle.kts',
      name: 'app/build.gradle.kts',
      language: 'gradle',
      description: 'Konfigurasi module app dengan minSdk 24 (syarat minimum dispatchGesture).',
      content: buildGradleKts,
    },
    {
      id: 'root-gradle',
      path: 'build.gradle.kts',
      name: 'build.gradle.kts (Root)',
      language: 'gradle',
      description: 'Konfigurasi plugin Android Gradle dan Kotlin di tingkat root proyek.',
      content: rootBuildGradleKts,
    },
    {
      id: 'settings-gradle',
      path: 'settings.gradle.kts',
      name: 'settings.gradle.kts',
      language: 'gradle',
      description: 'Pengaturan repositori Google/Maven dan registrasi module :app.',
      content: settingsGradleKts,
    },
    {
      id: 'gradle-props',
      path: 'gradle.properties',
      name: 'gradle.properties',
      language: 'properties',
      description: 'Konfigurasi JVM memory dan AndroidX untuk build Gradle.',
      content: gradleProperties,
    },
    {
      id: 'proguard',
      path: 'app/proguard-rules.pro',
      name: 'proguard-rules.pro',
      language: 'properties',
      description: 'Aturan ProGuard agar kelas BrimoAutoClickService tetap aman saat rilis.',
      content: proguardRules,
    },
    {
      id: 'gh-workflow',
      path: '.github/workflows/build-apk.yml',
      name: 'build-apk.yml (GitHub Actions)',
      language: 'yaml',
      description: 'Workflow opsional untuk build APK otomatis di GitHub Actions tanpa Android Studio.',
      content: githubWorkflowYml,
    },
  ];
}
