import {
  ArrowDown,
  ArrowUp,
  Crosshair,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { ClickStep, ProjectConfig } from '../types/automation';

interface StepEditorProps {
  config: ProjectConfig;
  onConfigChange: (next: ProjectConfig) => void;
  steps: ClickStep[];
  selectedStepId: string | null;
  activeSimStepIndex: number | null;
  isPickingCoord: boolean;
  onTogglePickingCoord: () => void;
  onSelectStep: (id: string) => void;
  onUpdateStep: (id: string, patch: Partial<ClickStep>) => void;
  onMoveStep: (index: number, direction: -1 | 1) => void;
  onDeleteStep: (id: string) => void;
  onAddStep: () => void;
  onResetDefaults: () => void;
}

function formatSeconds(ms: number): string {
  const sec = ms / 1000;
  return Number.isInteger(sec) ? `${sec}s` : `${sec.toFixed(1)}s`;
}

export function StepEditor({
  config,
  onConfigChange,
  steps,
  selectedStepId,
  activeSimStepIndex,
  isPickingCoord,
  onTogglePickingCoord,
  onSelectStep,
  onUpdateStep,
  onMoveStep,
  onDeleteStep,
  onAddStep,
  onResetDefaults,
}: StepEditorProps) {
  let runningDelay = 0;
  const stepsWithAccumulated = steps.map((step) => {
    runningDelay += Math.max(0, step.delayBeforeMs);
    return {
      step,
      accumulatedMs: runningDelay,
    };
  });

  const totalDurationMs = runningDelay;

  return (
    <div className="flex flex-col gap-6">
      {/* Konfigurasi Proyek & Layar */}
      <section className="bg-white border border-slate-200 rounded-lg p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Konfigurasi Service & Layar Target
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Perubahan di sini otomatis memperbarui kode Kotlin, AndroidManifest, dan skala koordinat simulator.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-600 font-mono">
            <span>{steps.length} langkah</span>
            <span aria-hidden="true">·</span>
            <span>Total {formatSeconds(totalDurationMs)}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-slate-700">
              Package Name (Application ID)
            </span>
            <input
              type="text"
              value={config.applicationId}
              onChange={(e) =>
                onConfigChange({ ...config, applicationId: e.target.value })
              }
              className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white"
              placeholder="com.contoh.brimoqrishelper"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-slate-700">
              Package Target (&lt;queries&gt;)
            </span>
            <input
              type="text"
              value={config.targetPackage}
              onChange={(e) =>
                onConfigChange({ ...config, targetPackage: e.target.value })
              }
              className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white"
              placeholder="id.co.bri.brimo"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-slate-700">
                Lebar Layar (px)
              </span>
              <input
                type="number"
                min={320}
                max={2560}
                value={config.screenWidth}
                onChange={(e) =>
                  onConfigChange({
                    ...config,
                    screenWidth: Math.max(320, Number(e.target.value) || 1080),
                  })
                }
                className="w-full px-2.5 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-slate-700">
                Tinggi (px)
              </span>
              <input
                type="number"
                min={480}
                max={4096}
                value={config.screenHeight}
                onChange={(e) =>
                  onConfigChange({
                    ...config,
                    screenHeight: Math.max(480, Number(e.target.value) || 2400),
                  })
                }
                className="w-full px-2.5 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-slate-700">
              Durasi Tekan Gesture (ms)
            </span>
            <input
              type="number"
              min={10}
              max={2000}
              step={10}
              value={config.strokeDurationMs}
              onChange={(e) =>
                onConfigChange({
                  ...config,
                  strokeDurationMs: Math.max(10, Number(e.target.value) || 60),
                })
              }
              className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white"
            />
          </label>
        </div>
      </section>

      {/* Daftar Langkah ActionStep.Click */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Daftar Urutan ActionStep.Click
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Pilih baris lalu ubah koordinat manual atau klik langsung pada layar perangkat di sebelah kanan.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTogglePickingCoord}
              disabled={!selectedStepId}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                isPickingCoord
                  ? 'bg-sky-700 text-white border-sky-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" />
              {isPickingCoord ? 'Mode Bidik Aktif' : 'Bidik di Layar'}
            </button>

            <button
              type="button"
              onClick={onResetDefaults}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Default
            </button>

            <button
              type="button"
              onClick={onAddStep}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Langkah
            </button>
          </div>
        </div>

        {stepsWithAccumulated.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-800">
              Belum ada langkah klik yang terdaftar.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Tambahkan langkah koordinat baru atau pulihkan 7 langkah bawaan BRImo QRIS.
            </p>
            <div className="mt-4 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={onAddStep}
                className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Tambah Langkah Pertama
              </button>
              <button
                type="button"
                onClick={onResetDefaults}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Muat 7 Langkah Default
              </button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {/* Header Kolom Desktop */}
            <div className="hidden md:grid md:grid-cols-[44px_1fr_92px_92px_112px_74px_96px] gap-3 px-5 py-2.5 bg-slate-50 text-xs font-medium text-slate-500">
              <span>No.</span>
              <span>Keterangan Langkah</span>
              <span className="text-right">X (px)</span>
              <span className="text-right">Y (px)</span>
              <span className="text-right">Jeda (ms)</span>
              <span className="text-right">Waktu</span>
              <span className="text-right">Aksi</span>
            </div>

            {stepsWithAccumulated.map(({ step, accumulatedMs }, index) => {
              const isSelected = step.id === selectedStepId;
              const isSimRunningHere = activeSimStepIndex === index;

              return (
                <div
                  key={step.id}
                  onClick={() => onSelectStep(step.id)}
                  className={`grid grid-cols-1 md:grid-cols-[44px_1fr_92px_92px_112px_74px_96px] items-center gap-3 px-5 py-3 transition-colors cursor-pointer ${
                    isSimRunningHere
                      ? 'bg-emerald-50/80'
                      : isSelected
                      ? 'bg-sky-50/70'
                      : 'hover:bg-slate-50/80'
                  }`}
                >
                  {/* Nomor Urut */}
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center justify-center w-7 h-7 rounded-md text-xs font-mono font-semibold ${
                        isSimRunningHere
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                          ? 'bg-sky-700 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="md:hidden text-xs font-medium text-slate-500">
                      T+{formatSeconds(accumulatedMs)}
                    </span>
                  </div>

                  {/* Keterangan Langkah */}
                  <div>
                    <input
                      type="text"
                      value={step.label}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) =>
                        onUpdateStep(step.id, { label: e.target.value })
                      }
                      aria-label={`Keterangan langkah ${index + 1}`}
                      className="w-full px-2.5 py-1.5 text-sm font-medium text-slate-900 bg-transparent border border-transparent hover:border-slate-200 focus:bg-white focus:border-sky-600 rounded-md focus:outline-none"
                    />
                  </div>

                  {/* X */}
                  <div className="flex items-center justify-between md:block">
                    <span className="md:hidden text-xs text-slate-500">X (px)</span>
                    <input
                      type="number"
                      min={0}
                      max={config.screenWidth}
                      value={step.x}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) =>
                        onUpdateStep(step.id, {
                          x: Math.max(
                            0,
                            Math.min(config.screenWidth, Number(e.target.value) || 0)
                          ),
                        })
                      }
                      aria-label={`Koordinat X langkah ${index + 1}`}
                      className="w-24 md:w-full px-2.5 py-1.5 text-sm font-mono text-right text-slate-900 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
                    />
                  </div>

                  {/* Y */}
                  <div className="flex items-center justify-between md:block">
                    <span className="md:hidden text-xs text-slate-500">Y (px)</span>
                    <input
                      type="number"
                      min={0}
                      max={config.screenHeight}
                      value={step.y}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) =>
                        onUpdateStep(step.id, {
                          y: Math.max(
                            0,
                            Math.min(config.screenHeight, Number(e.target.value) || 0)
                          ),
                        })
                      }
                      aria-label={`Koordinat Y langkah ${index + 1}`}
                      className="w-24 md:w-full px-2.5 py-1.5 text-sm font-mono text-right text-slate-900 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
                    />
                  </div>

                  {/* Delay */}
                  <div className="flex items-center justify-between md:block">
                    <span className="md:hidden text-xs text-slate-500">Jeda (ms)</span>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={step.delayBeforeMs}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) =>
                        onUpdateStep(step.id, {
                          delayBeforeMs: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      aria-label={`Delay milidetik langkah ${index + 1}`}
                      className="w-28 md:w-full px-2.5 py-1.5 text-sm font-mono text-right text-slate-900 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
                    />
                  </div>

                  {/* Waktu Akumulasi */}
                  <div className="hidden md:block text-right text-xs font-mono text-slate-500">
                    T+{formatSeconds(accumulatedMs)}
                  </div>

                  {/* Aksi Reorder / Hapus */}
                  <div
                    className="flex items-center justify-end gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => onMoveStep(index, -1)}
                      disabled={index === 0}
                      aria-label={`Naikkan langkah ${index + 1}`}
                      className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveStep(index, 1)}
                      disabled={index === steps.length - 1}
                      aria-label={`Turunkan langkah ${index + 1}`}
                      className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteStep(step.id)}
                      aria-label={`Hapus langkah ${index + 1}`}
                      className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
