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
 * 2. Pastikan tab bernama: "e-Minit Curai" (atau tab pertama akan digunakan).
 * 3. Tampal Header di Baris 1:
 *    ID | Timestamp | Kategori | Kepada | Daripada | Salinan Kepada | Tajuk | Tarikh Hari Masa | Tarikh Pelaksanaan | Tempat | Anjuran | Pengerusi Urusetia | Kehadiran | Perkara Dibincangkan | Implikasi Tindakan | Pegawai Pelapor Nama | Pegawai Pelapor Jawatan | Tarikh Laporan Disediakan | Disemak Oleh | Ulasan Guru Besar | Link Dokumen PDF
 * 4. Klik menu Extensions > Apps Script (Sambungan > Apps Script).
 * 5. Padam kod sedia ada dan tampal keseluruhan KOD APPS SCRIPT di bawah.
 * 6. Klik "Deploy" > "New deployment" (atau Manage deployments > Edit > New version):
 *    - Type: "Web app"
 *    - Execute as: "Me"
 *    - Who has access: "Anyone" (Sangat Penting!)
 * 7. Klik Deploy, Berikan Kebenaran (Authorize access), dan Salin "Web App URL".
 * 8. Tampal Web App URL tersebut dalam tetapan Admin Sistem e-Minit Curai.
 */

// Folder ID Google Drive untuk menyimpan fail PDF yang dijana (Opsional)
var GOOGLE_DRIVE_FOLDER_ID = "";

function findTargetSheet(ss, createIfMissing) {
  var sheet = ss.getSheetByName("e-Minit Curai");
  if (sheet) return sheet;

  var allSheets = ss.getSheets();
  for (var i = 0; i < allSheets.length; i++) {
    if (allSheets[i].getName().toLowerCase().trim() === "e-minit curai") {
      return allSheets[i];
    }
  }

  if (createIfMissing) {
    var created = ss.insertSheet("e-Minit Curai");
    created.appendRow([
      'ID', 'Timestamp', 'Kategori', 'Kepada', 'Daripada', 'Salinan Kepada',
      'Tajuk', 'Tarikh Hari Masa', 'Tarikh Pelaksanaan', 'Tempat', 'Anjuran',
      'Pengerusi Urusetia', 'Kehadiran', 'Perkara Dibincangkan', 'Implikasi Tindakan',
      'Pegawai Pelapor Nama', 'Pegawai Pelapor Jawatan', 'Tarikh Laporan Disediakan',
      'Disemak Oleh', 'Ulasan Guru Besar', 'Link Dokumen PDF'
    ]);
    return created;
  }

  // Untuk doGet: pilih tab yang mempunyai data jika "e-Minit Curai" tiada
  for (var j = 0; j < allSheets.length; j++) {
    if (allSheets[j].getLastRow() > 1) {
      return allSheets[j];
    }
  }

  return allSheets[0];
}

function doGet(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = findTargetSheet(ss, false);

    if (!sheet) {
      return createJsonResponse({ status: "success", data: [] });
    }

    // Guna getDisplayValues() supaya tarikh kekal dalam format paparan sebenar (DD.MM.YYYY)
    var data = sheet.getDataRange().getDisplayValues();
    if (!data || data.length <= 1) {
      return createJsonResponse({ status: "success", data: [] });
    }

    var headers = data[0].map(function(h) {
      return String(h || '').toLowerCase().trim();
    });

    function getCol(row, headerKeywords, fallbackIndex) {
      for (var k = 0; k < headerKeywords.length; k++) {
        var idx = headers.indexOf(headerKeywords[k]);
        if (idx > -1 && idx < row.length) {
          return String(row[idx] || '').trim();
        }
      }
      return fallbackIndex < row.length ? String(row[fallbackIndex] || '').trim() : '';
    }

    var records = [];

    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      var hasData = row.some(function(cell) {
        return String(cell || '').trim() !== '';
      });
      if (!hasData) continue; // Abaikan baris yang betul-betul kosong sahaja

      var rowId = getCol(row, ['id'], 0) || ('MC-ROW-' + (i + 1));
      var tajuk = getCol(row, ['tajuk'], 6);
      var daripada = getCol(row, ['daripada'], 4);
      var pegawaiNama = getCol(row, ['pegawai pelapor nama'], 15) || daripada;

      // Abaikan baris rosak yang tiada tajuk & tiada nama pelapor
      if (!tajuk && !pegawaiNama && !getCol(row, ['kategori'], 2)) {
        continue;
      }

      var record = {
        id: rowId,
        timestamp: getCol(row, ['timestamp'], 1),
        kategori: getCol(row, ['kategori'], 2) || 'Pelaporan lain-lain',
        kepada: getCol(row, ['kepada'], 3),
        daripada: daripada || pegawaiNama,
        salinanKepada: getCol(row, ['salinan kepada'], 5),
        tajuk: tajuk,
        tarikhHariMasa: getCol(row, ['tarikh hari masa'], 7),
        tarikhPelaksanaan: getCol(row, ['tarikh pelaksanaan'], 8),
        tempat: getCol(row, ['tempat'], 9),
        anjuran: getCol(row, ['anjuran'], 10),
        pengerusiUrusetia: getCol(row, ['pengerusi urusetia'], 11),
        kehadiran: getCol(row, ['kehadiran'], 12),
        perkaraList: parsePerkara(getCol(row, ['perkara dibincangkan'], 13)),
        implikasiTindakan: getCol(row, ['implikasi tindakan'], 14),
        pegawaiPelaporNama: pegawaiNama,
        pegawaiPelaporJawatan: getCol(row, ['pegawai pelapor jawatan'], 16),
        tarikhLaporanDisediakan: getCol(row, ['tarikh laporan disediakan'], 17),
        disemakOlehJawatan: getCol(row, ['disemak oleh'], 18),
        ulasanGuruBesar: getCol(row, ['ulasan guru besar'], 19),
        pdfUrl: getCol(row, ['link dokumen pdf'], 20)
      };

      records.push(record);
    }

    // Pulangkan rekod terbaharu dahulu
    records.reverse();

    return createJsonResponse({
      status: "success",
      count: records.length,
      sheetName: sheet.getName(),
      data: records
    });
  } catch (error) {
    return createJsonResponse({ status: "error", message: error.toString() });
  }
}

function doPost(e) {
  try {
    var contents = e.postData.contents;
    var payload = JSON.parse(contents);

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = findTargetSheet(ss, true);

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

    var recordId = payload.id || ('MC-' + new Date().getTime());

    var rowData = [
      recordId,
      payload.timestamp || new Date().toLocaleString("ms-MY"),
      payload.kategori || 'Pelaporan lain-lain',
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
    var data = sheet.getDataRange().getDisplayValues();
    var foundIndex = -1;

    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim() === String(recordId).trim()) {
        foundIndex = i + 1;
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
      id: recordId,
      pdfUrl: pdfUrl
    });
  } catch (error) {
    return createJsonResponse({ status: "error", message: error.toString() });
  }
}

function parsePerkara(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map(function(item, idx) {
      return {
        id: 'p-' + idx,
        bil: idx + 1,
        perkara: String((item && item.perkara) || item || '').trim()
      };
    }).filter(function(item) { return item.perkara !== ''; });
  }
  var str = String(raw).trim();
  if (!str) return [];
  var lines = str.split(/\\r?\\n/);
  return lines
    .map(function(line, idx) {
      var cleaned = line.replace(/^[0-9]+\\.\\s*/, '').trim();
      return {
        id: 'p-' + idx,
        bil: idx + 1,
        perkara: cleaned || line.trim()
      };
    })
    .filter(function(item) {
      return item.perkara !== '';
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
