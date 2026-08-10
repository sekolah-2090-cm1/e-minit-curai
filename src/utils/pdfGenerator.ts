import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MinitCuraiRecord } from '../types';

export const SK_MORIB_LOGO_URL = 'https://i.postimg.cc/Mp6fdTtt/SKM.png';

// Helper to convert image URL to base64 Data URL for jsPDF
const getBase64ImageFromUrl = (imageUrl: string): Promise<string | null> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.src = imageUrl;
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width || 120;
        canvas.height = img.naturalHeight || img.height || 120;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          const dataURL = canvas.toDataURL('image/png');
          resolve(dataURL);
        } else {
          resolve(null);
        }
      } catch (e) {
        console.warn('Canvas conversion failed:', e);
        resolve(null);
      }
    };
    img.onerror = () => {
      console.warn('Could not load image for PDF:', imageUrl);
      resolve(null);
    };
  });
};

export const generateMinitCuraiPdfDoc = async (record: MinitCuraiRecord): Promise<jsPDF> => {
  const doc = new jsPDF({
    orientation: 'p',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // ~210 mm
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2; // ~182 mm

  let currentY = 10;

  // 1. Try loading SK Morib logo
  const logoDataUrl = await getBase64ImageFromUrl(SK_MORIB_LOGO_URL);

  // Top Header Banner Box
  doc.setLineWidth(0.3);
  doc.setDrawColor(30, 41, 59); // dark slate border

  // If Logo available, place on top right
  if (logoDataUrl) {
    try {
      doc.addImage(logoDataUrl, 'PNG', pageWidth - marginX - 22, currentY + 1, 20, 22);
    } catch (err) {
      console.warn('Error rendering logo in jsPDF:', err);
    }
  }

  // Ministry Header Text
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('KEMENTERIAN PENDIDIKAN MALAYSIA', pageWidth / 2, currentY + 4, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('(MINISTRY OF EDUCATION MALAYSIA)', pageWidth / 2, currentY + 8, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('SEKOLAH KEBANGSAAN MORIB', pageWidth / 2, currentY + 12, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text('42700 BANTING, SELANGOR, MALAYSIA', pageWidth / 2, currentY + 16, { align: 'center' });
  
  doc.setFontSize(7);
  doc.text('TEL : +60331982394   FAKS : +60331982394   EMAIL : bba1026@moe.edu.my', pageWidth / 2, currentY + 20, { align: 'center' });
  doc.text('https://sites.google.com/moe-dl.edu.my/skmorib', pageWidth / 2, currentY + 23.5, { align: 'center' });

  // Slogan "Gerak Bersama"
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.text('"Gerak Bersama"', pageWidth / 2, currentY + 28, { align: 'center' });

  // Divider Line
  currentY += 30;
  doc.setLineWidth(0.5);
  doc.line(marginX, currentY, pageWidth - marginX, currentY);

  currentY += 6;

  // Title: MINIT CURAI
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('MINIT CURAI', pageWidth / 2, currentY, { align: 'center' });

  currentY += 4;

  // Section A: BUTIRAN LAPORAN Table
  const sectionAData = [
    ['1', 'Kepada', record.kepada || 'Guru Besar, SK Morib'],
    ['2', 'Daripada', record.daripada || record.pegawaiPelaporNama || '-'],
    ['3', 'Salinan Kepada', record.salinanKepada || '-'],
    [
      '4',
      'Tajuk (Mesyuarat / Taklimat / Bengkel / Kursus / Seminar / Program)',
      record.tajuk || '-',
    ],
    ['5', 'Tarikh / Hari / Masa', record.tarikhHariMasa || record.tarikhPelaksanaan || '-'],
    ['6', 'Tempat', record.tempat || '-'],
    ['7', 'Anjuran', record.anjuran || '-'],
    ['8', 'Pengerusi / Urusetia', record.pengerusiUrusetia || '-'],
    ['9', 'Kehadiran', record.kehadiran || '-'],
  ];

  autoTable(doc, {
    startY: currentY,
    head: [
      [
        {
          content: 'A. BUTIRAN LAPORAN',
          colSpan: 3,
          styles: {
            fillColor: [180, 205, 235], // Light blue header like official form
            textColor: [15, 23, 42],
            fontStyle: 'bold',
            fontSize: 9.5,
            halign: 'left',
          },
        },
      ],
    ],
    body: sectionAData,
    theme: 'grid',
    styles: {
      fontSize: 8.5,
      cellPadding: 2,
      textColor: [15, 23, 42],
      lineColor: [100, 116, 139],
      lineWidth: 0.2,
      valign: 'middle',
    },
    columnStyles: {
      0: { cellWidth: 8, halign: 'center' },
      1: { cellWidth: 46, fontStyle: 'bold' },
      2: { cellWidth: 'auto' },
    },
    margin: { left: marginX, right: marginX },
  });

  // Get Y position after Section A table
  currentY = (doc as any).lastAutoTable.finalY + 3;

  // Section B: PERKARA YANG DIBINCANGKAN Table
  const sectionBRows = record.perkaraList.map((item, idx) => [
    (idx + 1).toString(),
    item.perkara || '',
  ]);

  if (sectionBRows.length === 0) {
    sectionBRows.push(['1', record.implikasiTindakan || '-']);
  }

  autoTable(doc, {
    startY: currentY,
    head: [
      [
        {
          content: 'B. PERKARA YANG DIBINCANGKAN',
          colSpan: 2,
          styles: {
            fillColor: [180, 205, 235],
            textColor: [15, 23, 42],
            fontStyle: 'bold',
            fontSize: 9.5,
            halign: 'left',
          },
        },
      ],
      [
        {
          content: 'BIL',
          styles: {
            fillColor: [254, 240, 138], // soft yellow accent like original document
            textColor: [15, 23, 42],
            fontStyle: 'bold',
            fontSize: 8.5,
            halign: 'center',
            cellWidth: 12,
          },
        },
        {
          content: 'P E R K A R A',
          styles: {
            fillColor: [254, 240, 138],
            textColor: [15, 23, 42],
            fontStyle: 'bold',
            fontSize: 8.5,
            halign: 'left',
          },
        },
      ],
    ],
    body: sectionBRows,
    theme: 'grid',
    styles: {
      fontSize: 8.5,
      cellPadding: 2.5,
      textColor: [15, 23, 42],
      lineColor: [100, 116, 139],
      lineWidth: 0.2,
    },
    columnStyles: {
      0: { cellWidth: 12, halign: 'center', fontStyle: 'bold' },
      1: { cellWidth: 'auto' },
    },
    margin: { left: marginX, right: marginX },
  });

  currentY = (doc as any).lastAutoTable.finalY + 3;

  // Section C: IMPLIKASI / TINDAKAN YANG PERLU DIAMBIL
  autoTable(doc, {
    startY: currentY,
    head: [
      [
        {
          content: 'C. IMPLIKASI/TINDAKAN YANG PERLU DIAMBIL',
          styles: {
            fillColor: [180, 205, 235],
            textColor: [15, 23, 42],
            fontStyle: 'bold',
            fontSize: 9.5,
            halign: 'left',
          },
        },
      ],
    ],
    body: [[record.implikasiTindakan || 'Tiada implikasi / tindakan khusus']],
    theme: 'grid',
    styles: {
      fontSize: 8.5,
      cellPadding: 3,
      textColor: [15, 23, 42],
      lineColor: [100, 116, 139],
      lineWidth: 0.2,
    },
    margin: { left: marginX, right: marginX },
  });

  currentY = (doc as any).lastAutoTable.finalY + 3;

  // Section D & E: PEGAWAI PELAPOR & TARIKH
  autoTable(doc, {
    startY: currentY,
    head: [
      [
        {
          content: 'D. PEGAWAI PELAPOR',
          styles: {
            fillColor: [180, 205, 235],
            textColor: [15, 23, 42],
            fontStyle: 'bold',
            fontSize: 9.5,
          },
        },
      ],
    ],
    body: [
      [
        `${record.pegawaiPelaporNama || record.daripada || '-'}\n${
          record.pegawaiPelaporJawatan ? '(' + record.pegawaiPelaporJawatan + ')' : ''
        }`,
      ],
    ],
    theme: 'grid',
    styles: {
      fontSize: 8.5,
      cellPadding: 2.5,
      textColor: [15, 23, 42],
      lineColor: [100, 116, 139],
      lineWidth: 0.2,
    },
    margin: { left: marginX, right: marginX },
  });

  currentY = (doc as any).lastAutoTable.finalY + 3;

  // Section E: TARIKH LAPORAN DISEDIAKAN
  autoTable(doc, {
    startY: currentY,
    head: [
      [
        {
          content: 'E. TARIKH LAPORAN DISEDIAKAN',
          styles: {
            fillColor: [180, 205, 235],
            textColor: [15, 23, 42],
            fontStyle: 'bold',
            fontSize: 9.5,
          },
        },
      ],
    ],
    body: [[record.tarikhLaporanDisediakan || '-']],
    theme: 'grid',
    styles: {
      fontSize: 8.5,
      cellPadding: 2.5,
      textColor: [15, 23, 42],
      lineColor: [100, 116, 139],
      lineWidth: 0.2,
    },
    margin: { left: marginX, right: marginX },
  });

  currentY = (doc as any).lastAutoTable.finalY + 3;

  // Section F: DISEMAK OLEH & ULASAN GURU BESAR
  const sectionFTitle = `F. DISEMAK OLEH ${
    record.disemakOlehJawatan
      ? record.disemakOlehJawatan.toUpperCase()
      : 'PENOLONG KANAN PENTADBIRAN / HEM / KOKURIKULUM / PPKI'
  }`;

  const ulasanText = record.ulasanGuruBesar
    ? `ULASAN GURU BESAR:\n${record.ulasanGuruBesar}`
    : `ULASAN GURU BESAR:\n\n\n`;

  const namaGB = record.namaGuruBesar || 'PN. HAJAH SITI ZUBAIDAH BINTI RAHMAN';
  const tarikhSemakan = record.tarikhSemakan || record.tarikhLaporanDisediakan || '-';

  const signatureBoxContent = `${ulasanText}\n\n....................................................\n( ${namaGB} )\nTARIKH: ${tarikhSemakan}`;

  autoTable(doc, {
    startY: currentY,
    head: [
      [
        {
          content: sectionFTitle,
          styles: {
            fillColor: [180, 205, 235],
            textColor: [15, 23, 42],
            fontStyle: 'bold',
            fontSize: 8.5,
          },
        },
      ],
    ],
    body: [[signatureBoxContent]],
    theme: 'grid',
    styles: {
      fontSize: 8.5,
      cellPadding: 3,
      textColor: [15, 23, 42],
      lineColor: [100, 116, 139],
      lineWidth: 0.2,
    },
    margin: { left: marginX, right: marginX },
  });

  return doc;
};

export const downloadMinitCuraiPdf = async (record: MinitCuraiRecord) => {
  const doc = await generateMinitCuraiPdfDoc(record);
  const fileName = `MINIT_CURAI_${record.id}_${(record.tajuk || 'SK_Morib')
    .replace(/[^a-zA-Z0-9]/g, '_')
    .substring(0, 25)}.pdf`;
  doc.save(fileName);
};

export const generatePdfBase64 = async (record: MinitCuraiRecord): Promise<string> => {
  const doc = await generateMinitCuraiPdfDoc(record);
  const dataUri = doc.output('datauristring');
  // return only base64 string after comma
  if (dataUri.includes(',')) {
    return dataUri.split(',')[1];
  }
  return dataUri;
};
