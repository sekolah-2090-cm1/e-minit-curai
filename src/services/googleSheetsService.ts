import { CategoryType, MinitCuraiRecord, PerkaraItem } from '../types';

const VALID_CATEGORIES: CategoryType[] = [
  'Pelaporan Program',
  'Pelaporan Bengkel',
  'Pelaporan Mesyuarat',
  'Pelaporan Seminar',
  'Pelaporan Taklimat',
  'Pelaporan Kursus',
  'Pelaporan lain-lain',
];

export const normalizeCategory = (raw: unknown): CategoryType => {
  const str = String(raw || '').trim();
  if (!str) return 'Pelaporan lain-lain';

  const exact = VALID_CATEGORIES.find((cat) => cat.toLowerCase() === str.toLowerCase());
  if (exact) return exact;

  const lower = str.toLowerCase();
  if (lower.includes('program')) return 'Pelaporan Program';
  if (lower.includes('bengkel')) return 'Pelaporan Bengkel';
  if (lower.includes('mesyuarat')) return 'Pelaporan Mesyuarat';
  if (lower.includes('seminar')) return 'Pelaporan Seminar';
  if (lower.includes('taklimat')) return 'Pelaporan Taklimat';
  if (lower.includes('kursus')) return 'Pelaporan Kursus';
  return 'Pelaporan lain-lain';
};

export const normalizeDateDisplay = (raw: unknown): string => {
  const str = String(raw || '').trim();
  if (!str) return '';

  // Already DD.MM.YYYY
  if (/^\d{1,2}\.\d{1,2}\.\d{4}$/.test(str)) {
    const [d, m, y] = str.split('.');
    return `${d.padStart(2, '0')}.${m.padStart(2, '0')}.${y}`;
  }

  // DD/MM/YYYY
  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(str)) {
    const [d, m, y] = str.split('/');
    return `${d.padStart(2, '0')}.${m.padStart(2, '0')}.${y}`;
  }

  // YYYY-MM-DD
  if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(str)) {
    const [y, m, d] = str.split('-');
    return `${d.padStart(2, '0')}.${m.padStart(2, '0')}.${y}`;
  }

  // Handle Google Sheets Date.toString() or ISO timestamp when an older doGet used getValues()
  if (/GMT|^\d{4}-\d{2}-\d{2}T/.test(str)) {
    const parsed = new Date(str);
    if (!Number.isNaN(parsed.getTime())) {
      const dd = String(parsed.getDate()).padStart(2, '0');
      const mm = String(parsed.getMonth() + 1).padStart(2, '0');
      const yyyy = parsed.getFullYear();
      return `${dd}.${mm}.${yyyy}`;
    }
  }

  return str;
};

const normalizePerkaraList = (raw: unknown): PerkaraItem[] => {
  if (Array.isArray(raw)) {
    return raw
      .map((item, idx) => {
        if (item && typeof item === 'object') {
          const obj = item as { id?: unknown; bil?: unknown; perkara?: unknown };
          return {
            id: String(obj.id || `p-${idx + 1}`),
            bil: Number(obj.bil) || idx + 1,
            perkara: String(obj.perkara || '').trim(),
          };
        }
        return {
          id: `p-${idx + 1}`,
          bil: idx + 1,
          perkara: String(item || '').trim(),
        };
      })
      .filter((item) => item.perkara !== '');
  }

  const text = String(raw || '').trim();
  if (!text) return [];

  return text
    .split(/\r?\n/)
    .map((line, idx) => {
      const cleaned = line.replace(/^\d+\.\s*/, '').trim();
      return {
        id: `p-${idx + 1}`,
        bil: idx + 1,
        perkara: cleaned,
      };
    })
    .filter((item) => item.perkara !== '');
};

const normalizeRecord = (raw: unknown, index: number): MinitCuraiRecord => {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;

  const daripada = String(obj.daripada || obj.pegawaiPelaporNama || '').trim();
  const pegawaiPelaporNama = String(obj.pegawaiPelaporNama || obj.daripada || '').trim();

  return {
    id: String(obj.id || '').trim() || `MC-SHEET-${index + 1}`,
    timestamp: String(obj.timestamp || '').trim(),
    kategori: normalizeCategory(obj.kategori),
    kepada: String(obj.kepada || 'Guru Besar, SK Morib').trim(),
    daripada: daripada || pegawaiPelaporNama,
    salinanKepada: String(obj.salinanKepada || '').trim(),
    tajuk: String(obj.tajuk || '(Tiada Tajuk)').trim(),
    tarikhHariMasa: String(obj.tarikhHariMasa || '').trim(),
    tarikhPelaksanaan: normalizeDateDisplay(obj.tarikhPelaksanaan),
    tempat: String(obj.tempat || '').trim(),
    anjuran: String(obj.anjuran || '').trim(),
    pengerusiUrusetia: String(obj.pengerusiUrusetia || '').trim(),
    kehadiran: String(obj.kehadiran || '').trim(),
    perkaraList: normalizePerkaraList(obj.perkaraList),
    implikasiTindakan: String(obj.implikasiTindakan || '').trim(),
    pegawaiPelaporNama: pegawaiPelaporNama || daripada,
    pegawaiPelaporJawatan: String(obj.pegawaiPelaporJawatan || '').trim(),
    tarikhLaporanDisediakan: normalizeDateDisplay(obj.tarikhLaporanDisediakan),
    disemakOlehJawatan: String(obj.disemakOlehJawatan || 'Penolong Kanan Pentadbiran').trim(),
    ulasanGuruBesar: String(obj.ulasanGuruBesar || '').trim(),
    namaGuruBesar: obj.namaGuruBesar ? String(obj.namaGuruBesar).trim() : undefined,
    tarikhSemakan: obj.tarikhSemakan ? normalizeDateDisplay(obj.tarikhSemakan) : undefined,
    pdfUrl: String(obj.pdfUrl || '').trim() || undefined,
    syncStatus: 'synced',
  };
};

const validateWebAppUrl = (webAppUrl: string): string => {
  const trimmedUrl = webAppUrl.trim();
  if (!trimmedUrl) {
    throw new Error('Sila masukkan Google Apps Script Web App URL dalam tetapan Admin.');
  }

  if (trimmedUrl.includes('docs.google.com/spreadsheets')) {
    throw new Error(
      'URL yang dimasukkan ialah Pautan Google Sheet (docs.google.com). Sila gunakan Web App URL dari Google Apps Script (bermula dengan https://script.google.com/macros/s/.../exec).'
    );
  }

  if (trimmedUrl.includes('script.google.com') && trimmedUrl.endsWith('/edit')) {
    throw new Error(
      'URL yang dimasukkan ialah pautan editor Apps Script (/edit). Sila gunakan pautan Web App yang berakhir dengan /exec selepas Deploy.'
    );
  }

  return trimmedUrl;
};

export const fetchRecordsFromGoogleSheet = async (webAppUrl: string): Promise<MinitCuraiRecord[]> => {
  const trimmedUrl = validateWebAppUrl(webAppUrl);

  // Cache-buster query param & simple CORS request (tanpa custom headers yang boleh ganggu redirect 302 GAS)
  const separator = trimmedUrl.includes('?') ? '&' : '?';
  const fetchUrl = `${trimmedUrl}${separator}action=read&t=${Date.now()}`;

  try {
    const response = await fetch(fetchUrl, {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error(`Ralat HTTP ${response.status}: ${response.statusText}`);
    }

    const rawText = await response.text();
    const trimmedText = rawText.trim();

    if (!trimmedText) {
      throw new Error('Google Apps Script tidak memulangkan sebarang data (respons kosong).');
    }

    if (trimmedText.startsWith('<')) {
      throw new Error(
        'Google Apps Script memulangkan halaman HTML (bukan JSON). Pastikan Deployment Web App ditetapkan kepada "Who has access: Anyone" dan gunakan kod terkini.'
      );
    }

    let json: unknown;
    try {
      json = JSON.parse(trimmedText);
    } catch {
      throw new Error('Respons daripada Google Apps Script bukan format JSON yang sah.');
    }

    if (Array.isArray(json)) {
      return json.map((item, idx) => normalizeRecord(item, idx));
    }

    if (json && typeof json === 'object') {
      const obj = json as { status?: string; data?: unknown; records?: unknown; message?: string };
      if (obj.status === 'error') {
        throw new Error(obj.message || 'Ralat dari Google Apps Script (doGet).');
      }

      const rawList = Array.isArray(obj.data)
        ? obj.data
        : Array.isArray(obj.records)
        ? obj.records
        : null;

      if (rawList) {
        return rawList.map((item, idx) => normalizeRecord(item, idx));
      }

      throw new Error(obj.message || 'Struktur data dari Google Apps Script tidak dikenali.');
    }

    throw new Error('Format data daripada Google Sheet tidak sah.');
  } catch (err: any) {
    console.warn('Google Sheet GET error:', err?.message || err);
    throw new Error(err?.message || 'Ralat semasa menyambung ke Google Apps Script.');
  }
};

export const saveRecordToGoogleSheet = async (
  webAppUrl: string,
  record: MinitCuraiRecord,
  pdfBase64?: string,
  driveFolderId?: string
): Promise<{ success: boolean; pdfUrl?: string; message?: string }> => {
  if (!webAppUrl || !webAppUrl.trim()) {
    return {
      success: false,
      message: 'Web App URL tidak ditetapkan. Data disimpan secara tempatan sahaja.',
    };
  }

  let trimmedUrl: string;
  try {
    trimmedUrl = validateWebAppUrl(webAppUrl);
  } catch (err: any) {
    return {
      success: false,
      message: err?.message || 'Web App URL tidak sah.',
    };
  }

  const payload = {
    ...record,
    pdfBase64: pdfBase64 || '',
    driveFolderId: driveFolderId || '',
  };

  try {
    const response = await fetch(trimmedUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    const rawText = await response.text();
    const json = JSON.parse(rawText);

    if (json.status === 'success') {
      return {
        success: true,
        pdfUrl: json.pdfUrl || record.pdfUrl,
        message: json.message || 'Data berjaya disimpan ke Google Sheet!',
      };
    } else {
      return {
        success: false,
        message: json.message || 'Gagal menyimpan ke Google Sheet.',
      };
    }
  } catch (err: any) {
    console.error('Error posting to Google Apps Script:', err);
    return {
      success: false,
      message: 'Gagal berhubung dengan Google Apps Script: ' + (err?.message || 'Network error'),
    };
  }
};
