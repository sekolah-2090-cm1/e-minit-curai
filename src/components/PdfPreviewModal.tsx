import React, { useState, useEffect } from 'react';
import { X, Download, ExternalLink, Printer, FileText, CheckCircle, Building, User, Calendar } from 'lucide-react';
import { MinitCuraiRecord } from '../types';
import { downloadMinitCuraiPdf, generateMinitCuraiPdfDoc } from '../utils/pdfGenerator';

interface PdfPreviewModalProps {
  record: MinitCuraiRecord | null;
  onClose: () => void;
}

export const PdfPreviewModal: React.FC<PdfPreviewModalProps> = ({ record, onClose }) => {
  const [pdfDataUrl, setPdfDataUrl] = useState<string | null>(null);
  const [isLoadingPdf, setIsLoadingPdf] = useState<boolean>(true);

  useEffect(() => {
    if (!record) return;
    let isMounted = true;
    const renderPdfPreview = async () => {
      try {
        setIsLoadingPdf(true);
        const doc = await generateMinitCuraiPdfDoc(record);
        const blobUri = doc.output('datauristring');
        if (isMounted) {
          setPdfDataUrl(blobUri);
        }
      } catch (err) {
        console.warn('Preview error:', err);
      } finally {
        if (isMounted) setIsLoadingPdf(false);
      }
    };

    renderPdfPreview();
    return () => {
      isMounted = false;
    };
  }, [record]);

  if (!record) return null;

  const handleDownload = () => {
    downloadMinitCuraiPdf(record);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#050a18]/90 backdrop-blur-xl flex items-center justify-center p-3 sm:p-4 md:p-6">
      <div className="relative w-full max-w-4xl glass-card border border-white/10 rounded-3xl shadow-2xl overflow-hidden my-6 flex flex-col max-h-[90vh] bg-[#050a18]">
        
        {/* Header */}
        <div className="bg-white/5 p-4 sm:p-5 border-b border-white/10 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 glass-card rounded-xl text-green-400 border border-green-400/20">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <span>Pratinjau Minit Curai</span>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-md bg-green-500/10 text-green-400 border border-green-500/20">
                  SK MORIB
                </span>
              </h3>
              <p className="text-xs text-slate-400 truncate max-w-md">
                {record.tajuk}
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

        {/* PDF Frame Preview or Loading */}
        <div className="flex-1 bg-[#050a18] p-2 sm:p-4 overflow-y-auto min-h-[400px] flex items-center justify-center">
          {isLoadingPdf ? (
            <div className="text-center p-8 space-y-3">
              <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-xs font-semibold text-slate-300">Menjana Pratinjau Minit Curai...</p>
            </div>
          ) : pdfDataUrl ? (
            <iframe
              src={pdfDataUrl}
              title="Pratinjau Minit Curai PDF"
              className="w-full h-full min-h-[500px] rounded-2xl border border-white/10 bg-white"
            />
          ) : (
            <div className="text-center p-8 text-slate-400 text-xs">
              Gagal memuatkan pratinjau. Anda masih boleh memuat turun dokumen.
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="bg-[#050a18] p-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <span className="font-semibold text-slate-200">ID: {record.id}</span>
            <span>•</span>
            <span>{record.tarikhPelaksanaan || record.tarikhLaporanDisediakan}</span>
          </div>

          <div className="flex items-center gap-3">
            {record.pdfUrl && (
              <a
                href={record.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 text-xs font-semibold glass-card text-amber-400 rounded-xl hover:bg-white/10 flex items-center gap-1.5 transition-all"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Buka Google Drive</span>
              </a>
            )}

            <button
              onClick={handleDownload}
              className="px-5 py-2 text-xs font-bold bg-amber-400 hover:bg-amber-500 text-slate-900 rounded-xl shadow-lg shadow-amber-400/20 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Muat Turun PDF</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
