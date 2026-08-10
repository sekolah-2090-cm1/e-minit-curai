import { MinitCuraiRecord } from '../types';

export const fetchRecordsFromGoogleSheet = async (webAppUrl: string): Promise<MinitCuraiRecord[]> => {
  if (!webAppUrl || !webAppUrl.trim()) {
    throw new Error('Sila masukkan Google Apps Script Web App URL dalam tetapan.');
  }

  const trimmedUrl = webAppUrl.trim();

  if (trimmedUrl.includes('docs.google.com/spreadsheets')) {
    throw new Error(
      'URL yang dimasukkan ialah Pautan Google Sheet (docs.google.com). Sila gunakan Web App URL dari Google Apps Script (bermula dengan https://script.google.com/macros/s/.../exec).'
    );
  }

  try {
    const response = await fetch(trimmedUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Ralat HTTP: ${response.status} ${response.statusText}`);
    }

    const json = await response.json();
    if (json.status === 'success' && Array.isArray(json.data)) {
      return json.data;
    } else {
      throw new Error(json.message || 'Gagal mengambil data dari Google Sheet.');
    }
  } catch (err: any) {
    console.warn('Google Sheet fetch info:', err?.message || 'Tidak dapat menghubungi Google Apps Script (Gunakan Mod Tempatan)');
    throw new Error(err.message || 'Ralat semasa menyambung ke Google Apps Script.');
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

  const trimmedUrl = webAppUrl.trim();

  if (trimmedUrl.includes('docs.google.com/spreadsheets')) {
    return {
      success: false,
      message:
        'URL yang dimasukkan ialah pautan Google Sheet (docs.google.com). Sila gunakan Web App URL dari Google Apps Script (bermula dengan https://script.google.com/macros/s/.../exec).',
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
      headers: {
        'Content-Type': 'text/plain;charset=utf-8', // Google Apps Script handles text/plain without preflight CORS blocks
      },
      body: JSON.stringify(payload),
    });

    const json = await response.json();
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
      message: 'Gagal berhubung dengan Google Apps Script: ' + (err.message || 'Network error'),
    };
  }
};
