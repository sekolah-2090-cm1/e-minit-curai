import React from 'react';
import { RefreshCw, PlusCircle, CheckCircle2, AlertCircle, Users } from 'lucide-react';
import { SK_MORIB_LOGO_URL } from '../utils/pdfGenerator';

interface HeaderProps {
  onOpenForm: () => void;
  onOpenSettings?: () => void;
  onOpenAdminStaff?: () => void;
  webAppUrl: string;
  isSyncing: boolean;
  onSyncNow: () => void;
  lastSyncTime?: string;
  syncError?: string | null;
  dataSource?: 'apps-script' | 'google-sheet-public' | 'local';
}

export const Header: React.FC<HeaderProps> = ({
  onOpenForm,
  onOpenAdminStaff,
  webAppUrl,
  isSyncing,
  onSyncNow,
  lastSyncTime,
  syncError,
  dataSource = 'local',
}) => {
  const isConnected = Boolean(
    (webAppUrl && webAppUrl.trim().length > 0) || dataSource !== 'local'
  );
  const currentDate = new Date().toLocaleDateString('ms-MY', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200/90 text-slate-900 shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3.5">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2.5 md:gap-4">
          
          {/* Logo & School Info */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 w-full md:w-auto justify-between md:justify-start">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-slate-100 rounded-xl p-1 flex items-center justify-center border border-slate-200 flex-shrink-0">
                <img
                  src={SK_MORIB_LOGO_URL}
                  alt="Logo SK Morib"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>

              <div>
                <h1 className="text-base sm:text-xl font-bold tracking-tight text-slate-900 leading-tight whitespace-nowrap">
                  e-Minit Curai
                </h1>
                <p className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5 truncate max-w-[220px] sm:max-w-none">
                  <span className="font-medium text-slate-700">SK Morib</span>
                  <span aria-hidden="true">·</span>
                  <span>42700 Banting, Selangor</span>
                </p>
              </div>
            </div>

            {/* Quick Action Button for Mobile Header */}
            <button
              onClick={onOpenForm}
              className="md:hidden bg-[#0f2942] hover:bg-[#163a5c] text-white px-3 py-1.5 text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-sm active:scale-95 transition-all flex-shrink-0 whitespace-nowrap"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Tambah</span>
            </button>
          </div>

          {/* Controls & Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-between md:justify-end text-xs pt-1 md:pt-0 border-t md:border-t-0 border-slate-200/80">
            
            {/* Sync Status Button */}
            <button
              onClick={onSyncNow}
              className={`text-[11px] sm:text-xs px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                syncError && dataSource === 'local'
                  ? 'bg-rose-50 border-rose-200 text-rose-800 hover:bg-rose-100'
                  : isConnected
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                  : 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
              }`}
              title={
                syncError
                  ? `Ralat Sync: ${syncError}`
                  : isConnected
                  ? 'Google Sheet Tersambung (Klik untuk muat semula)'
                  : 'Sila tetapkan Google Apps Script URL dalam menu Admin'
              }
            >
              {isSyncing ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-700" />
              ) : syncError && dataSource === 'local' ? (
                <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
              ) : isConnected ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
              )}
              <span className="font-medium truncate max-w-[160px] sm:max-w-none">
                {isSyncing
                  ? 'Mengemaskini...'
                  : syncError && dataSource === 'local'
                  ? 'Ralat Sync (Cuba Lagi)'
                  : dataSource === 'google-sheet-public'
                  ? lastSyncTime
                    ? `Sheet Langsung: ${lastSyncTime}`
                    : 'Google Sheet (Bacaan)'
                  : isConnected
                  ? lastSyncTime
                    ? `Kemaskini: ${lastSyncTime}`
                    : 'Google Sheet Aktif'
                  : 'Mod Tempatan'}
              </span>
            </button>

            {/* Date Readout */}
            <div className="hidden lg:flex bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-600 items-center whitespace-nowrap shrink-0">
              <span>{currentDate}</span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Admin Urus Kakitangan & Tetapan Button */}
              {onOpenAdminStaff && (
                <button
                  onClick={onOpenAdminStaff}
                  className="bg-slate-100 hover:bg-slate-200 border border-slate-300 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold text-slate-800 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  title="Pengurusan Kakitangan & Tetapan Google Sheet (Admin Sahaja)"
                >
                  <Users className="w-3.5 h-3.5 text-slate-600" />
                  <span className="hidden sm:inline">Urus Kakitangan</span>
                  <span className="sm:hidden">Admin</span>
                </button>
              )}

              {/* Pengisian Pelaporan Button (Desktop) */}
              <button
                onClick={onOpenForm}
                className="hidden md:flex bg-[#0f2942] hover:bg-[#163a5c] text-white px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl items-center gap-2 shadow-sm transition-all transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Pengisian Pelaporan</span>
              </button>
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
