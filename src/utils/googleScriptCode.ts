export const GOOGLE_SHEET_HEADERS = [
  'ID',
  'Timestamp',
  'Kategori',
  'Kepada',
  'Daripada',
  'Salinan Kepada',
  'Tajuk',
  'Tarikh Hari Masa',
  'Tarikh Pelaksanaan',
  'Tempat',
  'Anjuran',
  'Pengerusi Urusetia',
  'Kehadiran',
  'Perkara Dibincangkan',
  'Implikasi Tindakan',
  'Pegawai Pelapor Nama',
  'Pegawai Pelapor Jawatan',
  'Tarikh Laporan Disediakan',
  'Disemak Oleh',
  'Ulasan Guru Besar',
  'Link Dokumen PDF'
];

export const GOOGLE_SHEET_HEADER_STRING = GOOGLE_SHEET_HEADERS.join('\t');

export const GOOGLE_APPS_SCRIPT_CODE = `/**
 * ====================================================================
 * SISTEM E-MINIT CURAI - SK MORIB (42700 BANTING, SELANGOR)
 * GOOGLE APPS SCRIPT BACKEND (Code.gs)
 * ====================================================================
 * 
 * ARAHAN PEMASANGAN:
 * 1. Buka Google Sheets anda.
 * 2. Cipta tab baharu bernama: "e-Minit Curai" (jika belum ada).
 * 3. Tampal Header di Baris 1:
 *    ID | Timestamp | Kategori | Kepada | Daripada | Salinan Kepada | Tajuk | Tarikh Hari Masa | Tarikh Pelaksanaan | Tempat | Anjuran | Pengerusi Urusetia | Kehadiran | Perkara Dibincangkan | Implikasi Tindakan | Pegawai Pelapor Nama | Pegawai Pelapor Jawatan | Tarikh Laporan Disediakan | Disemak Oleh | Ulasan Guru Besar | Link Dokumen PDF
 * 4. Klik menu Extensions > Apps Script (Sambungan > Apps Script).
 * 5. Padam kod sedia ada dan tampal keseluruhan KOD APPS SCRIPT di bawah.
 * 6. Masukkan GOOGLE_DRIVE_FOLDER_ID anda pada pembolehubah di bawah (opsional).
 * 7. Klik "Deploy" > "New deployment" > Pilih type "Web app":
 *    - Description: "API e-Minit Curai SK Morib"
 *    - Execute as: "Me"
 *    - Who has access: "Anyone" (Sangat Penting!)
 * 8. Klik Deploy, Berikan Kebenaran (Authorize access), dan Salin "Web App URL".
 * 9. Tampal Web App URL tersebut dalam tetapan Sistem e-Minit Curai di web.
 */

// ISO / Folder ID Google Drive untuk menyimpan fail PDF yang dijana (Opsional)
var GOOGLE_DRIVE_FOLDER_ID = ""; // Masukkan ID Folder Google Drive di sini jika ada

function doGet(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName("e-Minit Curai");
    
    if (!sheet) {
      sheet = ss.getSheets()[0];
    }
    
    var data = sheet.getDataRange().getValues();
    if (data.length <= 1) {
      return createJsonResponse({ status: "success", data: [] });
    }
    
    var headers = data[0];
    var records = [];
    
    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      if (!row[0]) continue; // Abaikan baris kosong
      
      var record = {
        id: String(row[0] || ''),
        timestamp: String(row[1] || ''),
        kategori: String(row[2] || ''),
        kepada: String(row[3] || ''),
        daripada: String(row[4] || ''),
        salinanKepada: String(row[5] || ''),
        tajuk: String(row[6] || ''),
        tarikhHariMasa: String(row[7] || ''),
        tarikhPelaksanaan: String(row[8] || ''),
        tempat: String(row[9] || ''),
        anjuran: String(row[10] || ''),
        pengerusiUrusetia: String(row[11] || ''),
        kehadiran: String(row[12] || ''),
        perkaraList: parsePerkara(row[13]),
        implikasiTindakan: String(row[14] || ''),
        pegawaiPelaporNama: String(row[15] || ''),
        pegawaiPelaporJawatan: String(row[16] || ''),
        tarikhLaporanDisediakan: String(row[17] || ''),
        disemakOlehJawatan: String(row[18] || ''),
        ulasanGuruBesar: String(row[19] || ''),
        pdfUrl: String(row[20] || '')
      };
      
      records.push(record);
    }
    
    return createJsonResponse({ status: "success", data: records });
  } catch (error) {
    return createJsonResponse({ status: "error", message: error.toString() });
  }
}

function doPost(e) {
  try {
    var contents = e.postData.contents;
    var payload = JSON.parse(contents);
    
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName("e-Minit Curai");
    
    if (!sheet) {
      sheet = ss.insertSheet("e-Minit Curai");
      // Tambah headers jika sheet baharu
      sheet.appendRow([
        'ID', 'Timestamp', 'Kategori', 'Kepada', 'Daripada', 'Salinan Kepada',
        'Tajuk', 'Tarikh Hari Masa', 'Tarikh Pelaksanaan', 'Tempat', 'Anjuran',
        'Pengerusi Urusetia', 'Kehadiran', 'Perkara Dibincangkan', 'Implikasi Tindakan',
        'Pegawai Pelapor Nama', 'Pegawai Pelapor Jawatan', 'Tarikh Laporan Disediakan',
        'Disemak Oleh', 'Ulasan Guru Besar', 'Link Dokumen PDF'
      ]);
    }
    
    var pdfUrl = payload.pdfUrl || "";
    
    // Jika ada PDF Base64 yang dihantar, muat naik terus ke Google Drive
    if (payload.pdfBase64) {
      try {
        var folder;
        var folderId = payload.driveFolderId || GOOGLE_DRIVE_FOLDER_ID;
        
        if (folderId && folderId.trim() !== "") {
          folder = DriveApp.getFolderById(folderId.trim());
        } else {
          folder = DriveApp.getRootFolder();
        }
        
        var bytes = Utilities.base64Decode(payload.pdfBase64);
        var fileName = "MINIT_CURAI_" + (payload.id || "SKM") + "_" + sanitizeFileName(payload.tajuk || "Laporan") + ".pdf";
        var blob = Utilities.newBlob(bytes, "application/pdf", fileName);
        var file = folder.createFile(blob);
        file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
        pdfUrl = file.getUrl();
      } catch (pdfErr) {
        Logger.log("Error saving PDF to Drive: " + pdfErr.toString());
      }
    }
    
    var perkaraString = "";
    if (Array.isArray(payload.perkaraList)) {
      perkaraString = payload.perkaraList.map(function(p, index) {
        return (index + 1) + ". " + (p.perkara || p);
      }).join("\\n");
    } else {
      perkaraString = String(payload.perkaraList || "");
    }
    
    var rowData = [
      payload.id || 'MC-' + new Date().getTime(),
      payload.timestamp || new Date().toLocaleString("ms-MY"),
      payload.kategori || '',
      payload.kepada || '',
      payload.daripada || '',
      payload.salinanKepada || '',
      payload.tajuk || '',
      payload.tarikhHariMasa || '',
      payload.tarikhPelaksanaan || '',
      payload.tempat || '',
      payload.anjuran || '',
      payload.pengerusiUrusetia || '',
      payload.kehadiran || '',
      perkaraString,
      payload.implikasiTindakan || '',
      payload.pegawaiPelaporNama || '',
      payload.pegawaiPelaporJawatan || '',
      payload.tarikhLaporanDisediakan || '',
      payload.disemakOlehJawatan || '',
      payload.ulasanGuruBesar || '',
      pdfUrl
    ];
    
    // Semak jika rekod sudah wujud untuk dikemaskini
    var data = sheet.getDataRange().getValues();
    var foundIndex = -1;
    
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]) === String(payload.id)) {
        foundIndex = i + 1; // 1-based row index
        break;
      }
    }
    
    if (foundIndex > -1) {
      sheet.getRange(foundIndex, 1, 1, rowData.length).setValues([rowData]);
    } else {
      sheet.appendRow(rowData);
    }
    
    return createJsonResponse({
      status: "success",
      message: "Data e-Minit Curai berjaya disimpan ke Google Sheet!",
      id: payload.id,
      pdfUrl: pdfUrl
    });
  } catch (error) {
    return createJsonResponse({ status: "error", message: error.toString() });
  }
}

function parsePerkara(raw) {
  if (!raw) return [];
  var str = String(raw);
  var lines = str.split("\\n");
  return lines.map(function(line, idx) {
    var cleaned = line.replace(/^[0-9]+\\.\\s*/, '').trim();
    return {
      id: 'p-' + idx,
      bil: idx + 1,
      perkara: cleaned || line
    };
  });
}

function sanitizeFileName(name) {
  return name.replace(/[^a-zA-Z0-9_-]/g, "_").substring(0, 30);
}

function createJsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
`;
