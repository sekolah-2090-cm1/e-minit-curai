import { CategoryType, MinitCuraiRecord, PerkaraItem } from '../types';

export const DEFAULT_GOOGLE_SHEET_ID = '1lKDESoelNOE18XZJ16frt_K4peKdPGpr8HnpLcPiNu0';

const VALID_CATEGORIES: CategoryType[] = [
  'Pelaporan Program',
  'Pelaporan Bengkel',
  'Pelaporan Mesyuarat',
  'Pelaporan Seminar',
  'Pelaporan Taklimat',
  'Pelaporan Kursus',
  'Pelaporan lain-lain',
];

export const extractSheetId = (input: string): string => {
  const trimmed = (input || '').trim();
  if (!trimmed) return '';
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) {
    return match[1];
  }
  return trimmed;
};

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

  // Handle Google Visualization Date(YYYY,M,D) or Date(YYYY,M,D,h,m,s)
  const gvizDateMatch = str.match(/^Date\((\d{4}),\s*(\d{1,2}),\s*(\d{1,2})/);
  if (gvizDateMatch) {
    const [, y, mZeroBased, d] = gvizDateMatch;
    const mm = String(Number(mZeroBased) + 1).padStart(2, '0');
    const dd = d.padStart(2, '0');
    return `${dd}.${mm}.${y}`;
  }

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

  // Handle Google Sheets Date.toString() or ISO timestamp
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

interface GvizCell {
  v?: unknown;
  f?: string;
}

interface GvizResponse {
  status?: string;
  errors?: Array<{ message?: string; detailed_message?: string }>;
  table?: {
    cols?: Array<{ id?: string; label?: string; type?: string }>;
    rows?: Array<{ c?: Array<GvizCell | null> }>;
  };
}

const getGvizCellText = (cell: GvizCell | null | undefined): string => {
  if (!cell) return '';
  if (typeof cell.f === 'string' && cell.f.trim() !== '') {
    return cell.f.trim();
  }
  if (cell.v === null || cell.v === undefined) return '';
  return String(cell.v).trim();
};

const parseGvizTableToRecords = (gviz: GvizResponse): MinitCuraiRecord[] => {
  const cols = gviz.table?.cols || [];
  let rows = gviz.table?.rows || [];
  if (rows.length === 0) return [];

  let headers = cols.map((c) => String(c.label || '').toLowerCase().trim());

  // Jika Google Visualization tidak meletakkan header dalam cols.label, semak baris pertama data
  const hasAnyLabel = headers.some((h) => h === 'tajuk' || h === 'kategori' || h === 'id');
  if (!hasAnyLabel && rows.length > 0) {
    const firstRowTexts = (rows[0].c || []).map((cell) => getGvizCellText(cell).toLowerCase());
    if (
      firstRowTexts.some((t) => t === 'tajuk' || t === 'kategori' || t === 'id' || t === 'daripada')
    ) {
      headers = firstRowTexts;
      rows = rows.slice(1);
    }
  }

  const getCol = (rowCells: Array<GvizCell | null>, keywords: string[], fallbackIndex: number): string => {
    for (const kw of keywords) {
      const idx = headers.findIndex((h) => h === kw || h.includes(kw));
      if (idx > -1 && idx < rowCells.length) {
        return getGvizCellText(rowCells[idx]);
      }
    }
    return fallbackIndex < rowCells.length ? getGvizCellText(rowCells[fallbackIndex]) : '';
  };

  const parsedRecords: MinitCuraiRecord[] = [];

  rows.forEach((rowObj, idx) => {
    const cells = rowObj.c || [];
    const hasAnyValue = cells.some((cell) => getGvizCellText(cell) !== '');
    if (!hasAnyValue) return;

    const id = getCol(cells, ['id'], 0) || `MC-SHEET-${idx + 1}`;
    const tajuk = getCol(cells, ['tajuk', 'nama program', 'perkara'], 6);
    const daripada = getCol(cells, ['daripada'], 4);
    const pegawaiPelaporNama = getCol(cells, ['pegawai pelapor nama', 'nama pegawai', 'pelapor'], 15) || daripada;
    const kategoriRaw = getCol(cells, ['kategori'], 2);

    if (!tajuk && !pegawaiPelaporNama && !kategoriRaw) return;

    const rawRecord = {
      id,
      timestamp: getCol(cells, ['timestamp', 'cap masa'], 1),
      kategori: kategoriRaw || 'Pelaporan lain-lain',
      kepada: getCol(cells, ['kepada'], 3),
      daripada: daripada || pegawaiPelaporNama,
      salinanKepada: getCol(cells, ['salinan kepada'], 5),
      tajuk,
      tarikhHariMasa: getCol(cells, ['tarikh hari masa'], 7),
      tarikhPelaksanaan: getCol(cells, ['tarikh pelaksanaan'], 8),
      tempat: getCol(cells, ['tempat'], 9),
      anjuran: getCol(cells, ['anjuran'], 10),
      pengerusiUrusetia: getCol(cells, ['pengerusi urusetia', 'pengerusi'], 11),
      kehadiran: getCol(cells, ['kehadiran'], 12),
      perkaraList: getCol(cells, ['perkara dibincangkan'], 13),
      implikasiTindakan: getCol(cells, ['implikasi tindakan', 'tindakan'], 14),
      pegawaiPelaporNama,
      pegawaiPelaporJawatan: getCol(cells, ['pegawai pelapor jawatan', 'jawatan'], 16),
      tarikhLaporanDisediakan: getCol(cells, ['tarikh laporan disediakan'], 17),
      disemakOlehJawatan: getCol(cells, ['disemak oleh'], 18),
      ulasanGuruBesar: getCol(cells, ['ulasan guru besar'], 19),
      pdfUrl: getCol(cells, ['link dokumen pdf', 'pdf'], 20),
    };

    parsedRecords.push(normalizeRecord(rawRecord, idx));
  });

  // Terbaharu dahulu
  return parsedRecords.reverse();
};

const fetchGvizEndpoint = async (url: string): Promise<MinitCuraiRecord[]> => {
  const response = await fetch(url, {
    method: 'GET',
    redirect: 'follow',
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Google Sheet tidak dapat dicapai (HTTP ${response.status}).`);
  }

  const rawText = await response.text();
  if (rawText.trim().startsWith('<')) {
    throw new Error(
      'Google Sheet tidak berkongsi capaian bacaan awam (Sila tetapkan Share > Anyone with the link: Viewer atau gunakan Apps Script Web App URL).'
    );
  }

  const start = rawText.indexOf('{');
  const end = rawText.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('Format respons bacaan terus Google Sheet tidak sah.');
  }

  const parsed = JSON.parse(rawText.slice(start, end + 1)) as GvizResponse;
  if (parsed.status === 'error') {
    const errMsg = parsed.errors?.[0]?.detailed_message || parsed.errors?.[0]?.message || 'Ralat bacaan Google Sheet.';
    throw new Error(errMsg);
  }

  return parseGvizTableToRecords(parsed);
};

export const fetchRecordsFromPublicGoogleSheet = async (sheetIdOrUrl: string): Promise<MinitCuraiRecord[]> => {
  const sheetId = extractSheetId(sheetIdOrUrl);
  if (!sheetId) {
    throw new Error('ID Google Sheet tidak ditetapkan.');
  }

  const ts = Date.now();
  const namedTabUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&headers=1&sheet=${encodeURIComponent(
    'e-Minit Curai'
  )}&t=${ts}`;
  const defaultTabUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&headers=1&t=${ts}`;

  try {
    const namedRecords = await fetchGvizEndpoint(namedTabUrl);
    if (namedRecords.length > 0) {
      return namedRecords;
    }
    // Jika tab "e-Minit Curai" kosong atau tiada, cuba tab pertama (gid=0)
    return await fetchGvizEndpoint(defaultTabUrl);
  } catch (firstErr: any) {
    // Cuba tab pertama (gid=0) sebelum gagal sepenuhnya
    try {
      return await fetchGvizEndpoint(defaultTabUrl);
    } catch {
      throw new Error(
        firstErr?.message ||
          'Gagal membaca Google Sheet secara terus. Pastikan tetapan Share Google Sheet ialah "Anyone with the link: Viewer" atau tetapkan Apps Script Web App URL.'
      );
    }
  }
};

export interface SmartSyncResult {
  records: MinitCuraiRecord[];
  source: 'apps-script' | 'google-sheet-public';
  warning?: string;
}

export const syncRecordsSmart = async (
  webAppUrl: string,
  sheetIdOrUrl: string
): Promise<SmartSyncResult> => {
  const cleanWebAppUrl = (webAppUrl || '').trim();
  const cleanSheetId = extractSheetId(sheetIdOrUrl);
  let appsScriptError: string | undefined;

  if (cleanWebAppUrl) {
    try {
      const scriptRecords = await fetchRecordsFromGoogleSheet(cleanWebAppUrl);
      if (scriptRecords.length > 0 || !cleanSheetId) {
        return { records: scriptRecords, source: 'apps-script' };
      }
      // Jika Apps Script pulangkan 0 rekod tetapi sheetId wujud, semak terus Google Sheet (sekiranya tab berbeza)
      try {
        const directRecords = await fetchRecordsFromPublicGoogleSheet(cleanSheetId);
        if (directRecords.length > 0) {
          return {
            records: directRecords,
            source: 'google-sheet-public',
            warning:
              'Apps Script memulangkan 0 rekod (kemungkinan kod Apps Script perlu dikemaskini/Deploy semula), data ditarik terus daripada Google Sheet.',
          };
        }
      } catch {
        // Kekalkan 0 rekod dari Apps Script jika memang kosong
      }
      return { records: scriptRecords, source: 'apps-script' };
    } catch (err: any) {
      appsScriptError = err?.message || 'Ralat Apps Script GET.';
    }
  }

  if (cleanSheetId) {
    try {
      const directRecords = await fetchRecordsFromPublicGoogleSheet(cleanSheetId);
      return {
        records: directRecords,
        source: 'google-sheet-public',
        warning: appsScriptError,
      };
    } catch (sheetErr: any) {
      if (appsScriptError) {
        throw new Error(`${appsScriptError} | Bacaan terus Sheet: ${sheetErr?.message || 'Gagal'}`);
      }
      throw new Error(sheetErr?.message || 'Gagal menarik data daripada Google Sheet.');
    }
  }

  throw new Error(appsScriptError || 'Tiada Google Apps Script URL atau ID Google Sheet ditetapkan.');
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
