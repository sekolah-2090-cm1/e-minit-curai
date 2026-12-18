import React, { useState, useEffect } from 'react';
import { X, Download, ExternalLink, FileText } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 md:p-6 animate-fadeIn">
      <div className="relative w-full max-w-4xl bg-white border border-slate-300 rounded-3xl shadow-2xl overflow-hidden my-6 flex flex-col max-h-[90vh] text-slate-900">
        
        {/* Header */}
        <div className="bg-slate-50 p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 bg-slate-200/80 rounded-xl text-[#0f2942] border border-slate-300/70 flex-shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                Pratinjau Minit Curai · SK Morib
              </h3>
              <p className="text-xs text-slate-500 truncate max-w-md">
                {record.tajuk}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition-all cursor-pointer flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PDF Frame Preview or Loading */}
        <div className="flex-1 bg-slate-100 p-2 sm:p-4 overflow-y-auto min-h-[400px] flex items-center justify-center">
          {isLoadingPdf ? (
            <div className="text-center p-8 space-y-3">
              <div className="w-10 h-10 border-4 border-[#0f2942] border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-xs font-semibold text-slate-700">Menjana Pratinjau Minit Curai...</p>
            </div>
          ) : pdfDataUrl ? (
            <iframe
              src={pdfDataUrl}
              title="Pratinjau Minit Curai PDF"
              className="w-full h-full min-h-[500px] rounded-2xl border border-slate-300 bg-white"
            />
          ) : (
            <div className="text-center p-8 text-slate-600 text-xs">
              Gagal memuatkan pratinjau. Anda masih boleh memuat turun dokumen.
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
          <div className="text-xs text-slate-600 flex items-center gap-2 tabular-nums">
            <span className="font-semibold text-slate-800">ID: {record.id}</span>
            <span aria-hidden="true">·</span>
            <span>{record.tarikhPelaksanaan || record.tarikhLaporanDisediakan}</span>
          </div>

          <div className="flex items-center gap-3">
            {record.pdfUrl && (
              <a
                href={record.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 text-xs font-semibold bg-white border border-slate-300 text-slate-800 rounded-xl hover:bg-slate-100 flex items-center gap-1.5 transition-all"
              >
                <ExternalLink className="w-4 h-4 text-amber-600" />
                <span>Buka Google Drive</span>
              </a>
            )}

            <button
              type="button"
              onClick={handleDownload}
              className="px-5 py-2 text-xs font-semibold bg-[#0f2942] hover:bg-[#163a5c] text-white rounded-xl shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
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
