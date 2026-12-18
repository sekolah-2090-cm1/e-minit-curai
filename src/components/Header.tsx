import React from 'react';
import { FileText, RefreshCw, Settings, Code, PlusCircle, CheckCircle2, AlertCircle, Users } from 'lucide-react';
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
    <header className="sticky top-0 z-40 bg-[#050a18]/85 backdrop-blur-xl border-b border-white/10 text-slate-100 shadow-xl">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3.5">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2.5 md:gap-4">
          
          {/* Logo & School Info */}
          <div className="flex items-center gap-2.5 sm:gap-4 w-full md:w-auto justify-between md:justify-start">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 sm:w-13 sm:h-13 glass-card rounded-xl sm:rounded-2xl p-1 flex items-center justify-center border-green-400/20 shadow-md flex-shrink-0">
                <img
                  src={SK_MORIB_LOGO_URL}
                  alt="Logo SK Morib"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>

              <div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <h1 className="text-base sm:text-xl lg:text-2xl font-bold tracking-tight text-white leading-tight">
                    e-Minit Curai
                  </h1>
                  <span className="px-2 py-0.5 text-[9px] sm:text-[10px] uppercase tracking-wider font-bold rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    SK MORIB
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                  <span className="font-medium">SK Morib</span>
                  <span className="text-slate-600">•</span>
                  <span className="text-slate-400 truncate max-w-[160px] sm:max-w-none">42700 Banting, Selangor</span>
                </p>
              </div>
            </div>

            {/* Quick Action Button for Mobile Header */}
            <button
              onClick={onOpenForm}
              className="md:hidden bg-amber-400 hover:bg-amber-500 text-slate-900 px-3 py-1.5 text-xs font-bold rounded-xl flex items-center gap-1 shadow-md active:scale-95 transition-all flex-shrink-0"
            >
              <PlusCircle className="w-3.5 h-3.5 text-slate-900" />
              <span>Tambah</span>
            </button>
          </div>

          {/* Controls & Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-between md:justify-end text-xs pt-1 md:pt-0 border-t md:border-t-0 border-white/5">
            
            {/* Sync Badge */}
            <button
              onClick={onSyncNow}
              className={`glass-card text-[11px] sm:text-xs px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                syncError && dataSource === 'local'
                  ? 'border-rose-500/40 text-rose-300 hover:bg-rose-500/10'
                  : isConnected
                  ? 'border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10'
                  : 'border-amber-500/30 text-amber-300 hover:bg-amber-500/10'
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
                <RefreshCw className="w-3 h-3 sm:w-3.5 sm:h-3.5 animate-spin text-emerald-400" />
              ) : syncError && dataSource === 'local' ? (
                <AlertCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-rose-400" />
              ) : isConnected ? (
                <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400" />
              ) : (
                <AlertCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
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

            {/* Date Badge */}
            <div className="hidden lg:flex glass-card rounded-xl px-3 py-1.5 text-xs font-medium text-slate-300 items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>{currentDate}</span>
            </div>

            <div className="flex items-center gap-2">
              {/* Admin Urus Kakitangan & Tetapan Button */}
              {onOpenAdminStaff && (
                <button
                  onClick={onOpenAdminStaff}
                  className="glass-card px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-medium text-amber-300 rounded-xl hover:bg-white/10 transition-all flex items-center gap-1.5 border-amber-400/20 cursor-pointer"
                  title="Pengurusan Kakitangan & Tetapan Google Sheet (Admin Sahaja)"
                >
                  <Users className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Urus Kakitangan</span>
                  <span className="sm:hidden">Admin</span>
                </button>
              )}

              {/* Pengisian Pelaporan Button (Desktop) */}
              <button
                onClick={onOpenForm}
                className="hidden md:flex bg-amber-400 hover:bg-amber-500 text-slate-900 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl items-center gap-2 shadow-lg shadow-amber-400/20 transition-all transform active:scale-95 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-slate-900" />
                <span>Pengisian Pelaporan</span>
              </button>
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
