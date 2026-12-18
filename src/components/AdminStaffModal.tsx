import React, { useState, useEffect } from 'react';
import {
  X,
  UserPlus,
  Trash2,
  Lock,
  ShieldCheck,
  Search,
  RefreshCw,
  Users,
  CheckCircle,
  AlertCircle,
  Key,
  Database,
  Table,
  Code,
  Copy,
  Check,
  Sparkles,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';
import {
  getStoredStaffList,
  addStaffMember,
  removeStaffMember,
  resetStaffListToDefault,
  verifyAdminPin,
  updateAdminPin
} from '../utils/staffStorage';
import {
  GOOGLE_SHEET_HEADER_STRING,
  GOOGLE_APPS_SCRIPT_CODE
} from '../utils/googleScriptCode';
import {
  DEFAULT_GOOGLE_SHEET_ID,
  extractSheetId,
  syncRecordsSmart,
} from '../services/googleSheetsService';

interface AdminStaffModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStaffListChange?: (updatedList: string[]) => void;
  webAppUrl?: string;
  onSaveWebAppUrl?: (url: string) => void;
  sheetId?: string;
  onSaveSheetId?: (sheetId: string) => void;
  driveFolderId?: string;
  onSaveDriveFolderId?: (id: string) => void;
  onSyncTrigger?: (overrideWebAppUrl?: string, overrideSheetId?: string) => void;
}

export const AdminStaffModal: React.FC<AdminStaffModalProps> = ({
  isOpen,
  onClose,
  onStaffListChange,
  webAppUrl = '',
  onSaveWebAppUrl,
  sheetId = DEFAULT_GOOGLE_SHEET_ID,
  onSaveSheetId,
  driveFolderId = '',
  onSaveDriveFolderId,
  onSyncTrigger,
}) => {
  const [activeTab, setActiveTab] = useState<'staff' | 'googlesheet'>('staff');
  const [pinInput, setPinInput] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinError, setPinError] = useState('');
  
  const [staffList, setStaffList] = useState<string[]>(() => getStoredStaffList());
  const [newStaffName, setNewStaffName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [isChangingPin, setIsChangingPin] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [confirmDeleteName, setConfirmDeleteName] = useState<string | null>(null);
  const [confirmResetDefault, setConfirmResetDefault] = useState(false);
  const [recentlyAddedName, setRecentlyAddedName] = useState<string | null>(null);

  // Google Sheet Config States
  const [inputUrl, setInputUrl] = useState<string>(webAppUrl);
  const [inputSheetId, setInputSheetId] = useState<string>(sheetId);
  const [inputFolderId, setInputFolderId] = useState<string>(driveFolderId);
  const [copiedHeader, setCopiedHeader] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [testingStatus, setTestingStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [testMessage, setTestMessage] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setInputUrl(webAppUrl);
      setInputSheetId(sheetId);
      setInputFolderId(driveFolderId);
      setStaffList(getStoredStaffList());
      setConfirmDeleteName(null);
      setConfirmResetDefault(false);
    }
  }, [isOpen, webAppUrl, sheetId, driveFolderId]);

  if (!isOpen) return null;

  const showToast = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 3500);
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyAdminPin(pinInput)) {
      setIsAuthenticated(true);
      setPinError('');
      setStaffList(getStoredStaffList());
    } else {
      setPinError('PIN Admin tidak sah. PIN Laluan Asal: 1234');
    }
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newStaffName.trim().toUpperCase();
    if (!name) {
      showToast('error', 'Sila masukkan nama kakitangan.');
      return;
    }

    if (staffList.some((s) => s.trim().toUpperCase() === name)) {
      showToast('error', 'Nama kakitangan ini sudah wujud dalam senarai.');
      return;
    }

    const updated = addStaffMember(name);
    setStaffList(updated);
    setNewStaffName('');
    setSearchQuery('');
    setConfirmDeleteName(null);
    setRecentlyAddedName(name);
    setTimeout(() => setRecentlyAddedName(null), 4000);
    showToast('success', `Berjaya menambah ${name}`);
    if (onStaffListChange) onStaffListChange(updated);
  };

  const handleConfirmDeleteStaff = (name: string) => {
    const updated = removeStaffMember(name);
    setStaffList(updated);
    setConfirmDeleteName(null);
    showToast('success', `Berjaya membuang ${name}`);
    if (onStaffListChange) onStaffListChange(updated);
  };

  const handleConfirmResetDefault = () => {
    const updated = resetStaffListToDefault();
    setStaffList(updated);
    setConfirmResetDefault(false);
    setConfirmDeleteName(null);
    setSearchQuery('');
    showToast('success', `Senarai kakitangan dikembalikan ke senarai asal (${updated.length} orang).`);
    if (onStaffListChange) onStaffListChange(updated);
  };

  const handleChangePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.trim().length < 4) {
      showToast('error', 'PIN mestilah sekurang-kurangnya 4 digit/aksara.');
      return;
    }
    updateAdminPin(newPin);
    setIsChangingPin(false);
    setNewPin('');
    showToast('success', 'PIN Admin berjaya dikemaskini.');
  };

  // Google Sheet Configuration Handlers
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
    const url = inputUrl.trim();
    const cleanSheetId = extractSheetId(inputSheetId) || DEFAULT_GOOGLE_SHEET_ID;
    if (url.includes('docs.google.com/spreadsheets')) {
      showToast('error', 'Gagal: Sila gunakan Google Apps Script Web App URL (script.google.com), bukan URL Google Sheet.');
      setTestingStatus('error');
      setTestMessage('URL yang anda masukkan ialah pautan Google Sheet (docs.google.com). Sila gunakan Web App URL bermula dengan https://script.google.com/macros/s/.../exec');
      return;
    }
    if (onSaveWebAppUrl) onSaveWebAppUrl(url);
    if (onSaveSheetId) onSaveSheetId(cleanSheetId);
    if (onSaveDriveFolderId) onSaveDriveFolderId(inputFolderId.trim());
    if (onSyncTrigger) onSyncTrigger(url, cleanSheetId);
    showToast('success', 'Tetapan Google Sheet & Apps Script telah disimpan dan sedang disegerakkan!');
  };

  const handleTestConnection = async () => {
    const cleanUrl = inputUrl.trim();
    const cleanSheetId = extractSheetId(inputSheetId) || DEFAULT_GOOGLE_SHEET_ID;

    if (!cleanUrl && !cleanSheetId) {
      setTestingStatus('error');
      setTestMessage('Sila masukkan Google Apps Script Web App URL atau ID Google Sheet terlebih dahulu.');
      return;
    }

    try {
      setTestingStatus('loading');
      setTestMessage('Menguji sambungan & menarik data daripada Google Sheet...');
      const result = await syncRecordsSmart(cleanUrl, cleanSheetId);
      setTestingStatus('success');
      const sourceLabel =
        result.source === 'apps-script'
          ? 'Google Apps Script'
          : 'Bacaan Terus Google Sheet';
      setTestMessage(
        `Sambungan berjaya (${sourceLabel})! Sebanyak ${result.records.length} rekod ditemui.${
          result.warning ? ` Nota: ${result.warning}` : ''
        }`
      );
      if (onSaveWebAppUrl && cleanUrl) onSaveWebAppUrl(cleanUrl);
      if (onSaveSheetId && cleanSheetId) onSaveSheetId(cleanSheetId);
      if (onSyncTrigger) onSyncTrigger(cleanUrl, cleanSheetId);
    } catch (err: any) {
      setTestingStatus('error');
      setTestMessage('Sambungan gagal: ' + (err.message || 'Sila pastikan Web App URL dikongsi kepada "Anyone"'));
    }
  };

  const filteredStaff = staffList.filter((s) =>
    s.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-[#050a18]/90 backdrop-blur-xl flex items-center justify-center p-3 sm:p-4 md:p-6 animate-fadeIn">
      <div className="relative w-full max-w-4xl glass-card border border-white/10 rounded-3xl shadow-2xl overflow-hidden my-6 bg-[#050a18] text-slate-100 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-white/5 p-5 border-b border-white/10 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 glass-card rounded-2xl text-amber-400 border border-amber-400/20">
              <ShieldCheck className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <span>Panel Kawalan Pentadbir (Admin)</span>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-md bg-amber-400/10 text-amber-400 border border-amber-400/20">
                  SK MORIB
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {isAuthenticated
                  ? 'Pengurusan kakitangan dan tetapan integrasi Google Sheet + Apps Script'
                  : 'Sila masukkan PIN Admin untuk mengakses kawalan pentadbir'}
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

        {/* Feedback Alert */}
        {feedback && (
          <div
            className={`p-3 text-xs flex items-center gap-2 font-medium border-b flex-shrink-0 ${
              feedback.type === 'success'
                ? 'bg-green-500/10 text-green-300 border-green-500/20'
                : 'bg-rose-500/10 text-rose-300 border-rose-500/20'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle className="w-4 h-4 text-green-400" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {!isAuthenticated ? (
          /* PIN LOGIN FORM */
          <div className="p-6 sm:p-10 max-w-md mx-auto text-center space-y-6 my-auto">
            <div className="w-16 h-16 bg-amber-400/10 border border-amber-400/20 rounded-2xl flex items-center justify-center mx-auto text-amber-400">
              <Lock className="w-8 h-8" />
            </div>

            <div>
              <h4 className="text-base font-semibold text-white">Laluan Keselamatan Admin</h4>
              <p className="text-xs text-slate-400 mt-1">
                Sila masukkan PIN Admin untuk mengakses pengurusan kakitangan dan tetapan backend Google Sheet SK Morib.
              </p>
              <p className="text-[11px] text-amber-400/80 bg-amber-400/5 p-2 rounded-lg border border-amber-400/10 mt-2">
                PIN Asal (Default): <span className="font-mono font-bold text-amber-300">1234</span>
              </p>
            </div>

            <form onSubmit={handlePinSubmit} className="space-y-4">
              <div className="relative">
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Masukkan PIN Admin (e.g. 1234)"
                  className="w-full text-center tracking-widest text-lg p-3 bg-slate-900 border border-white/10 rounded-xl text-white outline-none focus:border-amber-400 transition-all placeholder:text-slate-600 placeholder:tracking-normal placeholder:text-xs"
                  autoFocus
                />
              </div>

              {pinError && (
                <p className="text-xs text-rose-400 font-medium">{pinError}</p>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold text-xs rounded-xl shadow-lg shadow-amber-400/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-slate-900" />
                <span>Log Masuk Admin</span>
              </button>
            </form>
          </div>
        ) : (
          /* ADMIN DASHBOARD WITH TABS */
          <div className="flex flex-col flex-1 overflow-hidden">
            
            {/* Tab Navigation */}
            <div className="bg-slate-950/60 border-b border-white/10 px-4 sm:px-6 flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => setActiveTab('staff')}
                className={`py-3 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'staff'
                    ? 'border-amber-400 text-amber-400 bg-amber-400/5'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Pengurusan Kakitangan ({staffList.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('googlesheet')}
                className={`py-3 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'googlesheet'
                    ? 'border-amber-400 text-amber-400 bg-amber-400/5'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Database className="w-4 h-4" />
                <span>Tetapan & Kod Google Sheet</span>
              </button>
            </div>

            {/* TAB 1: Pengurusan Kakitangan */}
            {activeTab === 'staff' && (
              <div className="p-4 sm:p-6 space-y-6 overflow-y-auto custom-scrollbar flex-1">
                
                {/* Top Bar: Add New Staff Form */}
                <form onSubmit={handleAddStaff} className="glass-card p-4 rounded-2xl border border-white/10 bg-white/5 space-y-3">
                  <label className="block text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                    <UserPlus className="w-4 h-4 text-amber-400" />
                    <span>Tambah Kakitangan Baharu</span>
                  </label>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={newStaffName}
                      onChange={(e) => setNewStaffName(e.target.value)}
                      placeholder="Taip nama penuh (contoh: PN. NUR SYAFIQAH BT AHMAD)..."
                      className="flex-1 p-2.5 bg-slate-900 border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400 uppercase"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-green-500 hover:bg-green-600 text-slate-950 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-md cursor-pointer transition-all"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>+ Tambah</span>
                    </button>
                  </div>
                </form>

                {/* Change PIN Accordion / Section */}
                {isChangingPin ? (
                  <form onSubmit={handleChangePin} className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl space-y-2">
                    <label className="text-xs font-medium text-amber-300 flex items-center gap-1">
                      <Key className="w-3.5 h-3.5" />
                      <span>Tukar PIN Admin Baharu</span>
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newPin}
                        onChange={(e) => setNewPin(e.target.value)}
                        placeholder="Masukkan PIN Baharu..."
                        className="flex-1 p-2 bg-slate-900 border border-white/10 rounded-lg text-xs text-white outline-none focus:border-amber-400"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1.5 bg-amber-400 text-slate-900 text-xs font-bold rounded-lg cursor-pointer"
                      >
                        Simpan PIN
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsChangingPin(false)}
                        className="px-3 py-1.5 bg-slate-800 text-slate-300 text-xs rounded-lg cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  </form>
                ) : null}

                {/* List Controls Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-white">
                      Senarai Kakitangan ({filteredStaff.length} daripada {staffList.length})
                    </span>
                    {!isChangingPin && (
                      <button
                        onClick={() => setIsChangingPin(true)}
                        className="text-[11px] text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Key className="w-3 h-3" />
                        <span>Tukar PIN</span>
                      </button>
                    )}
                  </div>

                  {/* Search input & Reset button */}
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-48">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari nama kakitangan..."
                        className="w-full bg-slate-900 border border-white/10 text-xs rounded-lg pl-7 pr-3 py-1.5 text-slate-200 outline-none focus:border-amber-400"
                      />
                    </div>

                    {confirmResetDefault ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleConfirmResetDefault}
                          className="px-2.5 py-1.5 bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-[11px] rounded-lg cursor-pointer transition-all"
                        >
                          Sahkan Reset
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmResetDefault(false)}
                          className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] rounded-lg border border-white/10 cursor-pointer transition-all"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmResetDefault(true)}
                        className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] rounded-lg border border-white/10 flex items-center gap-1 cursor-pointer transition-all"
                        title="Kembalikan ke senarai kakitangan asal"
                      >
                        <RefreshCw className="w-3 h-3 text-slate-400" />
                        <span className="hidden sm:inline">Set Asal</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Staff List Display */}
                <div className="border border-white/10 rounded-2xl overflow-hidden bg-white/5 divide-y divide-white/5">
                  {filteredStaff.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-xs">
                      {searchQuery.trim()
                        ? `Tiada kakitangan dijumpai bagi carian "${searchQuery}".`
                        : 'Senarai kakitangan kosong. Sila tambah kakitangan baharu di atas atau tekan "Set Asal".'}
                    </div>
                  ) : (
                    filteredStaff.map((staffName, index) => {
                      const isConfirmingThis = confirmDeleteName === staffName;
                      const isRecentlyAdded = recentlyAddedName === staffName;

                      return (
                        <div
                          key={staffName}
                          className={`p-3 sm:px-4 flex items-center justify-between gap-2 transition-all group ${
                            isRecentlyAdded ? 'bg-emerald-500/10' : 'hover:bg-white/5'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="text-xs font-mono text-slate-500 w-6 text-right flex-shrink-0">
                              {index + 1}.
                            </span>
                            <span className="text-xs font-medium text-slate-100 group-hover:text-amber-300 transition-colors truncate">
                              {staffName}
                            </span>
                            {isRecentlyAdded && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex-shrink-0">
                                Baharu
                              </span>
                            )}
                          </div>

                          {isConfirmingThis ? (
                            <div className="flex items-center gap-1.5 flex-shrink-0">
                              <button
                                type="button"
                                onClick={() => handleConfirmDeleteStaff(staffName)}
                                className="px-2.5 py-1 bg-rose-500 hover:bg-rose-600 text-white rounded-lg text-[11px] font-bold cursor-pointer transition-all"
                              >
                                Sahkan Buang
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteName(null)}
                                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[11px] font-medium cursor-pointer transition-all"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteName(staffName)}
                              className="p-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition-all cursor-pointer flex items-center gap-1 text-[11px] font-medium flex-shrink-0"
                              title={`Buang ${staffName}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Buang</span>
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: Tetapan & Kod Google Sheet */}
            {activeTab === 'googlesheet' && (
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
                        className={`w-full p-3 bg-slate-900 text-slate-100 placeholder-slate-500 rounded-2xl border text-xs font-mono transition-all ${
                          inputUrl.includes('docs.google.com/spreadsheets')
                            ? 'border-rose-500 focus:border-rose-400'
                            : 'border-slate-700 focus:border-emerald-500'
                        }`}
                      />

                      {inputUrl.trim().includes('docs.google.com/spreadsheets') && (
                        <div className="mt-3 p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-xs space-y-2 text-rose-200">
                          <div className="flex items-center gap-2 font-bold text-rose-300">
                            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                            <span>Perhatian: URL Google Sheet Dikesan!</span>
                          </div>
                          <p className="text-[11px] leading-relaxed text-slate-300">
                            URL yang dimasukkan (<code className="bg-slate-900 px-1 py-0.5 rounded text-rose-300 font-mono text-[10px] break-all">{inputUrl.trim()}</code>) ialah <strong>pautan Google Sheet</strong>. Pautan ini tidak boleh menerima data laporan secara terus daripada sistem.
                          </p>
                          <div className="bg-slate-950 p-3 rounded-xl border border-rose-500/20 text-slate-300 space-y-1.5 text-[11px]">
                            <p className="font-semibold text-amber-300">Sila dapatkan Web App URL dari Google Apps Script:</p>
                            <ol className="list-decimal list-inside space-y-1 text-slate-300">
                              <li>Buka Google Sheet anda (<code className="text-emerald-400 font-mono text-[10px]">ID: 1lKDESoelNOE1...</code>).</li>
                              <li>Klik menu <strong>Extensions &gt; Apps Script</strong> (Sambungan &gt; Apps Script).</li>
                              <li>Padam kod sedia ada dan <strong>tampal Kod Apps Script</strong> yang telah disediakan di bawah.</li>
                              <li>Klik <strong>Deploy &gt; New deployment</strong> &gt; Pilih <strong>Web app</strong>:
                                <ul className="list-disc list-inside ml-4 text-emerald-300">
                                  <li>Execute as: <strong>Me</strong></li>
                                  <li>Who has access: <strong>Anyone</strong> (Penting!)</li>
                                </ul>
                              </li>
                              <li>Klik <strong>Deploy</strong>, benarkan akses, dan salin <strong>Web App URL</strong> (bermula dengan <code className="text-emerald-300 font-mono text-[10px]">https://script.google.com/macros/s/.../exec</code>).</li>
                              <li>Tampal Web App URL tersebut dalam ruangan di atas.</li>
                            </ol>
                          </div>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        ID Google Sheet (Untuk Bacaan Data Terus / Sandaran)
                      </label>
                      <input
                        type="text"
                        placeholder={DEFAULT_GOOGLE_SHEET_ID}
                        value={inputSheetId}
                        onChange={(e) => setInputSheetId(e.target.value)}
                        className="w-full p-3 bg-slate-900 text-slate-100 placeholder-slate-500 rounded-2xl border border-slate-700 focus:border-emerald-500 text-xs font-mono"
                      />
                      <p className="text-[11px] text-slate-500 mt-1">
                        Digunakan untuk menarik data paparan secara automatik jika Web App URL belum ditetapkan (pastikan Google Sheet dikongsi sebagai &quot;Anyone with the link: Viewer&quot;).
                      </p>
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
                        Jika diisi, semua fail PDF yang dijana akan terus disimpan ke dalam Folder Google Drive ini.
                      </p>
                    </div>

                    {/* Action Buttons for URL */}
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={handleTestConnection}
                        disabled={testingStatus === 'loading'}
                        className="px-4 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-xl border border-amber-500/30 flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        {testingStatus === 'loading' ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
                        ) : (
                          <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                        )}
                        <span>Uji Sambungan</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleSaveConfig}
                        className="px-5 py-2 text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl transition-all shadow-md cursor-pointer"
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
                      type="button"
                      onClick={handleCopyHeader}
                      className="px-3 py-1.5 text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 rounded-xl border border-emerald-500/30 flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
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
                      type="button"
                      onClick={handleCopyCode}
                      className="px-3 py-1.5 text-xs font-semibold bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded-xl border border-amber-500/30 flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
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
                    <li>Buka Google Sheets anda dan pastikan tab bernama <code className="text-emerald-300">e-Minit Curai</code>.</li>
                    <li>Tampal baris Header di Baris 1 (Row 1) Google Sheet anda.</li>
                    <li>Klik menu <span className="text-amber-300 font-semibold">Extensions &gt; Apps Script</span> (Sambungan &gt; Apps Script).</li>
                    <li>Padam semua kod asal dalam <code className="text-amber-300">Code.gs</code> dan tampal kod Google Apps Script terkini di atas.</li>
                    <li>Klik butang <span className="text-emerald-300 font-semibold">Deploy &gt; New deployment</span> (atau jika mengemaskini kod sedia ada: <span className="text-amber-300 font-semibold">Deploy &gt; Manage deployments &gt; Edit &gt; Version: New version &gt; Deploy</span>).</li>
                    <li>Pilih type: <span className="text-emerald-300 font-semibold">Web app</span>, Execute as: <code className="text-amber-300">Me</code>, dan Who has access: <code className="text-emerald-300">Anyone</code>.</li>
                    <li>Klik <span className="text-emerald-300 font-semibold">Deploy</span>, luluskan kebenaran (Authorize access), dan salin <span className="text-amber-300 font-semibold">Web App URL</span> (<code className="text-emerald-300">.../exec</code>).</li>
                    <li>Tampal Web App URL tersebut dalam ruangan di atas dan klik &quot;Uji Sambungan&quot; diikuti &quot;Simpan Tetapan&quot;.</li>
                  </ol>

                  <div className="mt-3 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-200 space-y-1 leading-relaxed">
                    <p className="font-bold text-amber-300">Nota Penting Untuk Paparan Vercel &amp; Semua Peranti Guru:</p>
                    <p>
                      Tetapan yang disimpan di sini hanya tersimpan dalam pelayar (browser) peranti ini. Untuk membolehkan semua guru &amp; paparan Vercel menarik data Google Sheet secara automatik tanpa perlu memasukkan URL pada setiap telefon/komputer, tambahkan pembolehubah <code className="bg-slate-900 px-1.5 py-0.5 rounded text-emerald-300 font-mono">VITE_GOOGLE_SCRIPT_URL</code> dalam <strong>Vercel Project Settings &gt; Environment Variables</strong> dengan nilai Web App URL anda, kemudian <strong>Redeploy</strong>.
                    </p>
                  </div>
                </div>

              </div>
            )}

          </div>
        )}

        {/* Footer */}
        <div className="bg-[#050a18] p-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400 flex-shrink-0">
          <span>Sistem Pengurusan e-Minit Curai SK Morib</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-all cursor-pointer text-xs font-medium"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
