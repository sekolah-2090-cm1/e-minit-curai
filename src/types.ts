export type CategoryType =
  | 'Pelaporan Program'
  | 'Pelaporan Bengkel'
  | 'Pelaporan Mesyuarat'
  | 'Pelaporan Seminar'
  | 'Pelaporan Taklimat'
  | 'Pelaporan Kursus'
  | 'Pelaporan lain-lain';

export interface PerkaraItem {
  id: string;
  bil: number;
  perkara: string;
}

export interface MinitCuraiRecord {
  id: string;
  timestamp?: string;
  kategori: CategoryType;
  
  // Section A: Butiran Laporan
  kepada: string;
  daripada: string;
  salinanKepada: string;
  tajuk: string;
  tarikhHariMasa: string;
  tarikhPelaksanaan: string; // Format: DD.MM.YYYY
  tempat: string;
  anjuran: string;
  pengerusiUrusetia: string;
  kehadiran: string;

  // Section B: Perkara Yang Dibincangkan
  perkaraList: PerkaraItem[];

  // Section C: Implikasi / Tindakan
  implikasiTindakan: string;

  // Section D: Pegawai Pelapor
  pegawaiPelaporNama: string;
  pegawaiPelaporJawatan: string;

  // Section E: Tarikh Laporan Disediakan
  tarikhLaporanDisediakan: string;

  // Section F: Disemak Oleh
  disemakOlehJawatan: string; // Penolong Kanan Pentadbiran / HEM / Kokurikulum / PPKI
  ulasanGuruBesar?: string;
  namaGuruBesar?: string;
  tarikhSemakan?: string;

  // PDF & Sync Meta
  pdfUrl?: string; // Google Drive link or local blob URL
  syncStatus?: 'synced' | 'pending' | 'error';
}

export interface FilterState {
  category: string;
  month: string;
  search: string;
}

export interface GoogleAppsScriptConfig {
  webAppUrl: string;
  sheetId: string;
  driveFolderId: string;
  isAutoSyncEnabled: boolean;
}
