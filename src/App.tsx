import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { StatsSection } from './components/StatsSection';
import { RecordTable } from './components/RecordTable';
import { ReportFormModal } from './components/ReportFormModal';
import { PdfPreviewModal } from './components/PdfPreviewModal';
import { AdminStaffModal } from './components/AdminStaffModal';

import { MinitCuraiRecord } from './types';
import { INITIAL_RECORDS } from './data/initialData';
import { fetchRecordsFromGoogleSheet } from './services/googleSheetsService';
import { formatMalayTime } from './utils/dateUtils';

const LOCAL_STORAGE_RECORDS_KEY = 'SK_MORIB_EMINIT_CURAI_RECORDS_V1';
const LOCAL_STORAGE_WEB_APP_URL_KEY = 'SK_MORIB_EMINIT_CURAI_WEB_APP_URL';
const LOCAL_STORAGE_DRIVE_FOLDER_KEY = 'SK_MORIB_EMINIT_CURAI_DRIVE_FOLDER_ID';

export default function App() {
  // Config States
  const [webAppUrl, setWebAppUrl] = useState<string>(() => {
    return localStorage.getItem(LOCAL_STORAGE_WEB_APP_URL_KEY) || '';
  });

  const [driveFolderId, setDriveFolderId] = useState<string>(() => {
    return localStorage.getItem(LOCAL_STORAGE_DRIVE_FOLDER_KEY) || '';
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
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isAdminStaffOpen, setIsAdminStaffOpen] = useState<boolean>(false);

  // Sync States
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('');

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
    setWebAppUrl(url);
    localStorage.setItem(LOCAL_STORAGE_WEB_APP_URL_KEY, url);
  };

  // Persist Drive Folder ID
  const handleSaveDriveFolderId = (folderId: string) => {
    setDriveFolderId(folderId);
    localStorage.setItem(LOCAL_STORAGE_DRIVE_FOLDER_KEY, folderId);
  };

  // Fetch / Sync with Google Sheets
  const syncWithGoogleSheets = useCallback(async () => {
    if (!webAppUrl || !webAppUrl.trim()) return;

    try {
      setIsSyncing(true);
      const remoteRecords = await fetchRecordsFromGoogleSheet(webAppUrl);
      if (Array.isArray(remoteRecords) && remoteRecords.length > 0) {
        setRecords(remoteRecords);
      }
      const now = new Date();
      setLastSyncTime(formatMalayTime(now));
    } catch (err) {
      console.warn('Sync with Google Sheet error:', err);
    } finally {
      setIsSyncing(false);
    }
  }, [webAppUrl]);

  // Auto sync on mount if webAppUrl exists
  useEffect(() => {
    if (webAppUrl && webAppUrl.trim()) {
      syncWithGoogleSheets();
    }
  }, [webAppUrl, syncWithGoogleSheets]);

  // Handle Save / Update Record
  const handleSaveRecord = (newOrUpdatedRecord: MinitCuraiRecord) => {
    setRecords((prev) => {
      const existingIndex = prev.findIndex((r) => r.id === newOrUpdatedRecord.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = newOrUpdatedRecord;
        return updated;
      } else {
        return [newOrUpdatedRecord, ...prev];
      }
    });

    const now = new Date();
    setLastSyncTime(formatMalayTime(now));
  };

  // Handle Delete Record
  const handleDeleteRecord = (id: string) => {
    if (window.confirm('Adakah anda pasti ingin memadam rekod e-Minit Curai ini?')) {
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
    <div className="min-h-screen bg-[#050a18] text-slate-100 font-sans selection:bg-amber-400 selection:text-slate-950 relative overflow-x-hidden">
      
      {/* Background Ambient Fluid Glows */}
      <div className="ambient-glow-1"></div>
      <div className="ambient-glow-2"></div>

      {/* Main Header */}
      <Header
        onOpenForm={handleOpenNewForm}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenAdminStaff={() => setIsAdminStaffOpen(true)}
        webAppUrl={webAppUrl}
        isSyncing={isSyncing}
        onSyncNow={syncWithGoogleSheets}
        lastSyncTime={lastSyncTime}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 relative z-10 space-y-4 sm:space-y-8">
        
        {/* Hero Section */}
        <HeroSection
          onOpenForm={handleOpenNewForm}
          onOpenSettings={() => setIsSettingsOpen(true)}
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
        />

      </main>

      {/* Footer Branding */}
      <footer className="border-t border-white/10 bg-[#050a18]/80 backdrop-blur-md py-5 sm:py-8 mt-8 sm:mt-16 text-center text-xs text-slate-400 relative z-10">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="font-semibold text-slate-300">
            Sistem e-Minit Curai • Sekolah Kebangsaan Morib
          </p>
          <p className="text-[11px] text-slate-500">
            42700 Banting, Selangor • Hak Cipta Terpelihara © 2026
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
        driveFolderId={driveFolderId}
        onSaveDriveFolderId={handleSaveDriveFolderId}
        onSyncTrigger={syncWithGoogleSheets}
      />

    </div>
  );
}
