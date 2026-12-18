import React, { useState, useMemo, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  Eye, 
  ExternalLink, 
  Edit3, 
  Trash2, 
  Search, 
  Filter, 
  Calendar as CalendarIcon, 
  CheckCircle2, 
  Clock, 
  Building2, 
  User,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  Layers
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
      let match = dateStr.match(/\b(20\d\d)\b/);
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
      if (window.scrollY > 300) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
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
    let result = records.filter((rec) => {
      // 1. Category filter (normalized)
      if (activeCategory !== 'ALL' && normalizeCategory(rec.kategori) !== activeCategory) {
        return false;
      }

      // 2. Year filter
      if (selectedYear !== 'ALL') {
        const dateStr = rec.tarikhPelaksanaan || rec.tarikhLaporanDisediakan || rec.timestamp || '';
        if (!dateStr.includes(selectedYear)) {
          return false;
        }
      }

      // 3. Month filter (check DD.MM.YYYY, DD/MM/YYYY, or YYYY-MM-DD)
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

      // 4. Search query filter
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

    // Sorting logic by date/timestamp with id tiebreaker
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

  const getCategoryBadgeClass = (category: CategoryType) => {
    switch (category) {
      case 'Pelaporan Program':
        return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case 'Pelaporan Bengkel':
        return 'bg-purple-500/10 text-purple-400 border border-purple-500/20';
      case 'Pelaporan Mesyuarat':
        return 'bg-green-500/10 text-green-400 border border-green-500/20';
      case 'Pelaporan Seminar':
        return 'bg-red-500/10 text-red-400 border border-red-500/20';
      case 'Pelaporan Taklimat':
        return 'bg-orange-500/10 text-orange-400 border border-orange-500/20';
      case 'Pelaporan Kursus':
        return 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border border-slate-500/20';
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="glass-card rounded-2xl flex-1 flex flex-col min-h-0 border border-white/10 relative z-10 overflow-hidden shadow-2xl">
      
      {/* Table Header & Search/Filter Controls */}
      <div className="p-4 border-b border-white/10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-white/5">
        
        {/* Title & Badge */}
        <div className="flex items-center gap-3">
          <div className="p-2 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <span>Jadual Rekod Pelaporan</span>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-md bg-green-500/10 text-green-400 border border-green-500/20">
                {filteredRecords.length} Rekod
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Gunakan penapis tahun, bulan, & carian untuk capaian pantas tanpa perlu skrol jauh.
            </p>
          </div>
        </div>

        {/* Filters & Search Bar */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          
          {/* Search Input */}
          <div className="relative flex-1 min-w-[180px] sm:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari tajuk, pegawai..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-800/80 border border-white/10 text-xs rounded-xl pl-8 pr-3 py-2 text-slate-200 placeholder-slate-500 outline-none focus:border-green-400/50 transition-all"
            />
          </div>

          {/* Year Dropdown */}
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="bg-slate-800/80 border border-white/10 text-xs rounded-xl px-3 py-2 text-slate-200 outline-none cursor-pointer focus:border-green-400/50 font-semibold"
            title="Pilih Tahun Pelaporan"
          >
            <option value="ALL" className="bg-slate-900 text-slate-200">Semua Tahun</option>
            {availableYears.map((yr) => (
              <option key={yr} value={yr} className="bg-slate-900 text-slate-200">
                Tahun {yr}
              </option>
            ))}
          </select>

          {/* Month Dropdown */}
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-slate-800/80 border border-white/10 text-xs rounded-xl px-3 py-2 text-slate-200 outline-none cursor-pointer focus:border-green-400/50"
            title="Pilih Bulan Pelaporan"
          >
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value} className="bg-slate-900 text-slate-200">
                {m.label}
              </option>
            ))}
          </select>

          {/* Category Dropdown */}
          <select
            value={activeCategory}
            onChange={(e) => onSelectCategory(e.target.value)}
            className="bg-slate-800/80 border border-white/10 text-xs rounded-xl px-3 py-2 text-slate-200 outline-none cursor-pointer focus:border-green-400/50"
            title="Pilih Kategori Pelaporan"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value} className="bg-slate-900 text-slate-200">
                {c.label}
              </option>
            ))}
          </select>

          {/* Sort By Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-slate-800/80 border border-white/10 text-xs rounded-xl px-3 py-2 text-amber-300 outline-none cursor-pointer focus:border-amber-400/50 font-medium"
            title="Susunan Rekod"
          >
            <option value="newest" className="bg-slate-900 text-slate-200">Terbaharu Dahulu</option>
            <option value="oldest" className="bg-slate-900 text-slate-200">Terlama Dahulu</option>
            <option value="title" className="bg-slate-900 text-slate-200">Susun A-Z (Tajuk)</option>
          </select>

        </div>
      </div>

      {/* Record Table Display */}
      {filteredRecords.length === 0 ? (
        <div className="text-center py-16 px-4 bg-white/5">
          <FileText className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-300">Tiada Rekod Pelaporan Dijumpai</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-4">
            Sila semak semula tapisan carian anda atau tambah pengisian pelaporan baharu.
          </p>
          <button
            onClick={onOpenForm}
            className="bg-amber-400 hover:bg-amber-500 text-slate-900 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
          >
            Pengisian Pelaporan Baharu
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-[#050a18]/90 backdrop-blur-md text-slate-400 uppercase text-[10px] tracking-widest border-b border-white/10">
                <tr>
                  <th scope="col" className="p-4 font-medium w-12 text-center">Bil</th>
                  <th scope="col" className="p-4 font-medium">Nama Program / Aktiviti</th>
                  <th scope="col" className="p-4 font-medium w-36">Tarikh Pelaksanaan</th>
                  <th scope="col" className="p-4 font-medium w-40">Kategori</th>
                  <th scope="col" className="p-4 font-medium w-44">Pegawai Pelapor</th>
                  <th scope="col" className="p-4 font-medium text-right w-48">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {paginatedRecords.map((rec, index) => {
                  const absoluteIndex = (currentPage - 1) * itemsPerPage + index + 1;
                  return (
                    <tr key={rec.id} className="hover:bg-white/5 transition-colors">
                      
                      {/* Bil */}
                      <td className="p-4 text-center font-semibold text-slate-500 text-xs">
                        {absoluteIndex}
                      </td>

                      {/* Program / Tajuk */}
                      <td className="p-4">
                        <p className="font-medium text-white text-sm leading-snug">
                          {rec.tajuk}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                          <span className="flex items-center gap-1">
                            <Building2 className="w-3 h-3 text-amber-400" />
                            {rec.tempat || 'SK Morib'}
                          </span>
                          <span>•</span>
                          <span>{rec.anjuran || 'PPD / JPN'}</span>
                        </div>
                      </td>

                      {/* Tarikh Pelaksanaan */}
                      <td className="p-4 text-slate-400 text-xs whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <CalendarIcon className="w-3.5 h-3.5 text-green-400" />
                          <span>{rec.tarikhPelaksanaan || rec.tarikhLaporanDisediakan}</span>
                        </div>
                      </td>

                      {/* Kategori Badge */}
                      <td className="p-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-md text-[11px] font-medium ${getCategoryBadgeClass(normalizeCategory(rec.kategori))}`}>
                          {normalizeCategory(rec.kategori).replace('Pelaporan ', '')}
                        </span>
                      </td>

                      {/* Pegawai Pelapor */}
                      <td className="p-4 text-xs text-slate-300">
                        <p className="font-medium flex items-center gap-1.5 text-white">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          <span>{rec.pegawaiPelaporNama || rec.daripada}</span>
                        </p>
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right whitespace-nowrap">
                        <div className="flex items-center gap-2 justify-end">
                          
                          {/* Download PDF Button */}
                          <button
                            onClick={() => handleDownloadPdf(rec)}
                            disabled={downloadingId === rec.id}
                            className="text-blue-400 hover:text-blue-300 flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 transition-all cursor-pointer"
                            title="Jana & Muat Turun PDF"
                          >
                            <Download className={`w-3.5 h-3.5 ${downloadingId === rec.id ? 'animate-bounce' : ''}`} />
                            <span>PDF</span>
                          </button>

                          {/* Preview PDF */}
                          <button
                            onClick={() => onPreviewRecord(rec)}
                            className="p-1.5 text-slate-300 hover:text-white glass-card rounded-lg hover:bg-white/10 transition-all cursor-pointer"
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
                              className="p-1.5 text-amber-400 hover:text-amber-300 glass-card rounded-lg hover:bg-white/10 transition-all"
                              title="Buka Drive"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}

                          {/* Edit Record */}
                          <button
                            onClick={() => onEditRecord(rec)}
                            className="p-1.5 text-slate-300 hover:text-white glass-card rounded-lg hover:bg-white/10 transition-all cursor-pointer"
                            title="Sunting"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete Record */}
                          <button
                            onClick={() => onDeleteRecord(rec.id)}
                            className="p-1.5 text-rose-400 hover:text-rose-300 glass-card rounded-lg hover:bg-rose-500/20 transition-all cursor-pointer"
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
          <div className="block lg:hidden p-3 space-y-2.5">
            {paginatedRecords.map((rec, index) => {
              const absoluteIndex = (currentPage - 1) * itemsPerPage + index + 1;
              return (
                <div
                  key={rec.id}
                  className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-amber-400">
                      #{absoluteIndex}
                    </span>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${getCategoryBadgeClass(normalizeCategory(rec.kategori))}`}>
                      {normalizeCategory(rec.kategori).replace('Pelaporan ', '')}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs sm:text-sm font-semibold text-white leading-snug">
                      {rec.tajuk}
                    </h4>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-400 mt-1">
                      <span className="flex items-center gap-1">
                        <CalendarIcon className="w-3 h-3 text-green-400 flex-shrink-0" />
                        <span>{rec.tarikhPelaksanaan || rec.tarikhLaporanDisediakan}</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Building2 className="w-3 h-3 text-amber-400 flex-shrink-0" />
                        <span className="truncate max-w-[120px]">{rec.tempat || 'SK Morib'}</span>
                      </span>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-300 flex items-center justify-between pt-2 border-t border-white/5">
                    <span className="flex items-center gap-1 truncate max-w-[130px]">
                      <User className="w-3 h-3 text-slate-400 flex-shrink-0" />
                      <span className="truncate">{rec.pegawaiPelaporNama || rec.daripada}</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleDownloadPdf(rec)}
                        className="text-blue-400 hover:text-blue-300 font-bold text-[11px] flex items-center gap-1 bg-blue-500/10 px-2 py-1 rounded-lg border border-blue-500/20 active:scale-95 transition-all"
                        title="Muat Turun PDF"
                      >
                        <Download className="w-3 h-3" />
                        <span>PDF</span>
                      </button>
                      <button
                        onClick={() => onPreviewRecord(rec)}
                        className="p-1 text-slate-300 hover:text-white bg-white/5 rounded-lg p-1.5 active:scale-95 transition-all"
                        title="Pratinjau"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onEditRecord(rec)}
                        className="p-1 text-slate-300 hover:text-white bg-white/5 rounded-lg p-1.5 active:scale-95 transition-all"
                        title="Sunting"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteRecord(rec.id)}
                        className="p-1 text-rose-400 hover:text-rose-300 bg-rose-500/10 rounded-lg p-1.5 active:scale-95 transition-all"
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
          <div className="p-4 border-t border-white/10 bg-slate-950/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-300">
            
            {/* Info Items Count */}
            <div className="flex items-center gap-3">
              <span>
                Menunjukkan <strong className="text-white">{(currentPage - 1) * itemsPerPage + 1}</strong> - <strong className="text-white">{Math.min(currentPage * itemsPerPage, filteredRecords.length)}</strong> daripada <strong className="text-emerald-400">{filteredRecords.length}</strong> rekod
              </span>

              {/* Items Per Page Selector */}
              <div className="flex items-center gap-1.5 ml-2">
                <span className="text-slate-400">Papar:</span>
                <select
                  value={itemsPerPage}
                  onChange={(e) => setItemsPerPage(Number(e.target.value))}
                  className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg px-2 py-1 outline-none cursor-pointer focus:border-amber-400"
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
                
                {/* Previous Button */}
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-1.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
                  title="Halaman Sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {/* Page Number Buttons */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((page) => {
                      // Display first page, last page, and pages around current page
                      return page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1;
                    })
                    .map((page, idx, arr) => {
                      const prev = arr[idx - 1];
                      const showEllipsis = prev && page - prev > 1;

                      return (
                        <React.Fragment key={page}>
                          {showEllipsis && <span className="px-1 text-slate-500">...</span>}
                          <button
                            type="button"
                            onClick={() => setCurrentPage(page)}
                            className={`px-3 py-1 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                              currentPage === page
                                ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-700'
                            }`}
                          >
                            {page}
                          </button>
                        </React.Fragment>
                      );
                    })}
                </div>

                {/* Next Button */}
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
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
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-40 p-3 bg-amber-400 hover:bg-amber-500 text-slate-950 rounded-2xl shadow-2xl transition-all animate-bounce cursor-pointer flex items-center gap-1 font-bold text-xs"
          title="Kembali ke atas"
        >
          <ArrowUp className="w-4 h-4" />
          <span className="hidden sm:inline">Ke Atas</span>
        </button>
      )}

      {/* Footer / Status Bar */}
      <div className="p-3 border-t border-white/10 text-[10px] text-slate-400 flex justify-between items-center bg-black/20">
        <span>Data dikemaskini secara langsung melalui Google Sheets</span>
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
          <span>Sistem Aktif</span>
        </div>
      </div>

    </div>
  );
};

