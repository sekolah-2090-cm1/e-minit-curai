import React from 'react';
import { MinitCuraiRecord, CategoryType } from '../types';
import { normalizeCategory } from '../services/googleSheetsService';

interface StatsSectionProps {
  records: MinitCuraiRecord[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
}

export const StatsSection: React.FC<StatsSectionProps> = ({
  records,
  activeCategory,
  onSelectCategory,
}) => {
  const getCategoryCount = (categoryName: CategoryType) => {
    return records.filter((r) => normalizeCategory(r.kategori) === categoryName).length;
  };

  const totalCount = records.length;

  const statsList = [
    {
      key: 'ALL',
      label: 'Keseluruhan',
      count: totalCount,
      dotColor: 'bg-[#0f2942]',
    },
    {
      key: 'Pelaporan Program',
      label: 'Program',
      count: getCategoryCount('Pelaporan Program'),
      dotColor: 'bg-blue-600',
    },
    {
      key: 'Pelaporan Bengkel',
      label: 'Bengkel',
      count: getCategoryCount('Pelaporan Bengkel'),
      dotColor: 'bg-violet-600',
    },
    {
      key: 'Pelaporan Mesyuarat',
      label: 'Mesyuarat',
      count: getCategoryCount('Pelaporan Mesyuarat'),
      dotColor: 'bg-emerald-600',
    },
    {
      key: 'Pelaporan Seminar',
      label: 'Seminar',
      count: getCategoryCount('Pelaporan Seminar'),
      dotColor: 'bg-rose-600',
    },
    {
      key: 'Pelaporan Taklimat',
      label: 'Taklimat',
      count: getCategoryCount('Pelaporan Taklimat'),
      dotColor: 'bg-amber-600',
    },
    {
      key: 'Pelaporan Kursus',
      label: 'Kursus',
      count: getCategoryCount('Pelaporan Kursus'),
      dotColor: 'bg-cyan-600',
    },
    {
      key: 'Pelaporan lain-lain',
      label: 'Lain-lain',
      count: getCategoryCount('Pelaporan lain-lain'),
      dotColor: 'bg-slate-500',
    },
  ];

  return (
    <div className="space-y-3 relative z-10">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900">
            Analisis Pelaporan
          </h3>
          <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5">
            Pilih kategori di bawah untuk menapis rekod.
          </p>
        </div>

        {activeCategory !== 'ALL' && (
          <button
            type="button"
            onClick={() => onSelectCategory('ALL')}
            className="text-xs text-[#0f2942] hover:text-slate-700 font-semibold transition-all cursor-pointer underline underline-offset-2"
          >
            Reset Tapisan ({totalCount})
          </button>
        )}
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-4 lg:grid-cols-8 gap-2 sm:gap-3">
        {statsList.map((stat) => {
          const isSelected = activeCategory === stat.key;

          return (
            <button
              key={stat.key}
              type="button"
              onClick={() => onSelectCategory(stat.key)}
              className={`stat-card rounded-xl sm:rounded-2xl p-2.5 sm:p-4 text-center cursor-pointer transition-all border ${
                isSelected
                  ? 'bg-[#0f2942] text-white border-[#0f2942] shadow-md'
                  : 'bg-white text-slate-900 border-slate-200 hover:border-slate-300 hover:bg-slate-50 shadow-xs'
              }`}
            >
              <span
                className={`text-[10px] sm:text-[11px] font-medium block truncate ${
                  isSelected ? 'text-slate-200' : 'text-slate-500'
                }`}
              >
                {stat.label}
              </span>
              <div
                className={`text-base sm:text-2xl font-bold mt-1 tabular-nums ${
                  isSelected ? 'text-white' : 'text-slate-900'
                }`}
              >
                {stat.count < 10 ? `0${stat.count}` : stat.count}
              </div>
              <div className="mt-1.5 flex items-center justify-center">
                <span
                  className={`h-1 w-6 rounded-full ${
                    isSelected ? 'bg-amber-400' : stat.dotColor
                  }`}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
