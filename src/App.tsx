import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AlertTriangle, RefreshCw, X } from 'lucide-react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { StatsSection } from './components/StatsSection';
import { RecordTable } from './components/RecordTable';
import { ReportFormModal } from './components/ReportFormModal';
import { PdfPreviewModal } from './components/PdfPreviewModal';
import { AdminStaffModal } from './components/AdminStaffModal';

import { MinitCuraiRecord } from './types';
import { INITIAL_RECORDS } from './data/initialData';
import {
  DEFAULT_GOOGLE_SHEET_ID,
  extractSheetId,
  syncRecordsSmart,
} from './services/googleSheetsService';
import { formatMalayTime } from './utils/dateUtils';

const LOCAL_STORAGE_RECORDS_KEY = 'SK_MORIB_EMINIT_CURAI_RECORDS_V1';
const LOCAL_STORAGE_WEB_APP_URL_KEY = 'SK_MORIB_EMINIT_CURAI_WEB_APP_URL';
const LOCAL_STORAGE_SHEET_ID_KEY = 'SK_MORIB_EMINIT_CURAI_SHEET_ID';
const LOCAL_STORAGE_DRIVE_FOLDER_KEY = 'SK_MORIB_EMINIT_CURAI_DRIVE_FOLDER_ID';

const ENV_WEB_APP_URL = (import.meta.env.VITE_GOOGLE_SCRIPT_URL || '').trim();
const ENV_SHEET_ID =
  extractSheetId(import.meta.env.VITE_GOOGLE_SHEET_ID || '') || DEFAULT_GOOGLE_SHEET_ID;
const ENV_DRIVE_FOLDER_ID = (import.meta.env.VITE_GOOGLE_DRIVE_FOLDER_ID || '').trim();

const DEMO_RECORD_IDS = new Set(INITIAL_RECORDS.map((r) => r.id));

export default function App() {
  // Config States (localStorage overrides, falling back to Vite env vars / default Sheet ID)
  const [webAppUrl, setWebAppUrl] = useState<string>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_WEB_APP_URL_KEY);
    return (saved && saved.trim()) || ENV_WEB_APP_URL;
  });

  const [sheetId, setSheetId] = useState<string>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_SHEET_ID_KEY);
    return extractSheetId(saved || '') || ENV_SHEET_ID;
  });

  const [driveFolderId, setDriveFolderId] = useState<string>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_DRIVE_FOLDER_KEY);
    return (saved && saved.trim()) || ENV_DRIVE_FOLDER_ID;
  });

  // Records State
  const [records, setRecords] = useState<MinitCuraiRecord[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_RECORDS_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        console.warn('Failed parsing local storage records:', e);
      }
    }
    return INITIAL_RECORDS;
  });

  // UI States
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingRecord, setEditingRecord] = useState<MinitCuraiRecord | null>(null);
  const [previewRecord, setPreviewRecord] = useState<MinitCuraiRecord | null>(null);
  const [isAdminStaffOpen, setIsAdminStaffOpen] = useState<boolean>(false);

  // Sync States
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [dataSource, setDataSource] = useState<'apps-script' | 'google-sheet-public' | 'local'>('local');
  const lastSyncTimestampRef = useRef<number>(0);

  // Persist records to localStorage whenever records change
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_RECORDS_KEY, JSON.stringify(records));
    } catch (e) {
      console.warn('Could not save records to localStorage:', e);
    }
  }, [records]);

  // Persist Web App URL
  const handleSaveWebAppUrl = (url: string) => {
    const clean = url.trim();
    const effective = clean || ENV_WEB_APP_URL;
    setWebAppUrl(effective);
    if (clean) {
      localStorage.setItem(LOCAL_STORAGE_WEB_APP_URL_KEY, clean);
    } else {
      localStorage.removeItem(LOCAL_STORAGE_WEB_APP_URL_KEY);
    }
  };

  // Persist Sheet ID
  const handleSaveSheetId = (newSheetId: string) => {
    const clean = extractSheetId(newSheetId);
    const effective = clean || ENV_SHEET_ID;
    setSheetId(effective);
    if (clean) {
      localStorage.setItem(LOCAL_STORAGE_SHEET_ID_KEY, clean);
    } else {
      localStorage.removeItem(LOCAL_STORAGE_SHEET_ID_KEY);
    }
  };

  // Persist Drive Folder ID
  const handleSaveDriveFolderId = (folderId: string) => {
    const clean = folderId.trim();
    const effective = clean || ENV_DRIVE_FOLDER_ID;
    setDriveFolderId(effective);
    if (clean) {
      localStorage.setItem(LOCAL_STORAGE_DRIVE_FOLDER_KEY, clean);
    } else {
      localStorage.removeItem(LOCAL_STORAGE_DRIVE_FOLDER_KEY);
    }
  };

  // Fetch / Sync with Google Sheets (Apps Script primary, public Google Sheet GViz fallback)
  const syncWithGoogleSheets = useCallback(
    async (overrideWebAppUrl?: string, overrideSheetId?: string) => {
      const targetWebAppUrl = (
        overrideWebAppUrl !== undefined ? overrideWebAppUrl : webAppUrl
      ).trim();
      const targetSheetId = extractSheetId(
        overrideSheetId !== undefined ? overrideSheetId : sheetId
      );

      if (!targetWebAppUrl && !targetSheetId) return;

      try {
        setIsSyncing(true);
        setSyncError(null);

        const result = await syncRecordsSmart(targetWebAppUrl, targetSheetId);

        setRecords((prev) => {
          const remoteIds = new Set(result.records.map((r) => r.id));
          const pendingLocalRecords = prev.filter(
            (r) =>
              !DEMO_RECORD_IDS.has(r.id) &&
              !remoteIds.has(r.id) &&
              (r.syncStatus === 'pending' || r.syncStatus === 'error')
          );
          return [...pendingLocalRecords, ...result.records];
        });

        setDataSource(result.source);
        if (result.warning) {
          setSyncError(result.warning);
        }

        lastSyncTimestampRef.current = Date.now();
        setLastSyncTime(formatMalayTime(new Date()));
      } catch (err: any) {
        const message = err?.message || 'Gagal mengambil data daripada Google Sheet.';
        console.warn('Sync with Google Sheet error:', message);
        setSyncError(message);
      } finally {
        setIsSyncing(false);
      }
    },
    [webAppUrl, sheetId]
  );

  // Auto sync on mount and whenever webAppUrl/sheetId changes
  useEffect(() => {
    if (webAppUrl.trim() || sheetId.trim()) {
      syncWithGoogleSheets();
    }
  }, [webAppUrl, sheetId, syncWithGoogleSheets]);

  // Auto refresh when window regains focus (throttled every 15s)
  useEffect(() => {
    if (!webAppUrl.trim() && !sheetId.trim()) return;

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        const elapsed = Date.now() - lastSyncTimestampRef.current;
        if (elapsed > 15000) {
          syncWithGoogleSheets();
        }
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [webAppUrl, sheetId, syncWithGoogleSheets]);

  // Handle Save / Update Record
  const handleSaveRecord = (newOrUpdatedRecord: MinitCuraiRecord) => {
    setRecords((prev) => {
      const withoutDemo =
        webAppUrl.trim() || dataSource !== 'local'
          ? prev.filter((r) => !DEMO_RECORD_IDS.has(r.id))
          : prev;
      const existingIndex = withoutDemo.findIndex((r) => r.id === newOrUpdatedRecord.id);
      if (existingIndex > -1) {
        const updated = [...withoutDemo];
        updated[existingIndex] = newOrUpdatedRecord;
        return updated;
      } else {
        return [newOrUpdatedRecord, ...withoutDemo];
      }
    });

    setLastSyncTime(formatMalayTime(new Date()));

    // Refresh from Google Sheet after successful POST
    if ((webAppUrl.trim() || sheetId.trim()) && newOrUpdatedRecord.syncStatus === 'synced') {
      setTimeout(() => {
        syncWithGoogleSheets();
      }, 1200);
    }
  };

  // Handle Delete Record
  const handleDeleteRecord = (id: string) => {
    if (window.confirm('Adakah anda pasti ingin memadam rekod e-Minit Curai ini dari paparan tempatan?')) {
      setRecords((prev) => prev.filter((r) => r.id !== id));
    }
  };

  // Handlers for Form Modal
  const handleOpenNewForm = () => {
    setEditingRecord(null);
    setIsFormOpen(true);
  };

  const handleEditRecord = (record: MinitCuraiRecord) => {
    setEditingRecord(record);
    setIsFormOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f4f6f9] via-[#eef1f5] to-[#e4e8ef] text-slate-900 font-sans selection:bg-[#0f2942] selection:text-white relative overflow-x-hidden">
      
      {/* Subtle Metallic Silver Ambient Sheen */}
      <div className="ambient-glow-1"></div>
      <div className="ambient-glow-2"></div>

      {/* Main Header */}
      <Header
        onOpenForm={handleOpenNewForm}
        onOpenAdminStaff={() => setIsAdminStaffOpen(true)}
        webAppUrl={webAppUrl}
        isSyncing={isSyncing}
        onSyncNow={() => syncWithGoogleSheets()}
        lastSyncTime={lastSyncTime}
        syncError={syncError}
        dataSource={dataSource}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 relative z-10 space-y-4 sm:space-y-8">
        
        {/* Sync Error Diagnostic Banner */}
        {syncError && (
          <div className="p-3.5 sm:p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs shadow-sm animate-fadeIn">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-bold text-rose-800">
                  {dataSource === 'google-sheet-public'
                    ? 'Amaran Sambungan Apps Script (Data sedang dibaca terus daripada Google Sheet)'
                    : 'Gagal Mengambil Data Terkini dari Google Sheet (GET)'}
                </p>
                <p className="text-[11px] text-rose-700 leading-relaxed">
                  {syncError}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-center flex-shrink-0">
              <button
                type="button"
                onClick={() => syncWithGoogleSheets()}
                disabled={isSyncing}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-rose-100 border border-rose-300 text-rose-800 font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>Cuba Semula</span>
              </button>
              <button
                type="button"
                onClick={() => setSyncError(null)}
                className="p-1.5 rounded-xl hover:bg-rose-100 text-rose-600 cursor-pointer"
                title="Tutup amaran"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Hero Section */}
        <HeroSection
          onOpenForm={handleOpenNewForm}
          totalCount={records.length}
        />

        {/* Category Statistics Section */}
        <StatsSection
          records={records}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
        />

        {/* Record Table & Search/Filters */}
        <RecordTable
          records={records}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          onPreviewRecord={setPreviewRecord}
          onEditRecord={handleEditRecord}
          onDeleteRecord={handleDeleteRecord}
          onOpenForm={handleOpenNewForm}
          onSyncNow={() => syncWithGoogleSheets()}
          isSyncing={isSyncing}
          dataSource={dataSource}
        />

      </main>

      {/* Footer Branding */}
      <footer className="border-t border-slate-300/70 bg-white/80 backdrop-blur-md py-5 sm:py-8 mt-8 sm:mt-16 text-center text-xs text-slate-600 relative z-10">
        <div className="max-w-7xl mx-auto px-4 space-y-1.5">
          <p className="font-semibold text-slate-800">
            Sistem e-Minit Curai · Sekolah Kebangsaan Morib
          </p>
          <p className="text-[11px] text-slate-500">
            42700 Banting, Selangor · Hak Cipta Terpelihara © 2026
          </p>
        </div>
      </footer>

      {/* Report Form Modal */}
      <ReportFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSaveRecord={handleSaveRecord}
        editingRecord={editingRecord}
        webAppUrl={webAppUrl}
        driveFolderId={driveFolderId}
        onOpenAdminStaff={() => setIsAdminStaffOpen(true)}
      />

      {/* PDF Preview Modal */}
      <PdfPreviewModal
        record={previewRecord}
        onClose={() => setPreviewRecord(null)}
      />

      {/* Admin Staff & Settings Management Modal */}
      <AdminStaffModal
        isOpen={isAdminStaffOpen}
        onClose={() => setIsAdminStaffOpen(false)}
        webAppUrl={webAppUrl}
        onSaveWebAppUrl={handleSaveWebAppUrl}
        sheetId={sheetId}
        onSaveSheetId={handleSaveSheetId}
        driveFolderId={driveFolderId}
        onSaveDriveFolderId={handleSaveDriveFolderId}
        onSyncTrigger={(u, s) => syncWithGoogleSheets(u, s)}
      />

    </div>
  );
}
