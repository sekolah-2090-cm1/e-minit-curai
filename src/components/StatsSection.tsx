import React from 'react';
import { 
  BarChart3, 
  Calendar, 
  Wrench, 
  Users, 
  GraduationCap, 
  Volume2, 
  BookOpen, 
  MoreHorizontal,
  CheckCircle 
} from 'lucide-react';
import { MinitCuraiRecord, CategoryType } from '../types';

interface StatsSectionProps {
  records: MinitCuraiRecord[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
}

interface StatItem {
  key: string;
  label: string;
  count: number;
  icon: React.ElementType;
  gradient: string;
  borderColor: string;
  textColor: string;
  badgeBg: string;
}

export const StatsSection: React.FC<StatsSectionProps> = ({
  records,
  activeCategory,
  onSelectCategory,
}) => {

  const getCategoryCount = (categoryName: CategoryType) => {
    return records.filter((r) => r.kategori === categoryName).length;
  };

  const totalCount = records.length;

  const statsList = [
    {
      key: 'ALL',
      label: 'Keseluruhan',
      count: totalCount,
      borderAccent: 'border-l-4 border-l-amber-400',
      badgeClass: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
    },
    {
      key: 'Pelaporan Program',
      label: 'Program',
      count: getCategoryCount('Pelaporan Program'),
      borderAccent: 'border-l-4 border-l-blue-400',
      badgeClass: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
    },
    {
      key: 'Pelaporan Bengkel',
      label: 'Bengkel',
      count: getCategoryCount('Pelaporan Bengkel'),
      borderAccent: 'border-l-4 border-l-purple-400',
      badgeClass: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
    },
    {
      key: 'Pelaporan Mesyuarat',
      label: 'Mesyuarat',
      count: getCategoryCount('Pelaporan Mesyuarat'),
      borderAccent: 'border-l-4 border-l-green-400',
      badgeClass: 'text-green-400 bg-green-400/10 border-green-400/20',
    },
    {
      key: 'Pelaporan Seminar',
      label: 'Seminar',
      count: getCategoryCount('Pelaporan Seminar'),
      borderAccent: 'border-l-4 border-l-red-400',
      badgeClass: 'text-red-400 bg-red-400/10 border-red-400/20',
    },
    {
      key: 'Pelaporan Taklimat',
      label: 'Taklimat',
      count: getCategoryCount('Pelaporan Taklimat'),
      borderAccent: 'border-l-4 border-l-orange-400',
      badgeClass: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
    },
    {
      key: 'Pelaporan Kursus',
      label: 'Kursus',
      count: getCategoryCount('Pelaporan Kursus'),
      borderAccent: 'border-l-4 border-l-cyan-400',
      badgeClass: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
    },
    {
      key: 'Pelaporan lain-lain',
      label: 'Lain-lain',
      count: getCategoryCount('Pelaporan lain-lain'),
      borderAccent: 'border-l-4 border-l-slate-400',
      badgeClass: 'text-slate-400 bg-slate-400/10 border-slate-400/20',
    },
  ];

  return (
    <div className="space-y-3 relative z-10">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <span>Analisis Pelaporan</span>
          </h3>
          <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
            Tekan kad untuk menapis rekod.
          </p>
        </div>

        {activeCategory !== 'ALL' && (
          <button
            onClick={() => onSelectCategory('ALL')}
            className="text-xs text-amber-400 hover:text-amber-300 font-medium flex items-center gap-1 transition-all cursor-pointer"
          >
            <span>Reset Filter ({totalCount})</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-4 lg:grid-cols-8 gap-1.5 sm:gap-3">
        {statsList.map((stat) => {
          const isSelected = activeCategory === stat.key;

          return (
            <div
              key={stat.key}
              onClick={() => onSelectCategory(stat.key)}
              className={`stat-card glass-card rounded-xl sm:rounded-2xl p-2 sm:p-4 text-center cursor-pointer transition-all ${
                stat.borderAccent
              } ${
                isSelected
                  ? 'bg-white/10 ring-2 ring-amber-400 border-amber-400/80 scale-[1.02]'
                  : 'hover:bg-white/10'
              }`}
            >
              <span className="text-[9px] sm:text-[10px] uppercase tracking-wider text-slate-400 font-semibold block truncate">
                {stat.label}
              </span>
              <div className="text-sm sm:text-2xl font-bold text-white mt-0.5 sm:mt-1">
                {stat.count < 10 ? `0${stat.count}` : stat.count}
              </div>
              {isSelected && (
                <div className="mt-1">
                  <span className="inline-block px-1 py-0.2 text-[8px] sm:text-[9px] uppercase font-bold rounded bg-amber-400 text-slate-950">
                    Aktif
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
