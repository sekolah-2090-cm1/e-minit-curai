import React, { useState } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  Code, 
  Table, 
  Database, 
  ExternalLink, 
  RefreshCw, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle
} from 'lucide-react';
import { 
  GOOGLE_SHEET_HEADERS, 
  GOOGLE_SHEET_HEADER_STRING, 
  GOOGLE_APPS_SCRIPT_CODE 
} from '../utils/googleScriptCode';
import { fetchRecordsFromGoogleSheet } from '../services/googleSheetsService';

interface GoogleScriptGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  webAppUrl: string;
  onSaveWebAppUrl: (url: string) => void;
  driveFolderId: string;
  onSaveDriveFolderId: (id: string) => void;
  onSyncTrigger: () => void;
}

export const GoogleScriptGuideModal: React.FC<GoogleScriptGuideModalProps> = ({
  isOpen,
  onClose,
  webAppUrl,
  onSaveWebAppUrl,
  driveFolderId,
  onSaveDriveFolderId,
  onSyncTrigger,
}) => {
  const [inputUrl, setInputUrl] = useState<string>(webAppUrl);
  const [inputFolderId, setInputFolderId] = useState<string>(driveFolderId);
  const [copiedHeader, setCopiedHeader] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [testingStatus, setTestingStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [testMessage, setTestMessage] = useState<string>('');

  if (!isOpen) return null;

  const handleCopyHeader = () => {
    navigator.clipboard.writeText(GOOGLE_SHEET_HEADER_STRING);
    setCopiedHeader(true);
    setTimeout(() => setCopiedHeader(false), 2500);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleSaveConfig = () => {
    onSaveWebAppUrl(inputUrl.trim());
    onSaveDriveFolderId(inputFolderId.trim());
    onSyncTrigger();
    alert('Tetapan Google Apps Script & Drive telah disimpan!');
  };

  const handleTestConnection = async () => {
    if (!inputUrl.trim()) {
      setTestingStatus('error');
      setTestMessage('Sila masukkan Google Apps Script Web App URL terlebih dahulu.');
      return;
    }

    try {
      setTestingStatus('loading');
      setTestMessage('Menguji sambungan ke Google Apps Script...');
      const data = await fetchRecordsFromGoogleSheet(inputUrl.trim());
      setTestingStatus('success');
      setTestMessage(`Sambungan berjaya! Google Sheet mengembalikan ${data.length} rekod.`);
      onSaveWebAppUrl(inputUrl.trim());
    } catch (err: any) {
      setTestingStatus('error');
      setTestMessage('Sambungan gagal: ' + (err.message || 'Sila pastikan Web App URL dikongsi kepada "Anyone"'));
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#050a18]/90 backdrop-blur-xl flex items-center justify-center p-3 sm:p-4 md:p-6 animate-fadeIn">
      <div className="relative w-full max-w-4xl glass-card border border-white/10 rounded-3xl shadow-2xl overflow-hidden my-6 flex flex-col max-h-[90vh] bg-[#050a18]">
        
        {/* Header */}
        <div className="bg-white/5 p-5 border-b border-white/10 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 glass-card rounded-2xl text-amber-400 border border-amber-400/20">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <span>Panduan & Integrasi Google Sheet + Drive</span>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-md bg-amber-400/10 text-amber-400 border border-amber-400/20">
                  Apps Script
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Konfigurasi backend auto-sync data borang & auto-upload PDF ke Google Drive.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white glass-card rounded-xl hover:bg-white/10 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-8 space-y-8 overflow-y-auto custom-scrollbar flex-1">
          
          {/* Web App URL Config Box */}
          <div className="bg-slate-950 p-5 rounded-2xl border border-emerald-500/30 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-emerald-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Tetapan URL Web App Google Apps Script</span>
              </h4>
              <span className="text-[11px] text-slate-400 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                Penyimpanan Data Automatik
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Google Apps Script Web App URL
                </label>
                <input
                  type="url"
                  placeholder="https://script.google.com/macros/s/AKfycbx.../exec"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  className="w-full p-3 bg-slate-900 text-slate-100 placeholder-slate-500 rounded-2xl border border-slate-700 focus:border-emerald-500 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  ID Folder Google Drive (Opsional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 1A2b3C4d5E6f7G8h9I0j..."
                  value={inputFolderId}
                  onChange={(e) => setInputFolderId(e.target.value)}
                  className="w-full p-3 bg-slate-900 text-slate-100 placeholder-slate-500 rounded-2xl border border-slate-700 focus:border-emerald-500 text-xs font-mono"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Jika diisi, semua fail PDF yang dijana akan terus diisi ke dalam Folder Google Drive ini.
                </p>
              </div>

              {/* Action Buttons for URL */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={handleTestConnection}
                  disabled={testingStatus === 'loading'}
                  className="px-4 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-xl border border-amber-500/30 flex items-center gap-1.5 transition-all"
                >
                  {testingStatus === 'loading' ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                  )}
                  <span>Uji Sambungan</span>
                </button>

                <button
                  onClick={handleSaveConfig}
                  className="px-5 py-2 text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl transition-all shadow-md"
                >
                  Simpan Tetapan
                </button>
              </div>

              {/* Testing Status Message */}
              {testingStatus !== 'idle' && (
                <div
                  className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                    testingStatus === 'success'
                      ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                      : testingStatus === 'error'
                      ? 'bg-rose-950/60 border-rose-500/40 text-rose-300'
                      : 'bg-slate-900 border-slate-800 text-slate-300'
                  }`}
                >
                  {testingStatus === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  ) : testingStatus === 'error' ? (
                    <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                  ) : null}
                  <span>{testMessage}</span>
                </div>
              )}

            </div>
          </div>

          {/* CODE BLOCK 1: Google Sheet Headers */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Table className="w-4 h-4 text-emerald-400" />
                  <span>1. Header Lajur Google Sheet</span>
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Salin baris header di bawah dan tampal pada Baris 1 (Row 1) dalam Google Sheet anda.
                </p>
              </div>

              <button
                onClick={handleCopyHeader}
                className="px-3 py-1.5 text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 rounded-xl border border-emerald-500/30 flex items-center gap-1.5 transition-all active:scale-95"
              >
                {copiedHeader ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Berjaya Disalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Salin Header</span>
                  </>
                )}
              </button>
            </div>

            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 font-mono text-[11px] text-emerald-300 overflow-x-auto whitespace-pre select-all">
              {GOOGLE_SHEET_HEADER_STRING}
            </div>
          </div>

          {/* CODE BLOCK 2: Complete Google Apps Script Code */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Code className="w-4 h-4 text-amber-400" />
                  <span>2. Kod Google Apps Script (Code.gs)</span>
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Mengandungi fungsi <code className="text-amber-300 font-mono">doGet()</code> untuk mengambil data & <code className="text-amber-300 font-mono">doPost()</code> untuk simpan data + muat naik PDF ke Google Drive.
                </p>
              </div>

              <button
                onClick={handleCopyCode}
                className="px-3 py-1.5 text-xs font-semibold bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded-xl border border-amber-500/30 flex items-center gap-1.5 transition-all active:scale-95"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-amber-400" />
                    <span>Berjaya Disalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-amber-400" />
                    <span>Salin Kod Apps Script</span>
                  </>
                )}
              </button>
            </div>

            <div className="relative bg-slate-950 p-4 rounded-2xl border border-slate-800 font-mono text-[11px] text-slate-300 overflow-x-auto max-h-80 custom-scrollbar select-all">
              <pre>{GOOGLE_APPS_SCRIPT_CODE}</pre>
            </div>
          </div>

          {/* Step by Step Guide */}
          <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-emerald-400" />
              <span>Langkah-Langkah Pemasangan Google Apps Script</span>
            </h4>

            <ol className="list-decimal list-inside text-xs text-slate-300 space-y-2 leading-relaxed">
              <li>Buka Google Sheets baru dan namakan tab sebagai <code className="text-emerald-300">e-Minit Curai</code>.</li>
              <li>Tampal baris Header di Baris 1 (Row 1) Google Sheet anda.</li>
              <li>Klik menu <span className="text-amber-300 font-semibold">Extensions &gt; Apps Script</span> (Sambungan &gt; Apps Script).</li>
              <li>Padam semua kod asal dalam <code className="text-amber-300">Code.gs</code> dan tampal kod Google Apps Script di atas.</li>
              <li>Klik butang <span className="text-emerald-300 font-semibold">Deploy &gt; New deployment</span>.</li>
              <li>Pilih type: <span className="text-emerald-300 font-semibold">Web app</span>.</li>
              <li>Tetapkan Execute as: <code className="text-amber-300">Me</code> dan Who has access: <code className="text-emerald-300">Anyone</code>.</li>
              <li>Klik <span className="text-emerald-300 font-semibold">Deploy</span>, luluskan kebenaran (Authorize access), dan salin <span className="text-amber-300 font-semibold">Web App URL</span>.</li>
              <li>Tampal Web App URL tersebut dalam ruangan di atas dan klik "Simpan Tetapan".</li>
            </ol>
          </div>

        </div>

        {/* Footer */}
        <div className="bg-slate-950 p-4 border-t border-slate-800 flex justify-end flex-shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 transition-all"
          >
            Tutup Panduan
          </button>
        </div>

      </div>
    </div>
  );
};
