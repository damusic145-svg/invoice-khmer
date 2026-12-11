import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Columns2,
  FilePenLine,
  ImageDown,
  Loader2,
  Maximize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { getTemplateById } from '../constants/templates';
import type { InvoiceData } from '../types/invoice';
import type { UiCopy } from '../utils/i18n';
import type { ImageExportFormat } from '../utils/invoiceExport';
import {
  A4_HEIGHT_PX,
  A4_WIDTH_PX,
  calculatePreviewScale,
  type DisplayProfile,
  type PreviewFitMode,
  type WorkspaceLayoutMode,
} from '../utils/responsiveLayout';
import { InvoiceTemplateRenderer } from './templates/InvoiceTemplateRenderer';

interface LivePreviewPaneProps {
  invoice: InvoiceData;
  imageFormat: ImageExportFormat;
  onChangeImageFormat: (format: ImageExportFormat) => void;
  onSaveImage: (format?: ImageExportFormat) => void;
  isExportingImage: boolean;
  justSavedImage: boolean;
  imageExportError: string | null;
  onClearImageError: () => void;
  isSplitView: boolean;
  layoutMode: WorkspaceLayoutMode;
  onChangeLayoutMode: (mode: WorkspaceLayoutMode) => void;
  displayProfile: DisplayProfile;
  viewportWidth: number;
  viewportHeight: number;
  isFramed?: boolean;
  copy: UiCopy;
}

export function LivePreviewPane({
  invoice,
  imageFormat,
  onChangeImageFormat,
  onSaveImage,
  isExportingImage,
  justSavedImage,
  imageExportError,
  onClearImageError,
  isSplitView,
  layoutMode,
  onChangeLayoutMode,
  displayProfile,
  viewportWidth,
  viewportHeight,
  isFramed = false,
  copy,
}: LivePreviewPaneProps) {
  const isMobile = displayProfile === 'mobile';
  const showDesktopLayoutSwitch =
    displayProfile === 'windows' || displayProfile === 'ipad-landscape';
  const containerRef = useRef<HTMLDivElement | null>(null);
  const docRef = useRef<HTMLDivElement | null>(null);
  const [fitMode, setFitMode] = useState<PreviewFitMode>('fit-page');
  const [fitScale, setFitScale] = useState(0.8);
  const [manualScale, setManualScale] = useState<number | null>(null);
  const [docHeight, setDocHeight] = useState(A4_HEIGHT_PX);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const measuredWidth = el.clientWidth || viewportWidth;
      const nextFit = calculatePreviewScale({
        containerWidth: measuredWidth,
        viewportWidth,
        viewportHeight,
        fitMode,
        isSplitView,
        profileOverride: displayProfile,
      });
      setFitScale(nextFit);
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    window.addEventListener('resize', updateScale);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [fitMode, isSplitView, displayProfile, viewportWidth, viewportHeight]);

  useEffect(() => {
    const docEl = docRef.current;
    if (!docEl) return;

    const syncHeight = () => {
      const measured = Math.max(A4_HEIGHT_PX, Math.ceil(docEl.scrollHeight));
      setDocHeight(measured);
    };

    syncHeight();
    const observer = new ResizeObserver(syncHeight);
    observer.observe(docEl);
    return () => observer.disconnect();
  }, [invoice]);

  const activeScale = manualScale ?? fitScale;
  const tpl = getTemplateById(invoice.templateId);
  const tplName = invoice.language === 'km' ? tpl.nameKm : tpl.nameEn;

  const zoomOut = () => setManualScale(Math.max(0.35, Number((activeScale - 0.1).toFixed(2))));
  const zoomIn = () => setManualScale(Math.min(1.25, Number((activeScale + 0.1).toFixed(2))));
  const resetZoom = () => setManualScale(null);

  const toggleFitMode = () => {
    setManualScale(null);
    setFitMode((prev) => (prev === 'fit-page' ? 'fit-width' : 'fit-page'));
  };

  return (
    <section
      aria-label={copy.livePreviewLabel}
      className={`flex flex-col bg-[#EDF1F5] ${
        isFramed
          ? 'min-h-full'
          : isSplitView
            ? 'md:h-[calc(100dvh-56px)]'
            : 'min-h-[calc(100dvh-160px)] md:min-h-[calc(100dvh-56px)]'
      }`}
      style={
        isFramed && isSplitView
          ? { height: `${Math.max(420, viewportHeight - 108)}px` }
          : undefined
      }
    >
      {/* Preview Toolbar: Template Info, Layout Switch (lg+), Fit Mode, Save Image (PNG/JPG), and Zoom Controls */}
      <div className="px-3.5 sm:px-5 lg:px-6 py-2.5 bg-[#EDF1F5] border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[12.5px] text-slate-600 min-w-0 truncate">
          <span className="font-mono-tabular font-semibold text-slate-900">{tpl.number}</span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-slate-900 truncate">{tplName}</span>
          <span aria-hidden="true" className="hidden xl:inline">
            ·
          </span>
          <span className="hidden xl:inline text-slate-500">A4 (210 × 297 mm)</span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap">
          {/* Desktop / iPad Landscape Layout Focus Controls */}
          {showDesktopLayoutSwitch && (
            <div
              role="group"
              aria-label={copy.workspaceLayoutLabel}
              className="inline-flex items-center p-0.5 bg-slate-200/80 rounded-md"
            >
              <button
                type="button"
                onClick={() => onChangeLayoutMode('edit')}
                aria-pressed={layoutMode === 'edit'}
                title={copy.editTab}
                aria-label={copy.editTab}
                className={`p-1.5 rounded transition-colors cursor-pointer ${
                  layoutMode === 'edit'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <FilePenLine className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onChangeLayoutMode('split')}
                aria-pressed={layoutMode === 'split'}
                title={copy.splitTab}
                aria-label={copy.splitTab}
                className={`p-1.5 rounded transition-colors cursor-pointer ${
                  layoutMode === 'split'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onChangeLayoutMode('preview')}
                aria-pressed={layoutMode === 'preview'}
                title={copy.previewTab}
                aria-label={copy.previewTab}
                className={`p-1.5 rounded transition-colors cursor-pointer ${
                  layoutMode === 'preview'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Image Export Format & Button */}
          <div className="inline-flex items-center bg-white border border-slate-300 rounded-md overflow-hidden">
            <select
              aria-label={copy.imageFormatLabel}
              value={imageFormat}
              onChange={(e) => onChangeImageFormat(e.target.value as ImageExportFormat)}
              className="min-h-[34px] px-2 py-1 text-[11.5px] font-mono-tabular font-semibold text-slate-700 bg-slate-50 border-r border-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="png">PNG</option>
              <option value="jpeg">JPG</option>
            </select>
            <button
              type="button"
              onClick={() => onSaveImage(imageFormat)}
              disabled={isExportingImage}
              className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 text-[12px] font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60 disabled:cursor-wait transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isExportingImage ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : justSavedImage ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <ImageDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {isExportingImage
                  ? copy.savingImage
                  : justSavedImage
                    ? copy.savedImageFeedback
                    : copy.saveImageShort}
              </span>
            </button>
          </div>

          {/* Fit Page / Fit Width Switch (iPad & Windows) */}
          {!isMobile && (
            <button
              type="button"
              onClick={toggleFitMode}
              className="inline-flex items-center min-h-[34px] px-2.5 py-1 text-[11.5px] font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 hover:text-slate-950 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {fitMode === 'fit-page' ? copy.fitWidth : copy.fitPage}
            </button>
          )}

          {/* Zoom Controls */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={zoomOut}
              aria-label={copy.zoomOut}
              className="min-w-[34px] min-h-[34px] flex items-center justify-center text-slate-600 hover:text-slate-950 hover:bg-white rounded-md transition-colors cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" aria-hidden="true" />
            </button>
            <span className="w-10 text-center text-[12px] font-mono-tabular font-medium text-slate-700">
              {Math.round(activeScale * 100)}%
            </span>
            <button
              type="button"
              onClick={zoomIn}
              aria-label={copy.zoomIn}
              className="min-w-[34px] min-h-[34px] flex items-center justify-center text-slate-600 hover:text-slate-950 hover:bg-white rounded-md transition-colors cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" aria-hidden="true" />
            </button>
            {manualScale !== null && (
              <button
                type="button"
                onClick={resetZoom}
                aria-label={copy.zoomReset}
                className="min-w-[34px] min-h-[34px] flex items-center justify-center text-slate-600 hover:text-slate-950 hover:bg-white rounded-md transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {imageExportError && (
        <div
          role="alert"
          className="px-4 sm:px-6 py-2.5 bg-red-50 border-b border-red-200 text-[12.5px] text-red-700 flex items-center justify-between gap-3"
        >
          <span>{imageExportError}</span>
          <button
            type="button"
            onClick={onClearImageError}
            aria-label="Dismiss error"
            className="p-1.5 text-red-600 hover:text-red-900 rounded cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Centered Scaled A4 Document Canvas */}
      <div
        ref={containerRef}
        className={`custom-scrollbar flex-1 overflow-auto ${
          isMobile ? 'p-3' : 'p-5 lg:p-6'
        } flex justify-center items-start`}
      >
        <div
          style={{
            width: `${Math.round(A4_WIDTH_PX * activeScale)}px`,
            height: `${Math.round(docHeight * activeScale)}px`,
          }}
          className="relative shrink-0"
        >
          <div
            ref={docRef}
            className="origin-top-left shadow-[0_10px_30px_-10px_rgba(15,23,42,0.18)] border border-slate-200/80 bg-white"
            style={{
              width: `${A4_WIDTH_PX}px`,
              minHeight: `${A4_HEIGHT_PX}px`,
              transform: `scale(${activeScale})`,
            }}
          >
            <InvoiceTemplateRenderer invoice={invoice} />
          </div>
        </div>
      </div>
    </section>
  );
}
