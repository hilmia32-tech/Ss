import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import { useState } from 'react';
import type { GeneratedFile } from '../types/automation';

interface CodeExplorerProps {
  files: GeneratedFile[];
}

export function CodeExplorer({ files }: CodeExplorerProps) {
  const [selectedFileId, setSelectedFileId] = useState<string>(
    files[0]?.id ?? 'service'
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeFile =
    files.find((f) => f.id === selectedFileId) ?? files[0] ?? null;

  const handleCopy = async (file: GeneratedFile) => {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopiedId(file.id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === file.id ? null : curr));
      }, 1800);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleDownloadSingle = (file: GeneratedFile) => {
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!activeFile) return null;

  const lines = activeFile.content.split('\n');

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <h2 className="text-base font-semibold text-slate-900">
          Penyempurnaan Otomatis pada Kode Proyek
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Selain seluruh langkah koordinat yang Anda tentukan, kode di bawah ini sudah melengkapi bagian yang sering menyebabkan error kompilasi di Android Studio:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pt-4 border-t border-slate-200 text-xs text-slate-600">
          <div>
            <p className="font-semibold text-slate-900">
              1. Import & Cek Status Service
            </p>
            <p className="mt-1 leading-relaxed">
              Menambahkan <code className="font-mono text-slate-800">import android.content.Context</code> dan pengecekan <code className="font-mono text-slate-800">Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES</code> agar status tetap akurat setelah proses restart.
            </p>
          </div>
          <div>
            <p className="font-semibold text-slate-900">
              2. MainActivity & Layout Lengkap
            </p>
            <p className="mt-1 leading-relaxed">
              Menyediakan kelas <code className="font-mono text-slate-800">MainActivity.kt</code> penuh beserta tombol hentikan, tombol pengaturan, dan fallback <code className="font-mono text-slate-800">bukaPlayStore()</code>.
            </p>
          </div>
          <div>
            <p className="font-semibold text-slate-900">
              3. Konfigurasi SDK Minimum 24
            </p>
            <p className="mt-1 leading-relaxed">
              Menetapkan <code className="font-mono text-slate-800">minSdk = 24</code> di <code className="font-mono text-slate-800">build.gradle.kts</code> karena API <code className="font-mono text-slate-800">dispatchGesture</code> baru tersedia mulai Android 7.0.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-6 items-start">
        {/* Daftar File Proyek */}
        <nav
          aria-label="Berkas Proyek Android"
          className="bg-white border border-slate-200 rounded-lg overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <h3 className="text-xs font-semibold text-slate-700">
              Struktur Berkas Android ({files.length})
            </h3>
          </div>
          <ul className="divide-y divide-slate-100">
            {files.map((file) => {
              const isActive = file.id === activeFile.id;
              return (
                <li key={file.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedFileId(file.id)}
                    className={`w-full text-left px-4 py-3 flex items-start gap-2.5 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-sky-50 text-sky-950'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <FileCode2
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        isActive ? 'text-sky-700' : 'text-slate-400'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">
                        {file.name}
                      </p>
                      <p className="text-[11px] font-mono text-slate-500 truncate mt-0.5">
                        {file.path}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Tampilan Kode Sumber */}
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 font-mono truncate">
                {activeFile.path}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeFile.description}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleDownloadSingle(activeFile)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Unduh File
              </button>
              <button
                type="button"
                onClick={() => handleCopy(activeFile)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedId === activeFile.id ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Salin Kode
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto bg-slate-950 text-slate-100 p-4 text-xs leading-6 font-mono max-h-[640px]">
            <table className="w-full border-collapse">
              <tbody>
                {lines.map((line, i) => (
                  <tr key={i} className="hover:bg-white/5">
                    <td className="select-none pr-4 text-right text-slate-500 w-10 align-top">
                      {i + 1}
                    </td>
                    <td className="whitespace-pre text-slate-100">{line}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
