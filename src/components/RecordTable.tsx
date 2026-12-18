import React, { useState, useMemo, useEffect } from 'react';
import {
  FileText,
  Download,
  Eye,
  ExternalLink,
  Edit3,
  Trash2,
  Search,
  Calendar as CalendarIcon,
  Building2,
  User,
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  RefreshCw,
} from 'lucide-react';
import { MinitCuraiRecord, CategoryType } from '../types';
import { downloadMinitCuraiPdf } from '../utils/pdfGenerator';
import { normalizeCategory } from '../services/googleSheetsService';

interface RecordTableProps {
  records: MinitCuraiRecord[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  onPreviewRecord: (record: MinitCuraiRecord) => void;
  onEditRecord: (record: MinitCuraiRecord) => void;
  onDeleteRecord: (id: string) => void;
  onOpenForm: () => void;
  onSyncNow?: () => void;
  isSyncing?: boolean;
  dataSource?: 'apps-script' | 'google-sheet-public' | 'local';
}

const MONTHS = [
  { value: 'ALL', label: 'Semua Bulan' },
  { value: '01', label: 'Januari' },
  { value: '02', label: 'Februari' },
  { value: '03', label: 'Mac' },
  { value: '04', label: 'April' },
  { value: '05', label: 'Mei' },
  { value: '06', label: 'Jun' },
  { value: '07', label: 'Julai' },
  { value: '08', label: 'Ogos' },
  { value: '09', label: 'September' },
  { value: '10', label: 'Oktober' },
  { value: '11', label: 'November' },
  { value: '12', label: 'Disember' },
];

const CATEGORIES: { value: string; label: string }[] = [
  { value: 'ALL', label: 'Semua Kategori' },
  { value: 'Pelaporan Program', label: 'Pelaporan Program' },
  { value: 'Pelaporan Bengkel', label: 'Pelaporan Bengkel' },
  { value: 'Pelaporan Mesyuarat', label: 'Pelaporan Mesyuarat' },
  { value: 'Pelaporan Seminar', label: 'Pelaporan Seminar' },
  { value: 'Pelaporan Taklimat', label: 'Pelaporan Taklimat' },
  { value: 'Pelaporan Kursus', label: 'Pelaporan Kursus' },
  { value: 'Pelaporan lain-lain', label: 'Pelaporan lain-lain' },
];

export const RecordTable: React.FC<RecordTableProps> = ({
  records,
  activeCategory,
  onSelectCategory,
  onPreviewRecord,
  onEditRecord,
  onDeleteRecord,
  onOpenForm,
  onSyncNow,
  isSyncing = false,
  dataSource = 'local',
}) => {
  const [selectedYear, setSelectedYear] = useState<string>('ALL');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title'>('newest');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Pagination states
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);

  // Extract unique years from records for the Year filter dropdown
  const availableYears = useMemo(() => {
    const yearsSet = new Set<string>();
    records.forEach((rec) => {
      const dateStr = rec.tarikhPelaksanaan || rec.tarikhLaporanDisediakan || '';
      const match = dateStr.match(/\b(20\d\d)\b/);
      if (match) {
        yearsSet.add(match[1]);
      }
    });
    const currentYearStr = new Date().getFullYear().toString();
    yearsSet.add(currentYearStr);
    return Array.from(yearsSet).sort((a, b) => b.localeCompare(a));
  }, [records]);

  // Reset to page 1 whenever search, category, year or month changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, activeCategory, selectedYear, selectedMonth, sortBy, itemsPerPage]);

  // Back to top scroll listener
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Helper to convert DD.MM.YYYY / DD/MM/YYYY / timestamp into sortable epoch ms
  const getRecordSortTime = (rec: MinitCuraiRecord): number => {
    const dateStr = (rec.tarikhPelaksanaan || rec.tarikhLaporanDisediakan || '').trim();
    const dmyMatch = dateStr.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
    if (dmyMatch) {
      const [, d, m, y] = dmyMatch;
      return new Date(Number(y), Number(m) - 1, Number(d)).getTime();
    }
    const ymdMatch = dateStr.match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})$/);
    if (ymdMatch) {
      const [, y, m, d] = ymdMatch;
      return new Date(Number(y), Number(m) - 1, Number(d)).getTime();
    }
    if (rec.timestamp) {
      const ts = new Date(rec.timestamp).getTime();
      if (!Number.isNaN(ts)) return ts;
    }
    return 0;
  };

  // Filter and sort records
  const filteredRecords = useMemo(() => {
    const result = records.filter((rec) => {
      if (activeCategory !== 'ALL' && normalizeCategory(rec.kategori) !== activeCategory) {
        return false;
      }

      if (selectedYear !== 'ALL') {
        const dateStr = rec.tarikhPelaksanaan || rec.tarikhLaporanDisediakan || rec.timestamp || '';
        if (!dateStr.includes(selectedYear)) {
          return false;
        }
      }

      if (selectedMonth !== 'ALL') {
        const dateStr = (rec.tarikhPelaksanaan || rec.tarikhLaporanDisediakan || '').trim();
        let monthPart = '';
        if (/^\d{1,2}[./]\d{1,2}[./]\d{4}$/.test(dateStr)) {
          const parts = dateStr.split(/[./]/);
          if (parts.length >= 2) monthPart = parts[1].padStart(2, '0');
        } else if (/^\d{4}-\d{1,2}-\d{1,2}/.test(dateStr)) {
          const parts = dateStr.split('-');
          if (parts.length >= 2) monthPart = parts[1].padStart(2, '0');
        }
        if (monthPart !== selectedMonth) {
          return false;
        }
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTajuk = (rec.tajuk || '').toLowerCase().includes(q);
        const matchPegawai = (rec.pegawaiPelaporNama || rec.daripada || '').toLowerCase().includes(q);
        const matchAnjuran = (rec.anjuran || '').toLowerCase().includes(q);
        const matchTempat = (rec.tempat || '').toLowerCase().includes(q);
        if (!matchTajuk && !matchPegawai && !matchAnjuran && !matchTempat) {
          return false;
        }
      }

      return true;
    });

    return result.sort((a, b) => {
      if (sortBy === 'title') {
        return (a.tajuk || '').localeCompare(b.tajuk || '');
      }
      const timeA = getRecordSortTime(a);
      const timeB = getRecordSortTime(b);
      if (timeA !== timeB) {
        return sortBy === 'oldest' ? timeA - timeB : timeB - timeA;
      }
      return sortBy === 'oldest'
        ? (a.timestamp || a.id).localeCompare(b.timestamp || b.id)
        : (b.timestamp || b.id).localeCompare(a.timestamp || a.id);
    });
  }, [records, activeCategory, selectedYear, selectedMonth, searchQuery, sortBy]);

  // Paginated records slice
  const totalPages = Math.ceil(filteredRecords.length / itemsPerPage) || 1;
  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredRecords.slice(start, start + itemsPerPage);
  }, [filteredRecords, currentPage, itemsPerPage]);

  const handleDownloadPdf = async (record: MinitCuraiRecord) => {
    try {
      setDownloadingId(record.id);
      await downloadMinitCuraiPdf(record);
    } catch (err) {
      console.error('Download PDF error:', err);
      alert('Gagal menjana PDF. Sila cuba lagi.');
    } finally {
      setDownloadingId(null);
    }
  };

  const getCategoryTextColor = (category: CategoryType) => {
    switch (category) {
      case 'Pelaporan Program':
        return 'text-blue-700';
      case 'Pelaporan Bengkel':
        return 'text-violet-700';
      case 'Pelaporan Mesyuarat':
        return 'text-emerald-700';
      case 'Pelaporan Seminar':
        return 'text-rose-700';
      case 'Pelaporan Taklimat':
        return 'text-amber-700';
      case 'Pelaporan Kursus':
        return 'text-cyan-700';
      default:
        return 'text-slate-600';
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-white rounded-2xl flex-1 flex flex-col min-h-0 border border-slate-300/80 relative z-10 overflow-hidden shadow-sm">
      
      {/* Table Header & Search/Filter Controls */}
      <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-slate-50/90">
        
        {/* Title & Sync Control */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-slate-200/70 border border-slate-300/70 rounded-xl text-[#0f2942]">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="font-bold text-slate-900 text-base">
                Jadual Rekod Pelaporan
              </h3>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                · {filteredRecords.length} Rekod
              </span>
              {onSyncNow && (
                <button
                  type="button"
                  onClick={onSyncNow}
                  disabled={isSyncing}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 text-[#0f2942] border border-slate-300 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-60 shadow-2xs"
                  title="Tarik data terkini daripada Google Sheet"
                >
                  <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span>{isSyncing ? 'Menarik...' : 'Muat Semula'}</span>
                </button>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Gunakan penapis tahun, bulan, dan carian untuk capaian pantas tanpa perlu skrol jauh.
            </p>
          </div>
        </div>

        {/* Filters & Search Bar */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          
          {/* Search Input */}
          <div className="relative flex-1 min-w-[180px] sm:w-52">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari tajuk, pegawai..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-300 text-xs rounded-xl pl-8 pr-3 py-2 text-slate-900 placeholder-slate-400 outline-none focus:border-[#0f2942] transition-all"
            />
          </div>

          {/* Year Dropdown */}
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="bg-white border border-slate-300 text-xs rounded-xl px-3 py-2 text-slate-800 outline-none cursor-pointer focus:border-[#0f2942] font-semibold"
            title="Pilih Tahun Pelaporan"
          >
            <option value="ALL">Semua Tahun</option>
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                Tahun {yr}
              </option>
            ))}
          </select>

          {/* Month Dropdown */}
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-white border border-slate-300 text-xs rounded-xl px-3 py-2 text-slate-800 outline-none cursor-pointer focus:border-[#0f2942]"
            title="Pilih Bulan Pelaporan"
          >
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          {/* Category Dropdown */}
          <select
            value={activeCategory}
            onChange={(e) => onSelectCategory(e.target.value)}
            className="bg-white border border-slate-300 text-xs rounded-xl px-3 py-2 text-slate-800 outline-none cursor-pointer focus:border-[#0f2942]"
            title="Pilih Kategori Pelaporan"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>

          {/* Sort By Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'title')}
            className="bg-white border border-slate-300 text-xs rounded-xl px-3 py-2 text-[#0f2942] outline-none cursor-pointer focus:border-[#0f2942] font-semibold"
            title="Susunan Rekod"
          >
            <option value="newest">Terbaharu Dahulu</option>
            <option value="oldest">Terlama Dahulu</option>
            <option value="title">Susun A-Z (Tajuk)</option>
          </select>

        </div>
      </div>

      {/* Record Table Display */}
      {filteredRecords.length === 0 ? (
        <div className="text-center py-16 px-4 bg-slate-50/50">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-800">Tiada Rekod Pelaporan Dijumpai</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-4">
            Sila semak semula tapisan carian anda atau tambah pengisian pelaporan baharu.
          </p>
          <button
            type="button"
            onClick={onOpenForm}
            className="bg-[#0f2942] hover:bg-[#163a5c] text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all shadow-sm cursor-pointer"
          >
            Pengisian Pelaporan Baharu
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-slate-100 text-slate-600 text-[11px] font-semibold border-b border-slate-200">
                <tr>
                  <th scope="col" className="p-4 w-12 text-center">Bil</th>
                  <th scope="col" className="p-4">Nama Program / Aktiviti</th>
                  <th scope="col" className="p-4 w-36">Tarikh Pelaksanaan</th>
                  <th scope="col" className="p-4 w-40">Kategori</th>
                  <th scope="col" className="p-4 w-48">Pegawai Pelapor</th>
                  <th scope="col" className="p-4 text-right w-48">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80">
                {paginatedRecords.map((rec, index) => {
                  const absoluteIndex = (currentPage - 1) * itemsPerPage + index + 1;
                  const normalizedCat = normalizeCategory(rec.kategori);
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/90 transition-colors">
                      
                      {/* Bil */}
                      <td className="p-4 text-center font-semibold text-slate-400 text-xs tabular-nums">
                        {absoluteIndex}
                      </td>

                      {/* Program / Tajuk */}
                      <td className="p-4">
                        <p className="font-semibold text-slate-900 text-sm leading-snug">
                          {rec.tajuk}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                          <span className="flex items-center gap-1">
                            <Building2 className="w-3 h-3 text-slate-400" />
                            {rec.tempat || 'SK Morib'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{rec.anjuran || 'PPD / JPN'}</span>
                        </div>
                      </td>

                      {/* Tarikh Pelaksanaan */}
                      <td className="p-4 text-slate-700 text-xs whitespace-nowrap tabular-nums">
                        <div className="flex items-center gap-1.5">
                          <CalendarIcon className="w-3.5 h-3.5 text-slate-400" />
                          <span>{rec.tarikhPelaksanaan || rec.tarikhLaporanDisediakan}</span>
                        </div>
                      </td>

                      {/* Kategori (Clean unboxed typography) */}
                      <td className="p-4 whitespace-nowrap">
                        <span className={`text-xs font-semibold ${getCategoryTextColor(normalizedCat)}`}>
                          {normalizedCat.replace('Pelaporan ', '')}
                        </span>
                      </td>

                      {/* Pegawai Pelapor */}
                      <td className="p-4 text-xs text-slate-700">
                        <p className="font-medium flex items-center gap-1.5 text-slate-800">
                          <User className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span>{rec.pegawaiPelaporNama || rec.daripada}</span>
                        </p>
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right whitespace-nowrap">
                        <div className="flex items-center gap-1.5 justify-end">
                          
                          {/* Download PDF Button */}
                          <button
                            type="button"
                            onClick={() => handleDownloadPdf(rec)}
                            disabled={downloadingId === rec.id}
                            className="text-[#0f2942] hover:text-white hover:bg-[#0f2942] flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 border border-slate-300 transition-all cursor-pointer"
                            title="Jana & Muat Turun PDF"
                          >
                            <Download className={`w-3.5 h-3.5 ${downloadingId === rec.id ? 'animate-bounce' : ''}`} />
                            <span>PDF</span>
                          </button>

                          {/* Preview PDF */}
                          <button
                            type="button"
                            onClick={() => onPreviewRecord(rec)}
                            className="p-1.5 text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
                            title="Pratinjau Minit Curai"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Drive Link */}
                          {rec.pdfUrl && (
                            <a
                              href={rec.pdfUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 text-amber-700 hover:text-amber-900 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-all"
                              title="Buka Google Drive"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}

                          {/* Edit Record */}
                          <button
                            type="button"
                            onClick={() => onEditRecord(rec)}
                            className="p-1.5 text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
                            title="Sunting"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete Record */}
                          <button
                            type="button"
                            onClick={() => onDeleteRecord(rec.id)}
                            className="p-1.5 text-rose-600 hover:text-rose-800 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 transition-all cursor-pointer"
                            title="Padam"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List View */}
          <div className="block lg:hidden p-3 space-y-2.5 bg-slate-50/50">
            {paginatedRecords.map((rec, index) => {
              const absoluteIndex = (currentPage - 1) * itemsPerPage + index + 1;
              const normalizedCat = normalizeCategory(rec.kategori);
              return (
                <div
                  key={rec.id}
                  className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-slate-500 tabular-nums">
                      #{absoluteIndex}
                    </span>
                    <span className={`font-semibold ${getCategoryTextColor(normalizedCat)}`}>
                      {normalizedCat.replace('Pelaporan ', '')}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs sm:text-sm font-semibold text-slate-900 leading-snug">
                      {rec.tajuk}
                    </h4>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500 mt-1">
                      <span className="flex items-center gap-1 tabular-nums">
                        <CalendarIcon className="w-3 h-3 text-slate-400 flex-shrink-0" />
                        <span>{rec.tarikhPelaksanaan || rec.tarikhLaporanDisediakan}</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="flex items-center gap-1">
                        <Building2 className="w-3 h-3 text-slate-400 flex-shrink-0" />
                        <span className="truncate max-w-[140px]">{rec.tempat || 'SK Morib'}</span>
                      </span>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-700 flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="flex items-center gap-1 truncate max-w-[130px] font-medium">
                      <User className="w-3 h-3 text-slate-400 flex-shrink-0" />
                      <span className="truncate">{rec.pegawaiPelaporNama || rec.daripada}</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDownloadPdf(rec)}
                        className="text-[#0f2942] hover:bg-slate-200 font-semibold text-[11px] flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-lg border border-slate-300 active:scale-95 transition-all"
                        title="Muat Turun PDF"
                      >
                        <Download className="w-3 h-3" />
                        <span>PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onPreviewRecord(rec)}
                        className="p-1.5 text-slate-600 hover:text-slate-900 bg-slate-100 border border-slate-200 rounded-lg active:scale-95 transition-all"
                        title="Pratinjau"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      {rec.pdfUrl && (
                        <a
                          href={rec.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-amber-700 bg-amber-50 border border-amber-200 rounded-lg active:scale-95 transition-all"
                          title="Buka Google Drive"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => onEditRecord(rec)}
                        className="p-1.5 text-slate-600 hover:text-slate-900 bg-slate-100 border border-slate-200 rounded-lg active:scale-95 transition-all"
                        title="Sunting"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteRecord(rec.id)}
                        className="p-1.5 text-rose-600 hover:text-rose-800 bg-rose-50 border border-rose-200 rounded-lg active:scale-95 transition-all"
                        title="Padam"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* PAGINATION BAR & PAGE SIZE SELECTOR */}
          <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
            
            {/* Info Items Count */}
            <div className="flex items-center gap-3 tabular-nums">
              <span>
                Menunjukkan <strong className="text-slate-900">{(currentPage - 1) * itemsPerPage + 1}</strong> - <strong className="text-slate-900">{Math.min(currentPage * itemsPerPage, filteredRecords.length)}</strong> daripada <strong className="text-[#0f2942]">{filteredRecords.length}</strong> rekod
              </span>

              {/* Items Per Page Selector */}
              <div className="flex items-center gap-1.5 ml-2">
                <span className="text-slate-500">Papar:</span>
                <select
                  value={itemsPerPage}
                  onChange={(e) => setItemsPerPage(Number(e.target.value))}
                  className="bg-white border border-slate-300 text-slate-800 text-xs rounded-lg px-2 py-1 outline-none cursor-pointer focus:border-[#0f2942]"
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-1.5 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
                  title="Halaman Sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((page) => {
                      return page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1;
                    })
                    .map((page, idx, arr) => {
                      const prev = arr[idx - 1];
                      const showEllipsis = prev && page - prev > 1;

                      return (
                        <React.Fragment key={page}>
                          {showEllipsis && <span className="px-1 text-slate-400">...</span>}
                          <button
                            type="button"
                            onClick={() => setCurrentPage(page)}
                            className={`px-3 py-1 rounded-lg font-bold text-xs transition-all cursor-pointer tabular-nums ${
                              currentPage === page
                                ? 'bg-[#0f2942] text-white shadow-sm'
                                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-300'
                            }`}
                          >
                            {page}
                          </button>
                        </React.Fragment>
                      );
                    })}
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1.5 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
                  title="Halaman Seterusnya"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

              </div>
            )}

          </div>
        </>
      )}

      {/* Floating Scroll To Top Button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-40 p-3 bg-[#0f2942] hover:bg-[#163a5c] text-white rounded-2xl shadow-xl transition-all cursor-pointer flex items-center gap-1.5 font-semibold text-xs border border-slate-700"
          title="Kembali ke atas"
        >
          <ArrowUp className="w-4 h-4" />
          <span className="hidden sm:inline">Ke Atas</span>
        </button>
      )}

      {/* Footer / Status Bar */}
      <div className="p-3 border-t border-slate-200 text-[11px] text-slate-500 flex justify-between items-center bg-slate-100/70">
        <span>
          {dataSource === 'apps-script'
            ? 'Data disegerakkan secara langsung melalui Google Apps Script'
            : dataSource === 'google-sheet-public'
            ? 'Data ditarik terus daripada Google Sheet (e-Minit Curai)'
            : 'Paparan mod tempatan — menunggu sambungan Google Sheet'}
        </span>
        <span className="font-medium text-slate-700">
          {dataSource === 'local' ? 'Mod Tempatan' : 'Google Sheet Aktif'}
        </span>
      </div>

    </div>
  );
};
