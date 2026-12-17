import { useRef, useState } from 'react';
import {
  Grid,
  Play,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Square,
} from 'lucide-react';
import type { ClickStep, ProjectConfig } from '../types/automation';

interface DeviceSimulatorProps {
  config: ProjectConfig;
  steps: ClickStep[];
  selectedStepId: string | null;
  isPickingCoord: boolean;
  serviceEnabled: boolean;
  onToggleService: () => void;
  isSimulating: boolean;
  activeSimStepIndex: number | null;
  simElapsedMs: number;
  simSpeed: 1 | 5 | 10;
  onChangeSimSpeed: (speed: 1 | 5 | 10) => void;
  onStartSimulation: () => void;
  onStopSimulation: () => void;
  onSelectStep: (id: string) => void;
  onPickCoordinate: (x: number, y: number) => void;
  simToast: string | null;
  simScreenMode: 'helper-app' | 'accessibility-settings' | 'brimo-flow';
  onSwitchScreenMode: (
    mode: 'helper-app' | 'accessibility-settings' | 'brimo-flow'
  ) => void;
  onSimulateBukaBrimoButton: () => void;
}

export function DeviceSimulator({
  config,
  steps,
  selectedStepId,
  isPickingCoord,
  serviceEnabled,
  onToggleService,
  isSimulating,
  activeSimStepIndex,
  simElapsedMs,
  simSpeed,
  onChangeSimSpeed,
  onStartSimulation,
  onStopSimulation,
  onSelectStep,
  onPickCoordinate,
  simToast,
  simScreenMode,
  onSwitchScreenMode,
  onSimulateBukaBrimoButton,
}: DeviceSimulatorProps) {
  const screenRef = useRef<HTMLDivElement | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [hoverCoord, setHoverCoord] = useState<{ x: number; y: number } | null>(
    null
  );

  const selectedIndex = steps.findIndex((s) => s.id === selectedStepId);
  const activeStep =
    activeSimStepIndex !== null
      ? steps[activeSimStepIndex]
      : selectedIndex >= 0
      ? steps[selectedIndex]
      : steps[0];

  const getDeviceCoordsFromEvent = (
    e: React.MouseEvent<HTMLDivElement>
  ): { x: number; y: number } | null => {
    const el = screenRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const relY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    return {
      x: Math.round(relX * config.screenWidth),
      y: Math.round(relY * config.screenHeight),
    };
  };

  const handleScreenMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const coords = getDeviceCoordsFromEvent(e);
    if (coords) setHoverCoord(coords);
  };

  const handleScreenClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isPickingCoord) return;
    const coords = getDeviceCoordsFromEvent(e);
    if (coords) {
      onPickCoordinate(coords.x, coords.y);
    }
  };

  const totalMs = steps.reduce((acc, s) => acc + Math.max(0, s.delayBeforeMs), 0);

  return (
    <aside className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Simulator Layar Android
          </h2>
          <p className="text-xs font-mono text-slate-500 mt-0.5">
            {config.screenWidth} × {config.screenHeight} px
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowGrid((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            showGrid
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Grid className="w-3.5 h-3.5" />
          Grid Koordinat
        </button>
      </div>

      {/* Kontrol Status Layanan & Simulasi */}
      <div className="flex flex-col gap-3 bg-slate-50 border border-slate-200 rounded-md p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium">
            {serviceEnabled ? (
              <>
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="text-emerald-800">
                  AccessibilityService: Aktif
                </span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                <span className="text-amber-800">
                  AccessibilityService: Nonaktif
                </span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onToggleService}
            className="px-2.5 py-1 text-xs font-medium bg-white border border-slate-200 rounded text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {serviceEnabled ? 'Matikan' : 'Aktifkan'}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-md p-0.5">
            {([1, 5, 10] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => onChangeSimSpeed(spd)}
                className={`px-2 py-1 text-xs font-mono font-medium rounded transition-colors cursor-pointer ${
                  simSpeed === spd
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {isSimulating ? (
              <button
                type="button"
                onClick={onStopSimulation}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Square className="w-3.5 h-3.5" />
                Hentikan
              </button>
            ) : (
              <button
                type="button"
                onClick={onStartSimulation}
                disabled={steps.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-sky-700 rounded-md hover:bg-sky-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
              >
                <Play className="w-3.5 h-3.5" />
                Jalankan Urutan
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mode Layar Preview */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md text-xs font-medium">
        <button
          type="button"
          onClick={() => onSwitchScreenMode('brimo-flow')}
          className={`flex-1 px-2.5 py-1.5 rounded transition-colors cursor-pointer whitespace-nowrap ${
            simScreenMode === 'brimo-flow'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Alur BRImo
        </button>
        <button
          type="button"
          onClick={() => onSwitchScreenMode('helper-app')}
          className={`flex-1 px-2.5 py-1.5 rounded transition-colors cursor-pointer whitespace-nowrap ${
            simScreenMode === 'helper-app'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          MainActivity
        </button>
        <button
          type="button"
          onClick={() => onSwitchScreenMode('accessibility-settings')}
          className={`flex-1 px-2.5 py-1.5 rounded transition-colors cursor-pointer whitespace-nowrap ${
            simScreenMode === 'accessibility-settings'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Setelan Android
        </button>
      </div>

      {/* Bingkai Ponsel Proporsional */}
      <div className="flex flex-col items-center">
        <div className="w-full max-w-[290px] bg-slate-900 rounded-[28px] p-2.5 shadow-sm border border-slate-800">
          {/* Layar Perangkat */}
          <div
            ref={screenRef}
            onMouseMove={handleScreenMouseMove}
            onMouseLeave={() => setHoverCoord(null)}
            onClick={handleScreenClick}
            className={`relative w-full aspect-[9/20] rounded-[20px] overflow-hidden select-none bg-slate-950 ${
              isPickingCoord ? 'cursor-crosshair' : 'cursor-default'
            }`}
          >
            {/* Status Bar Android */}
            <div className="absolute top-0 inset-x-0 z-20 flex items-center justify-between px-4 pt-2 pb-1 text-[10px] font-mono text-white/80 bg-black/20">
              <span>12:36</span>
              <span className="w-12 h-2.5 rounded-full bg-black/70" />
              <span>5G 98%</span>
            </div>

            {/* Konten Layar Sesuai Mode */}
            {simScreenMode === 'helper-app' && (
              <div className="w-full h-full bg-slate-50 flex flex-col justify-center px-5 text-slate-900">
                <div className="flex items-center gap-2 text-sky-700 mb-2">
                  <Smartphone className="w-4 h-4" />
                  <span className="text-[11px] font-mono">
                    {config.applicationId}
                  </span>
                </div>
                <h3 className="text-base font-bold">{config.appName}</h3>
                <p className="text-[11px] text-slate-600 mt-1">
                  Status Aksesibilitas:{' '}
                  <span className="font-semibold">
                    {serviceEnabled
                      ? `Aktif (${steps.length} langkah siap)`
                      : 'Belum Aktif'}
                  </span>
                </p>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSimulateBukaBrimoButton();
                  }}
                  className="mt-5 w-full py-2.5 px-3 text-xs font-semibold text-white bg-sky-700 rounded-md hover:bg-sky-800 transition-colors cursor-pointer"
                >
                  Buka Aplikasi BRImo
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onStopSimulation();
                  }}
                  className="mt-2 w-full py-2 px-3 text-xs font-medium text-slate-700 bg-slate-200 rounded-md hover:bg-slate-300 transition-colors cursor-pointer"
                >
                  Hentikan Urutan Klik
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSwitchScreenMode('accessibility-settings');
                  }}
                  className="mt-2 w-full py-2 px-3 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Buka Pengaturan Aksesibilitas
                </button>
              </div>
            )}

            {simScreenMode === 'accessibility-settings' && (
              <div className="w-full h-full bg-white flex flex-col pt-10 px-4 text-slate-900">
                <div className="pb-3 border-b border-slate-200">
                  <p className="text-[10px] text-slate-500">
                    Setelan · Aksesibilitas
                  </p>
                  <h3 className="text-sm font-semibold mt-0.5">
                    Aplikasi yang Didownload
                  </h3>
                </div>

                <div className="mt-3 p-3 rounded-lg border border-slate-200 bg-slate-50">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-slate-900">
                        {config.appName}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        {serviceEnabled ? 'Aktif' : 'Nonaktif'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleService();
                      }}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded cursor-pointer transition-colors ${
                        serviceEnabled
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-300 text-slate-800'
                      }`}
                    >
                      {serviceEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-600 mt-2 leading-relaxed">
                    {config.serviceDescription}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSwitchScreenMode('helper-app');
                  }}
                  className="mt-auto mb-5 py-2 text-xs font-medium text-sky-700 border border-sky-200 rounded-md hover:bg-sky-50 cursor-pointer"
                >
                  Kembali ke {config.appName}
                </button>
              </div>
            )}

            {simScreenMode === 'brimo-flow' && (
              <div className="w-full h-full bg-gradient-to-b from-[#00529C] via-[#004584] to-[#002D5A] text-white flex flex-col justify-between pt-10 pb-5 px-4">
                {/* Header Mock Target App */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-mono text-sky-200">
                      {config.targetPackage}
                    </p>
                    <p className="text-xs font-semibold mt-0.5">
                      {activeStep
                        ? `Tahap: ${activeStep.label}`
                        : 'Pratinjau Target'}
                    </p>
                  </div>
                </div>

                {/* Area Konten Simulasi Dinamis sesuai Stage */}
                <div className="my-auto flex flex-col gap-2">
                  {(activeStep?.screenStage === 'login-sheet' ||
                    activeStep?.screenStage === 'keyboard-up' ||
                    activeStep?.screenStage === 'paste-popup' ||
                    activeStep?.screenStage === 'login-submit') && (
                    <div className="bg-white text-slate-900 rounded-xl p-3 shadow-sm">
                      <p className="text-[10px] font-medium text-slate-500">
                        Username / Password
                      </p>
                      <div className="mt-1.5 h-7 rounded border border-slate-300 bg-slate-50 px-2 flex items-center text-[11px] font-mono text-slate-700">
                        {activeStep.screenStage === 'paste-popup' ||
                        activeStep.screenStage === 'login-submit'
                          ? '••••••••••••'
                          : 'Ketuk untuk tempel'}
                      </div>
                      <div className="mt-2 h-7 rounded bg-[#00529C] text-white flex items-center justify-center text-[11px] font-semibold">
                        Login
                      </div>
                    </div>
                  )}

                  {(activeStep?.screenStage === 'home-qris' ||
                    activeStep?.screenStage === 'qris-transfer') && (
                    <div className="bg-white/10 border border-white/15 rounded-xl p-3">
                      <p className="text-[10px] text-sky-100">Menu Utama</p>
                      <div className="grid grid-cols-3 gap-2 mt-2 text-center text-[10px]">
                        <div className="p-2 rounded bg-white/10">Transfer</div>
                        <div className="p-2 rounded bg-white/10">BRIVA</div>
                        <div className="p-2 rounded bg-amber-500 text-slate-950 font-semibold">
                          {activeStep.screenStage === 'qris-transfer'
                            ? 'QR Transfer'
                            : 'QRIS'}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Bar Bawah Mockup */}
                <div className="flex items-center justify-center">
                  <div className="w-full py-2 rounded-lg bg-white/15 text-center text-[11px] font-medium">
                    Area Tombol Utama / Navigasi Bawah
                  </div>
                </div>
              </div>
            )}

            {/* Overlay Grid Koordinat 200px */}
            {showGrid && simScreenMode === 'brimo-flow' && (
              <div className="pointer-events-none absolute inset-0 z-10">
                {[200, 400, 600, 800, 1000].map((gx) => {
                  const leftPct = (gx / config.screenWidth) * 100;
                  if (leftPct >= 100) return null;
                  return (
                    <div
                      key={`gx-${gx}`}
                      style={{ left: `${leftPct}%` }}
                      className="absolute top-0 bottom-0 border-l border-white/15"
                    />
                  );
                })}
                {[400, 800, 1200, 1600, 2000].map((gy) => {
                  const topPct = (gy / config.screenHeight) * 100;
                  if (topPct >= 100) return null;
                  return (
                    <div
                      key={`gy-${gy}`}
                      style={{ top: `${topPct}%` }}
                      className="absolute left-0 right-0 border-t border-white/15"
                    >
                      <span className="text-[8px] font-mono text-white/45 px-1">
                        {gy}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Marker Semua Koordinat Langkah */}
            {simScreenMode === 'brimo-flow' &&
              steps.map((step, idx) => {
                const leftPct = (step.x / config.screenWidth) * 100;
                const topPct = (step.y / config.screenHeight) * 100;
                const isSelected = step.id === selectedStepId;
                const isSimActive = activeSimStepIndex === idx;

                return (
                  <div
                    key={step.id}
                    style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                    className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
                  >
                    {isSimActive && (
                      <span className="animate-tap-ripple absolute left-1/2 top-1/2 w-10 h-10 rounded-full border-2 border-emerald-300 bg-emerald-400/30 pointer-events-none" />
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectStep(step.id);
                      }}
                      title={`${idx + 1}. ${step.label} (${step.x}, ${step.y})`}
                      className={`w-5 h-5 rounded-full text-[10px] font-mono font-bold flex items-center justify-center border transition-transform cursor-pointer ${
                        isSimActive
                          ? 'bg-emerald-500 text-slate-950 border-white scale-125'
                          : isSelected
                          ? 'bg-amber-400 text-slate-950 border-white scale-110'
                          : 'bg-sky-600/90 text-white border-white/80 hover:scale-110'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  </div>
                );
              })}

            {/* Android Toast Overlay */}
            {simToast && (
              <div className="absolute bottom-8 inset-x-3 z-30 bg-slate-900/95 text-white text-[11px] text-center px-3 py-2 rounded-lg border border-white/10 shadow-md">
                {simToast}
              </div>
            )}
          </div>
        </div>

        {/* Info Koordinat & Progress Simulasi */}
        <div className="w-full max-w-[290px] mt-3 flex items-center justify-between text-xs font-mono text-slate-600">
          <span>
            {hoverCoord
              ? `Kursor: (${hoverCoord.x}, ${hoverCoord.y})`
              : isPickingCoord
              ? 'Klik layar untuk set X, Y'
              : activeStep
              ? `Aktif: (${activeStep.x}, ${activeStep.y})`
              : 'Siap'}
          </span>
          <span>
            {isSimulating
              ? `${(simElapsedMs / 1000).toFixed(1)}s / ${(
                  totalMs / 1000
                ).toFixed(1)}s`
              : `Total ${(totalMs / 1000).toFixed(1)}s`}
          </span>
        </div>
      </div>
    </aside>
  );
}
