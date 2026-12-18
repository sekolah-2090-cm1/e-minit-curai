import React, { useState, useEffect } from 'react';
import { 
  X, 
  Save, 
  Download, 
  Plus, 
  Trash2, 
  FileText, 
  Building, 
  UserCheck, 
  Calendar, 
  CheckCircle2, 
  Sparkles,
  ArrowRight,
  Users,
  Search,
  CheckSquare,
  Square,
  Check,
  ListChecks
} from 'lucide-react';
import { MinitCuraiRecord, CategoryType, PerkaraItem } from '../types';
import { getStoredStaffList } from '../utils/staffStorage';
import { generatePdfBase64, downloadMinitCuraiPdf } from '../utils/pdfGenerator';
import { saveRecordToGoogleSheet } from '../services/googleSheetsService';

interface ReportFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveRecord: (record: MinitCuraiRecord) => void;
  editingRecord?: MinitCuraiRecord | null;
  webAppUrl: string;
  driveFolderId: string;
  onOpenAdminStaff?: () => void;
}

const CATEGORY_OPTIONS: CategoryType[] = [
  'Pelaporan Program',
  'Pelaporan Bengkel',
  'Pelaporan Mesyuarat',
  'Pelaporan Seminar',
  'Pelaporan Taklimat',
  'Pelaporan Kursus',
  'Pelaporan lain-lain',
];

const DISEMAK_OLEH_OPTIONS = [
  'Penolong Kanan Pentadbiran',
  'Penolong Kanan HEM',
  'Penolong Kanan Kokurikulum',
  'Penolong Kanan PPKI',
];

export const ReportFormModal: React.FC<ReportFormModalProps> = ({
  isOpen,
  onClose,
  onSaveRecord,
  editingRecord,
  webAppUrl,
  driveFolderId,
  onOpenAdminStaff,
}) => {
  // Staff List State (Stored dynamically in localStorage)
  const [staffList, setStaffList] = useState<string[]>(() => getStoredStaffList());

  useEffect(() => {
    if (isOpen) {
      setStaffList(getStoredStaffList());
    }
    const handleStaffUpdated = () => {
      setStaffList(getStoredStaffList());
    };
    window.addEventListener('sk-morib-staff-updated', handleStaffUpdated);
    return () => {
      window.removeEventListener('sk-morib-staff-updated', handleStaffUpdated);
    };
  }, [isOpen]);

  // Form State
  const [id, setId] = useState<string>('');
  const [kategori, setKategori] = useState<CategoryType>('Pelaporan Mesyuarat');
  
  // Section A
  const [kepada, setKepada] = useState<string>('Guru Besar, SK Morib');
  const [daripada, setDaripada] = useState<string>('');
  const [salinanKepada, setSalinanKepada] = useState<string>('Fail Minit Curai, Penolong Kanan Pentadbiran');
  const [tajuk, setTajuk] = useState<string>('');
  const [tarikhHariMasa, setTarikhHariMasa] = useState<string>('');
  const [tarikhPelaksanaan, setTarikhPelaksanaan] = useState<string>('');
  const [tempat, setTempat] = useState<string>('');
  const [anjuran, setAnjuran] = useState<string>('');
  const [pengerusiUrusetia, setPengerusiUrusetia] = useState<string>('');
  const [kehadiran, setKehadiran] = useState<string>('');

  // Section B
  const [perkaraList, setPerkaraList] = useState<PerkaraItem[]>([
    { id: 'p1', bil: 1, perkara: '' },
  ]);

  // Section C
  const [implikasiTindakan, setImplikasiTindakan] = useState<string>('');

  // Section D
  const [pegawaiPelaporNama, setPegawaiPelaporNama] = useState<string>('');
  const [pegawaiPelaporJawatan, setPegawaiPelaporJawatan] = useState<string>('');

  // Section E
  const [tarikhLaporanDisediakan, setTarikhLaporanDisediakan] = useState<string>('');

  // Section F
  const [disemakOlehJawatan, setDisemakOlehJawatan] = useState<string>('Penolong Kanan Pentadbiran');
  const [ulasanGuruBesar, setUlasanGuruBesar] = useState<string>('');
  const [namaGuruBesar, setNamaGuruBesar] = useState<string>('Pn. Hajah Siti Zubaidah binti Rahman');
  const [tarikhSemakan, setTarikhSemakan] = useState<string>('');

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Attendance Selection Modal State
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState<boolean>(false);
  const [attendanceSearchQuery, setAttendanceSearchQuery] = useState<string>('');
  const [selectedStaffForAttendance, setSelectedStaffForAttendance] = useState<string[]>([]);

  // Open attendance selection modal & sync state
  const handleOpenAttendanceModal = () => {
    const currentList: string[] = [];
    const latestStaffList = getStoredStaffList();
    setStaffList(latestStaffList);

    latestStaffList.forEach((nama) => {
      if (kehadiran.toUpperCase().includes(nama.toUpperCase())) {
        currentList.push(nama);
      }
    });
    setSelectedStaffForAttendance(currentList);
    setAttendanceSearchQuery('');
    setIsAttendanceModalOpen(true);
  };

  const handleToggleStaffAttendance = (nama: string) => {
    setSelectedStaffForAttendance((prev) =>
      prev.includes(nama) ? prev.filter((s) => s !== nama) : [...prev, nama]
    );
  };

  const handleSelectAllStaff = () => {
    setSelectedStaffForAttendance([...staffList]);
  };

  const handleDeselectAllStaff = () => {
    setSelectedStaffForAttendance([]);
  };

  const handleApplyAttendance = () => {
    if (selectedStaffForAttendance.length === 0) {
      setKehadiran('');
    } else {
      const orderedSelected = staffList.filter((s) => selectedStaffForAttendance.includes(s));
      setKehadiran(orderedSelected.join(', '));
    }
    setIsAttendanceModalOpen(false);
  };

  // Initialize or reset form data when editingRecord changes
  useEffect(() => {
    if (editingRecord) {
      setId(editingRecord.id);
      setKategori(editingRecord.kategori);
      setKepada(editingRecord.kepada);
      setDaripada(editingRecord.daripada);
      setSalinanKepada(editingRecord.salinanKepada);
      setTajuk(editingRecord.tajuk);
      setTarikhHariMasa(editingRecord.tarikhHariMasa);
      setTarikhPelaksanaan(editingRecord.tarikhPelaksanaan);
      setTempat(editingRecord.tempat);
      setAnjuran(editingRecord.anjuran);
      setPengerusiUrusetia(editingRecord.pengerusiUrusetia);
      setKehadiran(editingRecord.kehadiran);
      setPerkaraList(editingRecord.perkaraList.length > 0 ? editingRecord.perkaraList : [{ id: 'p1', bil: 1, perkara: '' }]);
      setImplikasiTindakan(editingRecord.implikasiTindakan);
      setPegawaiPelaporNama(editingRecord.pegawaiPelaporNama);
      setPegawaiPelaporJawatan(editingRecord.pegawaiPelaporJawatan);
      setTarikhLaporanDisediakan(editingRecord.tarikhLaporanDisediakan);
      setDisemakOlehJawatan(editingRecord.disemakOlehJawatan);
      setUlasanGuruBesar(editingRecord.ulasanGuruBesar || '');
      setNamaGuruBesar(editingRecord.namaGuruBesar || 'Pn. Hajah Siti Zubaidah binti Rahman');
      setTarikhSemakan(editingRecord.tarikhSemakan || '');
    } else {
      const today = new Date();
      const dd = String(today.getDate()).padStart(2, '0');
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const yyyy = today.getFullYear();
      const formattedToday = `${dd}.${mm}.${yyyy}`;

      setId(`MC-${yyyy}-${Math.floor(100 + Math.random() * 900)}`);
      setKategori('Pelaporan Mesyuarat');
      setKepada('Guru Besar, SK Morib');
      setDaripada('');
      setSalinanKepada('Fail Minit Curai, Penolong Kanan Pentadbiran');
      setTajuk('');
      setTarikhHariMasa(`${formattedToday} / Isnin / 8:30 Pagi`);
      setTarikhPelaksanaan(formattedToday);
      setTempat('Bilik Mesyuarat SK Morib');
      setAnjuran('PPD Kuala Langat / SK Morib');
      setPengerusiUrusetia('');
      setKehadiran('');
      setPerkaraList([{ id: 'p1', bil: 1, perkara: '' }]);
      setImplikasiTindakan('');
      setPegawaiPelaporNama('');
      setPegawaiPelaporJawatan('');
      setTarikhLaporanDisediakan(formattedToday);
      setDisemakOlehJawatan('Penolong Kanan Pentadbiran');
      setUlasanGuruBesar('');
      setNamaGuruBesar('Pn. Hajah Siti Zubaidah binti Rahman');
      setTarikhSemakan(formattedToday);
    }
  }, [editingRecord, isOpen]);

  if (!isOpen) return null;

  // Handle Dynamic Items in Section B
  const handleAddPerkara = () => {
    setPerkaraList((prev) => [
      ...prev,
      { id: `p-${Date.now()}`, bil: prev.length + 1, perkara: '' },
    ]);
  };

  const handleRemovePerkara = (index: number) => {
    if (perkaraList.length <= 1) return;
    const updated = perkaraList
      .filter((_, i) => i !== index)
      .map((item, idx) => ({ ...item, bil: idx + 1 }));
    setPerkaraList(updated);
  };

  const handlePerkaraChange = (index: number, text: string) => {
    const updated = [...perkaraList];
    updated[index].perkara = text;
    setPerkaraList(updated);
  };

  // Build record object
  const buildRecordFromForm = (): MinitCuraiRecord => {
    return {
      id: id || `MC-${Date.now()}`,
      timestamp: new Date().toISOString(),
      kategori,
      kepada,
      daripada: daripada || pegawaiPelaporNama,
      salinanKepada,
      tajuk,
      tarikhHariMasa,
      tarikhPelaksanaan,
      tempat,
      anjuran,
      pengerusiUrusetia,
      kehadiran,
      perkaraList: perkaraList.filter((p) => p.perkara.trim() !== ''),
      implikasiTindakan,
      pegawaiPelaporNama: pegawaiPelaporNama || daripada,
      pegawaiPelaporJawatan,
      tarikhLaporanDisediakan,
      disemakOlehJawatan,
      ulasanGuruBesar,
      namaGuruBesar,
      tarikhSemakan,
      syncStatus: webAppUrl ? 'pending' : 'synced',
    };
  };

  const handleSubmit = async (autoDownloadPdf: boolean = true) => {
    if (!tajuk.trim()) {
      alert('Sila masukkan Tajuk Minit Curai.');
      return;
    }
    if (!pegawaiPelaporNama.trim() && !daripada.trim()) {
      alert('Sila masukkan Nama Pegawai Pelapor.');
      return;
    }

    try {
      setIsSubmitting(true);
      const record = buildRecordFromForm();

      let pdfUrl = record.pdfUrl || '';
      let pdfBase64 = '';

      // Generate PDF base64 if sync with drive is requested
      try {
        pdfBase64 = await generatePdfBase64(record);
      } catch (pdfErr) {
        console.warn('PDF base64 error:', pdfErr);
      }

      // Download PDF if requested
      if (autoDownloadPdf) {
        try {
          await downloadMinitCuraiPdf(record);
        } catch (dErr) {
          console.warn('PDF download error:', dErr);
        }
      }

      // Post to Google Apps Script / Sheet if configured
      if (webAppUrl && webAppUrl.trim()) {
        const result = await saveRecordToGoogleSheet(
          webAppUrl,
          record,
          pdfBase64,
          driveFolderId
        );
        if (result.success) {
          record.syncStatus = 'synced';
          if (result.pdfUrl) {
            record.pdfUrl = result.pdfUrl;
          }
        } else {
          alert(`Rekod disimpan secara tempatan, TETAPI gagal dihantar ke Google Sheet:\n\n${result.message}\n\nSila pastikan Web App URL dikemas kini dalam menu 'Urus Kakitangan (Admin) > Tetapan & Kod Google Sheet'.`);
        }
      }

      onSaveRecord(record);
      onClose();
    } catch (err: any) {
      console.error('Error saving record:', err);
      alert('Ralat semasa menyimpan rekod: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 md:p-6 animate-fadeIn">
      <div className="relative w-full max-w-4xl bg-white border border-slate-300 text-slate-900 rounded-3xl shadow-2xl overflow-hidden my-6">
        
        {/* Header Modal */}
        <div className="bg-slate-50 p-5 sm:p-6 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white rounded-2xl text-[#0f2942] border border-slate-200 shadow-xs">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                <span>{editingRecord ? 'Sunting Minit Curai' : 'Borang Pelaporan e-Minit Curai'}</span>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-md bg-slate-200 text-slate-800 border border-slate-300">
                  SK MORIB
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Isi maklumat borang di bawah untuk dijana ke PDF rasmi KPM & dihantar ke Google Sheet.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 sm:p-8 space-y-8 max-h-[80vh] overflow-y-auto custom-scrollbar">
          
          {/* Kategori Minit Curai */}
          <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-2">
            <label className="block text-xs font-bold text-[#0f2942] uppercase tracking-wider">
              Kategori Minit Curai <span className="text-rose-600">*</span>
            </label>
            <select
              value={kategori}
              onChange={(e) => setKategori(e.target.value as CategoryType)}
              className="w-full p-3 bg-white text-slate-900 rounded-2xl border border-slate-300 focus:border-[#0f2942] focus:ring-1 focus:ring-[#0f2942] text-sm font-semibold cursor-pointer outline-none"
            >
              {CATEGORY_OPTIONS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Section A: BUTIRAN LAPORAN */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
              <span className="px-3 py-1 bg-[#0f2942] text-white rounded-xl font-extrabold text-xs">
                SEKSYEN A
              </span>
              <h4 className="text-base font-bold text-slate-900">BUTIRAN LAPORAN</h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* 1. Kepada */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  1. Kepada
                </label>
                <input
                  type="text"
                  value={kepada}
                  onChange={(e) => setKepada(e.target.value)}
                  placeholder="e.g. Guru Besar, SK Morib"
                  className="w-full p-3 bg-white text-slate-900 placeholder-slate-400 rounded-2xl border border-slate-300 focus:border-[#0f2942] outline-none text-xs"
                />
              </div>

              {/* 2. Daripada */}
              <div className="md:col-span-2">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">
                    2. Daripada (Pilih Nama Kakitangan / Pegawai Pelapor) <span className="text-rose-600">*</span>
                  </label>
                  {onOpenAdminStaff && (
                    <button
                      type="button"
                      onClick={onOpenAdminStaff}
                      className="text-[11px] text-[#0f2942] hover:text-blue-700 font-semibold underline cursor-pointer"
                    >
                      + Urus Senarai Kakitangan (Admin)
                    </button>
                  )}
                </div>
                <div className="space-y-2">
                  <select
                    value={staffList.includes(daripada) ? daripada : ''}
                    onChange={(e) => {
                      const selected = e.target.value;
                      if (selected) {
                        setDaripada(selected);
                        setPegawaiPelaporNama(selected);
                      }
                    }}
                    className="w-full p-3 bg-white text-slate-900 rounded-2xl border border-slate-300 focus:border-[#0f2942] outline-none text-xs font-medium cursor-pointer"
                  >
                    <option value="">-- SENARAI NAMA KAKITANGAN SK MORIB ({staffList.length} Orang) --</option>
                    {staffList.map((nama) => (
                      <option key={nama} value={nama}>
                        {nama}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={daripada}
                    onChange={(e) => {
                      setDaripada(e.target.value);
                      if (!pegawaiPelaporNama || staffList.includes(pegawaiPelaporNama)) {
                        setPegawaiPelaporNama(e.target.value);
                      }
                    }}
                    placeholder="Atau taip nama pegawai pelapor jika tiada dalam senarai..."
                    className="w-full p-3 bg-white text-slate-900 placeholder-slate-400 rounded-2xl border border-slate-300 focus:border-[#0f2942] outline-none text-xs"
                  />
                </div>
              </div>

              {/* 3. Salinan Kepada */}
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  3. Salinan Kepada
                </label>
                <input
                  type="text"
                  value={salinanKepada}
                  onChange={(e) => setSalinanKepada(e.target.value)}
                  placeholder="e.g. Fail Minit Curai, Penolong Kanan Pentadbiran"
                  className="w-full p-3 bg-white text-slate-900 placeholder-slate-400 rounded-2xl border border-slate-300 focus:border-[#0f2942] outline-none text-xs"
                />
              </div>

              {/* 4. Tajuk */}
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  4. Tajuk (Mesyuarat / Taklimat / Bengkel / Kursus / Seminar / Program) <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={2}
                  value={tajuk}
                  onChange={(e) => setTajuk(e.target.value)}
                  placeholder="Masukkan tajuk penuh program atau mesyuarat..."
                  className="w-full p-3 bg-white text-slate-900 placeholder-slate-400 rounded-2xl border border-slate-300 focus:border-[#0f2942] outline-none text-xs font-medium"
                />
              </div>

              {/* 5. Tarikh / Hari / Masa */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  5. Tarikh / Hari / Masa
                </label>
                <input
                  type="text"
                  value={tarikhHariMasa}
                  onChange={(e) => setTarikhHariMasa(e.target.value)}
                  placeholder="e.g. 15.08.2026 / Isnin / 8:30 Pagi"
                  className="w-full p-3 bg-white text-slate-900 placeholder-slate-400 rounded-2xl border border-slate-300 focus:border-[#0f2942] outline-none text-xs"
                />
              </div>

              {/* Tarikh Pelaksanaan (For Table Format DD.MM.YYYY) */}
              <div>
                <label className="block text-xs font-semibold text-amber-700 mb-1">
                  Tarikh Pelaksanaan (Format: DD.MM.YYYY)
                </label>
                <input
                  type="text"
                  value={tarikhPelaksanaan}
                  onChange={(e) => setTarikhPelaksanaan(e.target.value)}
                  placeholder="e.g. 15.08.2026"
                  className="w-full p-3 bg-white text-slate-900 placeholder-slate-400 rounded-2xl border border-amber-400 focus:border-[#0f2942] outline-none text-xs font-semibold tabular-nums"
                />
              </div>

              {/* 6. Tempat */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  6. Tempat
                </label>
                <input
                  type="text"
                  value={tempat}
                  onChange={(e) => setTempat(e.target.value)}
                  placeholder="e.g. Bilik Mesyuarat PPD Kuala Langat"
                  className="w-full p-3 bg-white text-slate-900 placeholder-slate-400 rounded-2xl border border-slate-300 focus:border-[#0f2942] outline-none text-xs"
                />
              </div>

              {/* 7. Anjuran */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  7. Anjuran
                </label>
                <input
                  type="text"
                  value={anjuran}
                  onChange={(e) => setAnjuran(e.target.value)}
                  placeholder="e.g. Sektor Pembelajaran PPD Kuala Langat"
                  className="w-full p-3 bg-white text-slate-900 placeholder-slate-400 rounded-2xl border border-slate-300 focus:border-[#0f2942] outline-none text-xs"
                />
              </div>

              {/* 8. Pengerusi / Urusetia */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  8. Pengerusi / Urusetia
                </label>
                <div className="space-y-1.5">
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        setPengerusiUrusetia(e.target.value);
                      }
                    }}
                    className="w-full p-2.5 bg-white text-slate-900 rounded-xl border border-slate-300 focus:border-[#0f2942] outline-none text-xs cursor-pointer"
                  >
                    <option value="">-- Pilih Kakitangan Sebagai Pengerusi --</option>
                    {staffList.map((nama) => (
                      <option key={nama} value={nama}>
                        {nama}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={pengerusiUrusetia}
                    onChange={(e) => setPengerusiUrusetia(e.target.value)}
                    placeholder="e.g. En. Mohamad Zaki (SISC+ PPD)"
                    className="w-full p-3 bg-white text-slate-900 placeholder-slate-400 rounded-2xl border border-slate-300 focus:border-[#0f2942] outline-none text-xs"
                  />
                </div>
              </div>

              {/* 9. Kehadiran */}
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex flex-wrap items-center justify-between gap-1">
                  <span className="flex items-center gap-1.5 text-[#0f2942] font-bold">
                    <UserCheck className="w-4 h-4 text-emerald-700" />
                    9. Kehadiran Kakitangan / Pegawai Terlibat
                  </span>
                  <span className="text-[11px] text-slate-500 font-normal">
                    (Tekan butang di bawah untuk menandakan kehadiran kakitangan)
                  </span>
                </label>

                <div className="space-y-2">
                  {/* Utama: Butang Ruangan Kehadiran Kakitangan */}
                  <button
                    type="button"
                    onClick={handleOpenAttendanceModal}
                    className="w-full p-3.5 bg-emerald-50 hover:bg-emerald-100/80 text-emerald-900 font-bold text-xs rounded-2xl border border-emerald-300 flex items-center justify-between transition-all cursor-pointer group shadow-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-xl text-emerald-700 border border-emerald-200 group-hover:scale-105 transition-transform">
                        <Users className="w-4 h-4" />
                      </div>
                      <div className="text-left">
                        <span className="block text-xs font-bold text-slate-900 group-hover:text-emerald-900 transition-colors">
                          Buka Ruangan Kehadiran Kakitangan ({staffList.length} Orang)
                        </span>
                        <span className="block text-[11px] text-slate-600 font-normal">
                          Klik untuk memilih nama-nama kakitangan yang hadir secara pantas
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-white text-emerald-800 text-xs font-bold rounded-xl border border-emerald-300 tabular-nums">
                        {kehadiran ? `${kehadiran.split(',').filter(Boolean).length} Hadir` : 'Pilih Kehadiran'}
                      </span>
                      <ArrowRight className="w-4 h-4 text-emerald-700 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>

                  {/* Pilihan Pantas: Tambah Individu Dari Dropdown */}
                  <div className="flex items-center gap-2">
                    <select
                      value=""
                      onChange={(e) => {
                        const selected = e.target.value;
                        if (selected) {
                          setKehadiran((prev) => prev ? `${prev}, ${selected}` : selected);
                        }
                      }}
                      className="w-full p-2.5 bg-white text-slate-800 rounded-xl border border-slate-300 text-xs cursor-pointer focus:border-[#0f2942] outline-none"
                    >
                      <option value="">+ Tambah Kakitangan Individu Ke Senarai Kehadiran ({staffList.length} Orang)</option>
                      {staffList.map((nama) => (
                        <option key={nama} value={nama}>
                          {nama}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Textarea Senarai Kehadiran */}
                  <textarea
                    rows={3}
                    value={kehadiran}
                    onChange={(e) => setKehadiran(e.target.value)}
                    placeholder="Ruangan senarai kehadiran kakitangan (akan terisi secara automatik apabila anda menanda nama kakitangan atau menaip di sini)..."
                    className="w-full p-3 bg-white text-slate-900 placeholder-slate-400 rounded-2xl border border-slate-300 focus:border-[#0f2942] outline-none text-xs leading-relaxed"
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Section B: PERKARA YANG DIBINCANGKAN */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-amber-100 text-amber-900 border border-amber-200 rounded-xl font-extrabold text-xs">
                  SEKSYEN B
                </span>
                <h4 className="text-base font-bold text-slate-900">PERKARA YANG DIBINCANGKAN</h4>
              </div>

              <button
                type="button"
                onClick={handleAddPerkara}
                className="px-3 py-1.5 text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl border border-emerald-300 flex items-center gap-1 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Perkara</span>
              </button>
            </div>

            <div className="space-y-3">
              {perkaraList.map((item, index) => (
                <div key={item.id} className="flex items-start gap-2.5 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                  <span className="w-8 h-8 flex items-center justify-center font-bold text-xs text-[#0f2942] bg-white rounded-xl border border-slate-300 flex-shrink-0 mt-0.5 tabular-nums">
                    {index + 1}
                  </span>
                  <textarea
                    rows={2}
                    value={item.perkara}
                    onChange={(e) => handlePerkaraChange(index, e.target.value)}
                    placeholder={`Masukkan perkara/poin dibincangkan #${index + 1}...`}
                    className="flex-1 p-2.5 bg-white text-slate-900 placeholder-slate-400 rounded-xl border border-slate-300 focus:border-[#0f2942] outline-none text-xs"
                  />
                  {perkaraList.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePerkara(index)}
                      className="p-2 text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl border border-rose-200 transition-all mt-0.5 cursor-pointer"
                      title="Padam Perkara"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Section C: IMPLIKASI / TINDAKAN */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
              <span className="px-3 py-1 bg-indigo-50 text-indigo-800 border border-indigo-200 rounded-xl font-extrabold text-xs">
                SEKSYEN C
              </span>
              <h4 className="text-base font-bold text-slate-900">IMPLIKASI / TINDAKAN YANG PERLU DIAMBIL</h4>
            </div>

            <textarea
              rows={3}
              value={implikasiTindakan}
              onChange={(e) => setImplikasiTindakan(e.target.value)}
              placeholder="1. Tindakan susulan yang perlu dilaksanakan di peringkat sekolah...\n2. Penyelarasan borang dan taklimat dalaman..."
              className="w-full p-3 bg-white text-slate-900 placeholder-slate-400 rounded-2xl border border-slate-300 focus:border-[#0f2942] outline-none text-xs"
            />
          </div>

          {/* Section D & E: PEGAWAI PELAPOR & TARIKH */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Section D */}
            <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <span className="inline-block px-2.5 py-0.5 bg-blue-50 text-blue-800 border border-blue-200 rounded-lg text-[10px] font-bold">
                SEKSYEN D: PEGAWAI PELAPOR
              </span>
              
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Pegawai Pelapor
                </label>
                <div className="space-y-1.5">
                  <select
                    value={staffList.includes(pegawaiPelaporNama) ? pegawaiPelaporNama : ''}
                    onChange={(e) => {
                      if (e.target.value) setPegawaiPelaporNama(e.target.value);
                    }}
                    className="w-full p-2.5 bg-white text-slate-900 rounded-xl border border-slate-300 focus:border-[#0f2942] outline-none text-xs cursor-pointer"
                  >
                    <option value="">-- SENARAI NAMA KAKITANGAN (Skrol Down) --</option>
                    {staffList.map((nama) => (
                      <option key={nama} value={nama}>
                        {nama}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={pegawaiPelaporNama}
                    onChange={(e) => setPegawaiPelaporNama(e.target.value)}
                    placeholder="e.g. EN. ZULKEFLI BIN HUSSAIN"
                    className="w-full p-2.5 bg-white text-slate-900 placeholder-slate-400 rounded-xl border border-slate-300 focus:border-[#0f2942] outline-none text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Jawatan
                </label>
                <input
                  type="text"
                  value={pegawaiPelaporJawatan}
                  onChange={(e) => setPegawaiPelaporJawatan(e.target.value)}
                  placeholder="e.g. Ketua Panitia Bahasa Melayu"
                  className="w-full p-2.5 bg-white text-slate-900 placeholder-slate-400 rounded-xl border border-slate-300 focus:border-[#0f2942] outline-none text-xs"
                />
              </div>
            </div>

            {/* Section E */}
            <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <span className="inline-block px-2.5 py-0.5 bg-rose-50 text-rose-800 border border-rose-200 rounded-lg text-[10px] font-bold">
                SEKSYEN E: TARIKH LAPORAN DISEDIAKAN
              </span>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tarikh Laporan Disediakan
                </label>
                <input
                  type="text"
                  value={tarikhLaporanDisediakan}
                  onChange={(e) => setTarikhLaporanDisediakan(e.target.value)}
                  placeholder="e.g. 16.08.2026"
                  className="w-full p-2.5 bg-white text-slate-900 placeholder-slate-400 rounded-xl border border-slate-300 focus:border-[#0f2942] outline-none text-xs tabular-nums"
                />
              </div>
            </div>

          </div>

          {/* Section F: DISEMAK OLEH & GURU BESAR */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
            <span className="inline-block px-2.5 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-[10px] font-bold">
              SEKSYEN F: DISEMAK OLEH & ULASAN GURU BESAR
            </span>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Disemak Oleh (Pilih Jawatan)
                </label>
                <select
                  value={disemakOlehJawatan}
                  onChange={(e) => setDisemakOlehJawatan(e.target.value)}
                  className="w-full p-2.5 bg-white text-slate-900 rounded-xl border border-slate-300 focus:border-[#0f2942] outline-none text-xs cursor-pointer"
                >
                  {DISEMAK_OLEH_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Guru Besar
                </label>
                <input
                  type="text"
                  value={namaGuruBesar}
                  onChange={(e) => setNamaGuruBesar(e.target.value)}
                  placeholder="e.g. Pn. Hajah Siti Zubaidah binti Rahman"
                  className="w-full p-2.5 bg-white text-slate-900 placeholder-slate-400 rounded-xl border border-slate-300 focus:border-[#0f2942] outline-none text-xs"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ulasan Guru Besar (Jika ada)
                </label>
                <textarea
                  rows={2}
                  value={ulasanGuruBesar}
                  onChange={(e) => setUlasanGuruBesar(e.target.value)}
                  placeholder="Tindakan susulan perlu disegerakan..."
                  className="w-full p-2.5 bg-white text-slate-900 placeholder-slate-400 rounded-xl border border-slate-300 focus:border-[#0f2942] outline-none text-xs"
                />
              </div>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 p-4 sm:p-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-xs font-semibold bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-xl transition-all cursor-pointer"
          >
            Batal
          </button>

          <div className="flex flex-wrap items-center gap-3">
            
            {/* Simpan & Jana PDF */}
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSubmit(true)}
              className="px-6 py-2.5 text-xs font-bold bg-[#0f2942] hover:bg-[#163a5c] text-white rounded-xl shadow-md shadow-slate-900/10 flex items-center gap-2 transition-all transform active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <Sparkles className="w-4 h-4 animate-spin text-white" />
              ) : (
                <Download className="w-4 h-4 text-white" />
              )}
              <span>JANA PDF & SIMPAN</span>
            </button>

            {/* Simpan Sahaja */}
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSubmit(false)}
              className="px-5 py-2.5 text-xs font-semibold bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 rounded-xl flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4 text-[#0f2942]" />
              <span>Simpan Rekod Sahaja</span>
            </button>

          </div>

        </div>

      </div>

      {/* Ruangan Kehadiran Kakitangan Modal */}
      {isAttendanceModalOpen && (
        <div className="fixed inset-0 z-[60] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
          <div className="relative w-full max-w-2xl bg-white border border-slate-300 text-slate-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            
            {/* Modal Header */}
            <div className="bg-slate-50 p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-2xl border border-emerald-200">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <span>Ruangan Kehadiran Kakitangan</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-200 text-slate-800 border border-slate-300 font-bold">
                      SK MORIB
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Sila tanda nama kakitangan yang hadir untuk dimasukkan secara automatik
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsAttendanceModalOpen(false)}
                className="p-2 text-slate-500 hover:text-slate-900 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body & Controls */}
            <div className="p-4 sm:p-5 space-y-4 flex-1 overflow-y-auto custom-scrollbar">
              
              {/* Search & Bulk Select Actions */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={attendanceSearchQuery}
                    onChange={(e) => setAttendanceSearchQuery(e.target.value)}
                    placeholder="Cari nama kakitangan..."
                    className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-[#0f2942]"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSelectAllStaff}
                    className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-xl border border-emerald-300 flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <CheckSquare className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Pilih Semua ({staffList.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDeselectAllStaff}
                    className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 text-xs font-medium rounded-xl border border-slate-300 flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5 text-slate-500" />
                    <span>Nyahpilih</span>
                  </button>
                </div>
              </div>

              {/* Status Summary */}
              <div className="flex items-center justify-between px-1 text-xs">
                <span className="text-slate-700 font-semibold flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#0f2942]" />
                  <span>Jumlah Kakitangan Hadir:</span>
                  <span className="text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200 tabular-nums">
                    {selectedStaffForAttendance.length} daripada {staffList.length} Orang
                  </span>
                </span>
              </div>

              {/* Staff Grid Checklist */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-80 overflow-y-auto custom-scrollbar p-1">
                {staffList
                  .filter((name) =>
                    name.toLowerCase().includes(attendanceSearchQuery.toLowerCase())
                  )
                  .map((nama, index) => {
                    const isChecked = selectedStaffForAttendance.includes(nama);
                    return (
                      <div
                        key={nama}
                        onClick={() => handleToggleStaffAttendance(nama)}
                        className={`p-3 rounded-xl border text-xs flex items-center gap-3 cursor-pointer transition-all select-none ${
                          isChecked
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold shadow-xs'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all flex-shrink-0 ${
                            isChecked
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-[10px] text-slate-400 font-mono w-5 tabular-nums">
                            {index + 1}.
                          </span>
                          <span className="truncate">{nama}</span>
                        </div>
                      </div>
                    );
                  })}
              </div>

            </div>

            {/* Modal Footer */}
            <div className="bg-slate-50 p-4 border-t border-slate-200 flex items-center justify-between gap-3 flex-shrink-0">
              <button
                type="button"
                onClick={handleDeselectAllStaff}
                className="px-4 py-2 text-xs text-rose-600 hover:text-rose-700 font-medium cursor-pointer"
              >
                Kosongkan
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAttendanceModalOpen(false)}
                  className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleApplyAttendance}
                  className="px-5 py-2 bg-[#0f2942] hover:bg-[#163a5c] text-white text-xs font-bold rounded-xl shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Selesai ({selectedStaffForAttendance.length} Hadir)</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
