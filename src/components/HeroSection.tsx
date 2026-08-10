import React from 'react';
import { PlusCircle, FileText, Database, ShieldCheck, Sparkles, BookOpen } from 'lucide-react';

interface HeroSectionProps {
  onOpenForm: () => void;
  onOpenSettings?: () => void;
  totalCount: number;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenForm,
  onOpenSettings,
  totalCount,
}) => {
  return (
    <section className="relative z-10 glass-card rounded-2xl p-4 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-4 sm:gap-6 border border-white/10">
      
      {/* Content Side */}
      <div className="space-y-2 sm:space-y-3 max-w-2xl text-center lg:text-left">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] sm:text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
          <span>e-Minit Curai Digital SK MORIB</span>
        </div>

        <h2 className="text-lg sm:text-2xl lg:text-3xl font-bold text-white tracking-tight leading-snug">
          Dashboard Pelaporan Digital Sekolah
        </h2>

        <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
          Urus dan pantau minit curai mesyuarat, kursus, bengkel, seminar, taklimat, & program SK Morib secara pantas dengan muat turun PDF rasmi KPM.
        </p>

        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1 sm:pt-2">
          <button
            onClick={onOpenForm}
            className="bg-amber-400 hover:bg-amber-500 text-slate-900 px-5 py-2.5 sm:py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-amber-400/20 transition-all text-xs tracking-wide transform active:scale-95 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-slate-900" />
            <span>PENGISIAN PELAPORAN BAHARU</span>
          </button>
        </div>
      </div>

      {/* Stats Summary Card */}
      <div className="w-full lg:w-auto flex flex-row lg:flex-col gap-2.5 sm:gap-4 min-w-0 sm:min-w-[240px]">
        <div className="flex-1 glass-card rounded-xl sm:rounded-2xl p-3 sm:p-4 flex items-center gap-3 border border-white/10">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex-shrink-0">
            <FileText className="w-4 h-4 sm:w-6 sm:h-6" />
          </div>
          <div>
            <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Jumlah Pelaporan
            </p>
            <div className="text-base sm:text-xl font-bold text-white mt-0.5">
              {totalCount} <span className="text-[10px] sm:text-xs text-slate-400 font-normal">Rekod</span>
            </div>
          </div>
        </div>

        <div className="flex-1 glass-card rounded-xl sm:rounded-2xl p-3 sm:p-4 flex items-center gap-3 border border-white/10">
          <div className="p-2.5 rounded-xl bg-amber-400/10 text-amber-400 border border-amber-400/20 flex-shrink-0">
            <ShieldCheck className="w-4 h-4 sm:w-6 sm:h-6" />
          </div>
          <div>
            <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Status Format
            </p>
            <div className="text-[11px] sm:text-xs font-semibold text-emerald-400 flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Standard KPM</span>
            </div>
          </div>
        </div>
      </div>

    </section>
  );
};
