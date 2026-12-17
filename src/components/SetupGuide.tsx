import type { ProjectConfig } from '../types/automation';

interface SetupGuideProps {
  config: ProjectConfig;
}

export function SetupGuide({ config }: SetupGuideProps) {
  return (
    <div className="max-w-4xl flex flex-col gap-6">
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-slate-900">
          Panduan Pemasangan & Uji Coba di Android Studio
        </h2>
        <p className="text-sm text-slate-600 mt-1 leading-relaxed">
          Ikuti urutan berikut untuk membangun APK di Android Studio dan memastikan layanan aksesibilitas berjalan stabil di perangkat target.
        </p>

        <ol className="mt-6 flex flex-col gap-5 divide-y divide-slate-200">
          <li className="pt-1">
            <h3 className="text-sm font-semibold text-slate-900">
              01. Buat Proyek Android Studio Baru
            </h3>
            <p className="text-sm text-slate-600 mt-1 leading-relaxed">
              Pilih template <strong>Empty Views Activity</strong> dengan bahasa <strong>Kotlin</strong>, Package Name{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
                {config.applicationId}
              </code>
              , dan Minimum SDK <strong>API 24 (Android 7.0)</strong> agar{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
                AccessibilityService.dispatchGesture()
              </code>{' '}
              dapat digunakan.
            </p>
          </li>

          <li className="pt-5">
            <h3 className="text-sm font-semibold text-slate-900">
              02. Unduh &amp; Ekstrak Berkas Proyek Lengkap (.zip)
            </h3>
            <p className="text-sm text-slate-600 mt-1 leading-relaxed">
              Klik tombol <strong>Unduh Proyek (.zip)</strong> di pojok kanan atas untuk mengunduh proyek Android Studio utuh (sudah mencakup{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
                settings.gradle.kts
              </code>
              ,{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
                build.gradle.kts
              </code>
              , serta seluruh folder{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
                app/src/main/
              </code>
              ). Jika tidak memakai Android Studio di PC, file{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
                .github/workflows/build-apk.yml
              </code>{' '}
              di dalam ZIP juga dapat langsung dipakai di GitHub Actions untuk menghasilkan file <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">.apk</code> secara otomatis.
            </p>
          </li>

          <li className="pt-5">
            <h3 className="text-sm font-semibold text-slate-900">
              03. Izinkan Setelan Terbatas (Android 13, 14, dan 15)
            </h3>
            <p className="text-sm text-slate-600 mt-1 leading-relaxed">
              Untuk APK yang dipasang langsung via kabel USB atau file APK (bukan dari Google Play), Android memblokir sakelar Aksesibilitas secara default. Buka{' '}
              <strong>Setelan → Aplikasi → {config.appName} → ikon titik tiga (pojok kanan atas) → Izinkan setelan terbatas</strong>, barulah aktifkan layanan di menu Aksesibilitas.
            </p>
          </li>

          <li className="pt-5">
            <h3 className="text-sm font-semibold text-slate-900">
              04. Verifikasi Koordinat Fisik dengan Lokasi Penunjuk
            </h3>
            <p className="text-sm text-slate-600 mt-1 leading-relaxed">
              Koordinat piksel bergantung pada resolusi layar perangkat ({config.screenWidth} × {config.screenHeight} px) dan ukuran font sistem. Aktifkan{' '}
              <strong>Opsi Developer → Lokasi Penunjuk (Pointer Location)</strong> di ponsel Anda untuk melihat koordinat X dan Y nyata saat mengetuk layar, lalu sesuaikan angka di tab Editor.
            </p>
          </li>

          <li className="pt-5">
            <h3 className="text-sm font-semibold text-slate-900">
              05. Pengujian Aplikasi Target ({config.targetPackage})
            </h3>
            <p className="text-sm text-slate-600 mt-1 leading-relaxed">
              Setelah layanan aksesibilitas aktif, buka aplikasi <strong>{config.appName}</strong> dan tekan tombol{' '}
              <strong>Buka Aplikasi BRImo</strong>. Apabila BRImo belum terpasang, aplikasi otomatis mengarahkan ke Play Store melalui{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
                bukaPlayStore()
              </code>
              .
            </p>
          </li>
        </ol>
      </section>
    </div>
  );
}
