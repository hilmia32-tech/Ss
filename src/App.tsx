import JSZip from 'jszip';
import { Download } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CodeExplorer } from './components/CodeExplorer';
import { DeviceSimulator } from './components/DeviceSimulator';
import { SetupGuide } from './components/SetupGuide';
import { StepEditor } from './components/StepEditor';
import {
  DEFAULT_CONFIG,
  DEFAULT_STEPS,
  type ClickStep,
  type ProjectConfig,
} from './types/automation';
import { generateAndroidProjectFiles } from './utils/androidCodeGenerator';

type ActiveTab = 'editor' | 'code' | 'guide';

const STORAGE_KEY = 'brimo_helper_studio_v1';

function loadSavedState(): { config: ProjectConfig; steps: ClickStep[] } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { config: DEFAULT_CONFIG, steps: DEFAULT_STEPS };
    const parsed = JSON.parse(raw) as {
      config?: ProjectConfig;
      steps?: ClickStep[];
    };
    return {
      config: parsed.config ?? DEFAULT_CONFIG,
      steps: Array.isArray(parsed.steps) ? parsed.steps : DEFAULT_STEPS,
    };
  } catch {
    return { config: DEFAULT_CONFIG, steps: DEFAULT_STEPS };
  }
}

export default function App() {
  const initial = useMemo(() => loadSavedState(), []);
  const [config, setConfig] = useState<ProjectConfig>(initial.config);
  const [steps, setSteps] = useState<ClickStep[]>(initial.steps);
  const [activeTab, setActiveTab] = useState<ActiveTab>('editor');
  const [selectedStepId, setSelectedStepId] = useState<string | null>(
    initial.steps[0]?.id ?? null
  );
  const [isPickingCoord, setIsPickingCoord] = useState(false);

  // Simulator states
  const [serviceEnabled, setServiceEnabled] = useState(true);
  const [simScreenMode, setSimScreenMode] = useState<
    'helper-app' | 'accessibility-settings' | 'brimo-flow'
  >('brimo-flow');
  const [isSimulating, setIsSimulating] = useState(false);
  const [activeSimStepIndex, setActiveSimStepIndex] = useState<number | null>(
    null
  );
  const [simElapsedMs, setSimElapsedMs] = useState(0);
  const [simSpeed, setSimSpeed] = useState<1 | 5 | 10>(5);
  const [simToast, setSimToast] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const simTimersRef = useRef<number[]>([]);
  const simTickRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ config, steps }));
    } catch {
      // Ignore storage quota errors
    }
  }, [config, steps]);

  const generatedFiles = useMemo(
    () => generateAndroidProjectFiles(config, steps),
    [config, steps]
  );

  const showSimToast = (message: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setSimToast(message);
    toastTimerRef.current = window.setTimeout(() => {
      setSimToast(null);
    }, 2800);
  };

  const stopSimulation = () => {
    simTimersRef.current.forEach((id) => window.clearTimeout(id));
    simTimersRef.current = [];
    if (simTickRef.current !== null) {
      window.clearInterval(simTickRef.current);
      simTickRef.current = null;
    }
    setIsSimulating(false);
    setActiveSimStepIndex(null);
    setSimElapsedMs(0);
  };

  useEffect(() => {
    return () => {
      simTimersRef.current.forEach((id) => window.clearTimeout(id));
      if (simTickRef.current !== null) window.clearInterval(simTickRef.current);
      if (toastTimerRef.current !== null)
        window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const startSimulation = () => {
    stopSimulation();
    if (steps.length === 0) return;

    if (!serviceEnabled) {
      showSimToast('Aktifkan layanan aksesibilitas aplikasi ini terlebih dahulu');
      setSimScreenMode('accessibility-settings');
      return;
    }

    setSimScreenMode('brimo-flow');
    setIsSimulating(true);
    setSimElapsedMs(0);

    const speedFactor = simSpeed;
    const startedAt = performance.now();

    simTickRef.current = window.setInterval(() => {
      const elapsedVirtual = (performance.now() - startedAt) * speedFactor;
      setSimElapsedMs(elapsedVirtual);
    }, 60);

    let accumulatedMs = 0;
    steps.forEach((step, index) => {
      accumulatedMs += Math.max(0, step.delayBeforeMs);
      const timerId = window.setTimeout(() => {
        setActiveSimStepIndex(index);
        setSelectedStepId(step.id);
        showSimToast(
          `Tap #${index + 1}: ${step.label} (${step.x}, ${step.y})`
        );

        if (index === steps.length - 1) {
          const finishTimer = window.setTimeout(() => {
            stopSimulation();
            showSimToast('Urutan klik selesai dijalankan');
          }, 900);
          simTimersRef.current.push(finishTimer);
        }
      }, accumulatedMs / speedFactor);

      simTimersRef.current.push(timerId);
    });
  };

  const handleSimulateBukaBrimoButton = () => {
    if (!serviceEnabled) {
      showSimToast('Aktifkan layanan aksesibilitas aplikasi ini terlebih dahulu');
      setSimScreenMode('accessibility-settings');
      return;
    }
    startSimulation();
  };

  const handleUpdateStep = (id: string, patch: Partial<ClickStep>) => {
    setSteps((prev) =>
      prev.map((step) => (step.id === id ? { ...step, ...patch } : step))
    );
  };

  const handleMoveStep = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= steps.length) return;
    setSteps((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const handleDeleteStep = (id: string) => {
    setSteps((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (selectedStepId === id) {
        setSelectedStepId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  const handleAddStep = () => {
    const newId = `step-${Date.now()}`;
    const newStep: ClickStep = {
      id: newId,
      label: `Langkah Baru ${steps.length + 1}`,
      x: Math.round(config.screenWidth / 2),
      y: Math.round(config.screenHeight / 2),
      delayBeforeMs: 3000,
      screenStage: 'brimo-flow' === simScreenMode ? 'home-qris' : 'welcome',
    };
    setSteps((prev) => [...prev, newStep]);
    setSelectedStepId(newId);
  };

  const handleResetDefaults = () => {
    stopSimulation();
    setConfig(DEFAULT_CONFIG);
    setSteps(DEFAULT_STEPS);
    setSelectedStepId(DEFAULT_STEPS[0]?.id ?? null);
    setIsPickingCoord(false);
  };

  const handlePickCoordinate = (x: number, y: number) => {
    if (!selectedStepId) return;
    handleUpdateStep(selectedStepId, { x, y });
    setIsPickingCoord(false);
    showSimToast(`Koordinat diperbarui ke (${x}, ${y})`);
  };

  const handleExportZip = async () => {
    setIsExporting(true);
    try {
      const zip = new JSZip();
      generatedFiles.forEach((file) => {
        zip.file(file.path, file.content);
      });
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${config.applicationId || 'brimo-helper'}-android.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar 3-Zona */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zona 1: Single wordmark */}
          <a
            href="#editor"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('editor');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            BRImo Helper Studio
          </a>

          {/* Zona 2: Nav Links */}
          <nav
            aria-label="Navigasi Utama"
            className="flex items-center gap-6 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => setActiveTab('editor')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'editor'
                  ? 'border-sky-700 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Editor &amp; Simulator
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'code'
                  ? 'border-sky-700 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Kode Proyek
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'guide'
                  ? 'border-sky-700 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Panduan Setup
            </button>
          </nav>

          {/* Zona 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleExportZip}
              disabled={isExporting}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-sky-700 rounded-md hover:bg-sky-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              {isExporting ? 'Menyiapkan...' : 'Unduh Proyek (.zip)'}
            </button>
          </div>
        </div>
      </header>

      {/* Konten Utama */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              {activeTab === 'editor' &&
                'Konfigurasi AccessibilityService & Simulasi Koordinat'}
              {activeTab === 'code' &&
                'Kode Sumber Android Studio (Kotlin & XML)'}
              {activeTab === 'guide' &&
                'Panduan Implementasi & Pengujian Perangkat'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {activeTab === 'editor' &&
                'Sesuaikan urutan ActionStep.Click, uji jeda antar-klik, dan bidik koordinat layar secara visual sebelum diekspor ke Android Studio.'}
              {activeTab === 'code' &&
                'Seluruh berkas berikut tersinkronisasi langsung dengan daftar langkah dan konfigurasi paket Anda.'}
              {activeTab === 'guide' &&
                'Langkah praktis membangun APK dan mengaktifkan layanan aksesibilitas di Android 7.0 hingga Android 15.'}
            </p>
          </div>
        </div>

        {activeTab === 'editor' && (
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-6 items-start">
            <StepEditor
              config={config}
              onConfigChange={setConfig}
              steps={steps}
              selectedStepId={selectedStepId}
              activeSimStepIndex={activeSimStepIndex}
              isPickingCoord={isPickingCoord}
              onTogglePickingCoord={() => {
                setSimScreenMode('brimo-flow');
                setIsPickingCoord((prev) => !prev);
              }}
              onSelectStep={(id) => {
                setSelectedStepId(id);
                setSimScreenMode('brimo-flow');
              }}
              onUpdateStep={handleUpdateStep}
              onMoveStep={handleMoveStep}
              onDeleteStep={handleDeleteStep}
              onAddStep={handleAddStep}
              onResetDefaults={handleResetDefaults}
            />

            <DeviceSimulator
              config={config}
              steps={steps}
              selectedStepId={selectedStepId}
              isPickingCoord={isPickingCoord}
              serviceEnabled={serviceEnabled}
              onToggleService={() => setServiceEnabled((prev) => !prev)}
              isSimulating={isSimulating}
              activeSimStepIndex={activeSimStepIndex}
              simElapsedMs={simElapsedMs}
              simSpeed={simSpeed}
              onChangeSimSpeed={setSimSpeed}
              onStartSimulation={startSimulation}
              onStopSimulation={stopSimulation}
              onSelectStep={(id) => {
                setSelectedStepId(id);
                setSimScreenMode('brimo-flow');
              }}
              onPickCoordinate={handlePickCoordinate}
              simToast={simToast}
              simScreenMode={simScreenMode}
              onSwitchScreenMode={setSimScreenMode}
              onSimulateBukaBrimoButton={handleSimulateBukaBrimoButton}
            />
          </div>
        )}

        {activeTab === 'code' && <CodeExplorer files={generatedFiles} />}
        {activeTab === 'guide' && <SetupGuide config={config} />}
      </main>
    </div>
  );
}
