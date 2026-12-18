import React from 'react';
import { PlusCircle, FileText, ShieldCheck } from 'lucide-react';

interface HeroSectionProps {
  onOpenForm: () => void;
  onOpenSettings?: () => void;
  totalCount: number;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenForm,
  totalCount,
}) => {
  return (
    <section className="relative z-10 bg-gradient-to-br from-white via-[#f8fafc] to-[#e6ebf2] rounded-2xl p-5 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-5 sm:gap-8 border border-slate-300/80 shadow-sm">
      
      {/* Content Side */}
      <div className="space-y-2.5 sm:space-y-3 max-w-2xl text-center lg:text-left">
        <p className="text-[11px] sm:text-xs font-semibold text-slate-500 tracking-wide">
          Portal Pelaporan Digital · Sekolah Kebangsaan Morib
        </p>

        <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight leading-snug text-balance">
          Dashboard Pengurusan e-Minit Curai
        </h2>

        <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
          Urus dan pantau minit curai mesyuarat, kursus, bengkel, seminar, taklimat, dan program SK Morib secara tersusun dengan muat turun PDF rasmi KPM.
        </p>

        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1 sm:pt-2">
          <button
            onClick={onOpenForm}
            className="bg-[#0f2942] hover:bg-[#163a5c] text-white px-5 py-2.5 sm:py-3 rounded-xl font-semibold flex items-center gap-2 shadow-sm transition-all text-xs tracking-wide transform active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Pengisian Pelaporan Baharu</span>
          </button>
        </div>
      </div>

      {/* Stats Summary Column */}
      <div className="w-full lg:w-auto flex flex-row lg:flex-col gap-2.5 sm:gap-3.5 min-w-0 sm:min-w-[240px]">
        <div className="flex-1 bg-white/95 rounded-xl sm:rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 border border-slate-200/90">
          <div className="p-2.5 rounded-xl bg-slate-100 text-[#0f2942] border border-slate-200 flex-shrink-0">
            <FileText className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-medium">
              Jumlah Pelaporan
            </p>
            <div className="text-base sm:text-xl font-bold text-slate-900 mt-0.5 tabular-nums">
              {totalCount} <span className="text-[11px] sm:text-xs text-slate-500 font-normal">Rekod</span>
            </div>
          </div>
        </div>

        <div className="flex-1 bg-white/95 rounded-xl sm:rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 border border-slate-200/90">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex-shrink-0">
            <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-medium">
              Format Dokumen
            </p>
            <div className="text-xs sm:text-sm font-semibold text-emerald-700 mt-0.5">
              Standard Rasmi KPM
            </div>
          </div>
        </div>
      </div>

    </section>
  );
};
