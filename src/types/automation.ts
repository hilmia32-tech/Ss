export type ScreenPreviewStage =
  | 'welcome'
  | 'login-sheet'
  | 'keyboard-up'
  | 'paste-popup'
  | 'login-submit'
  | 'home-qris'
  | 'qris-transfer';

export interface ClickStep {
  id: string;
  label: string;
  x: number;
  y: number;
  delayBeforeMs: number;
  screenStage: ScreenPreviewStage;
}

export interface ProjectConfig {
  applicationId: string;
  appName: string;
  targetPackage: string;
  screenWidth: number;
  screenHeight: number;
  strokeDurationMs: number;
  serviceDescription: string;
}

export interface GeneratedFile {
  id: string;
  path: string;
  name: string;
  language: 'kotlin' | 'xml' | 'gradle' | 'properties' | 'yaml';
  description: string;
  content: string;
}

export const DEFAULT_CONFIG: ProjectConfig = {
  applicationId: 'com.contoh.brimoqrishelper',
  appName: 'BRImo Helper',
  targetPackage: 'id.co.bri.brimo',
  screenWidth: 1080,
  screenHeight: 2400,
  strokeDurationMs: 60,
  serviceDescription:
    'Menjalankan urutan klik otomatis setelah layanan diaktifkan pengguna.',
};

export const DEFAULT_STEPS: ClickStep[] = [
  {
    id: 'step-1',
    label: 'Klik Login',
    x: 460,
    y: 2150,
    delayBeforeMs: 10000,
    screenStage: 'welcome',
  },
  {
    id: 'step-2',
    label: 'Klik kolom input',
    x: 350,
    y: 1840,
    delayBeforeMs: 3000,
    screenStage: 'login-sheet',
  },
  {
    id: 'step-3',
    label: 'Klik posisi setelah naik / keyboard muncul',
    x: 340,
    y: 1180,
    delayBeforeMs: 3000,
    screenStage: 'keyboard-up',
  },
  {
    id: 'step-4',
    label: 'Klik Tempel',
    x: 140,
    y: 1065,
    delayBeforeMs: 3000,
    screenStage: 'paste-popup',
  },
  {
    id: 'step-5',
    label: 'Klik Login (Submit)',
    x: 550,
    y: 1350,
    delayBeforeMs: 3000,
    screenStage: 'login-submit',
  },
  {
    id: 'step-6',
    label: 'Klik QRIS',
    x: 535,
    y: 2100,
    delayBeforeMs: 7000,
    screenStage: 'home-qris',
  },
  {
    id: 'step-7',
    label: 'Klik QR Transfer',
    x: 535,
    y: 2100,
    delayBeforeMs: 5000,
    screenStage: 'qris-transfer',
  },
];
