import { useEffect, useRef, useState } from 'react';
import { Columns2, Eye, FilePenLine, Monitor, Smartphone, Tablet } from 'lucide-react';
import { InvoiceForm } from './components/InvoiceForm';
import { LivePreviewPane } from './components/LivePreviewPane';
import { SavedInvoicesView } from './components/SavedInvoicesView';
import { TemplateGallery } from './components/TemplateGallery';
import { InvoiceTemplateRenderer } from './components/templates/InvoiceTemplateRenderer';
import { MobileBottomNav, TopBar } from './components/TopBar';
import { getTemplateById } from './constants/templates';
import type {
  ActiveView,
  CurrencyCode,
  InvoiceData,
  TemplateId,
  ValidationErrors,
} from './types/invoice';
import {
  getDefaultRateForPair,
  isValidExchangeRate,
  loadCustomExchangeRates,
  persistCustomExchangeRates,
  resolveSecondaryCurrency,
  setCustomDefaultRate,
  type CustomExchangeRatesMap,
} from './utils/exchangeRate';
import { getCopy } from './utils/i18n';
import { resolveImageSizes } from './utils/imageUtils';
import {
  buildInvoiceImageFilename,
  exportElementAsImage,
  type ImageExportFormat,
} from './utils/invoiceExport';
import {
  createBlankInvoice,
  generateNextInvoiceNumber,
  hasValidationErrors,
  validateInvoice,
} from './utils/invoiceMath';
import {
  deleteInvoiceById,
  duplicateInvoice,
  loadSavedInvoices,
  persistSavedInvoices,
  upsertInvoice,
} from './utils/invoiceStorage';
import {
  resolveActiveDisplayProfile,
  resolveEffectiveWorkspaceLayout,
  resolveSimulatedViewport,
  type DeviceDisplayMode,
  type WorkspaceLayoutMode,
} from './utils/responsiveLayout';

function waitForPaint(): Promise<void> {
  return new Promise((resolve) => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => resolve());
    });
  });
}

function getViewportSize() {
  if (typeof window === 'undefined') {
    return { width: 1440, height: 900 };
  }
  return { width: window.innerWidth, height: window.innerHeight };
}

export default function App() {
  const [customRates, setCustomRates] = useState<CustomExchangeRatesMap>(() =>
    loadCustomExchangeRates()
  );
  const [savedInvoices, setSavedInvoices] = useState<InvoiceData[]>(() => loadSavedInvoices());
  const [activeInvoice, setActiveInvoice] = useState<InvoiceData>(() => {
    const initial = loadSavedInvoices();
    if (initial.length > 0) {
      return initial[0];
    }
    const defaultUsdKhr = getDefaultRateForPair('USD', 'KHR', loadCustomExchangeRates());
    return createBlankInvoice(generateNextInvoiceNumber([]), 'km', defaultUsdKhr);
  });

  const [viewport, setViewport] = useState(getViewportSize);
  const [displayMode, setDisplayMode] = useState<DeviceDisplayMode>('auto');
  const [activeView, setActiveView] = useState<ActiveView>('editor');
  const [requestedLayout, setRequestedLayout] = useState<WorkspaceLayoutMode | 'auto'>('auto');
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [justSaved, setJustSaved] = useState(false);

  const [imageFormat, setImageFormat] = useState<ImageExportFormat>('png');
  const [isExportingImage, setIsExportingImage] = useState(false);
  const [justSavedImage, setJustSavedImage] = useState(false);
  const [imageExportError, setImageExportError] = useState<string | null>(null);
  const [exportTargetInvoice, setExportTargetInvoice] = useState<InvoiceData | null>(null);
  const exportDocRef = useRef<HTMLDivElement | null>(null);

  const copy = getCopy(activeInvoice.language);
  const displayProfile = resolveActiveDisplayProfile(displayMode, viewport.width, viewport.height);
  const simulatedViewport = resolveSimulatedViewport(displayMode, viewport.width, viewport.height);
  const effectiveLayout = resolveEffectiveWorkspaceLayout(
    requestedLayout,
    displayProfile,
    simulatedViewport.width
  );
  const isSplitView = effectiveLayout === 'split';
  const isMobileProfile = displayProfile === 'mobile';
  const showTopWorkspaceSwitcher =
    displayProfile === 'mobile' || displayProfile === 'ipad-portrait';

  const handleChangeDisplayMode = (nextMode: DeviceDisplayMode) => {
    setDisplayMode(nextMode);
    setRequestedLayout('auto');
  };

  useEffect(() => {
    const onResize = () => setViewport(getViewportSize());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    persistSavedInvoices(savedInvoices);
  }, [savedInvoices]);

  useEffect(() => {
    persistCustomExchangeRates(customRates);
  }, [customRates]);

  useEffect(() => {
    document.documentElement.lang = activeInvoice.language;
  }, [activeInvoice.language]);

  const handleInvoiceChange = (updater: (prev: InvoiceData) => InvoiceData) => {
    setActiveInvoice((prev) => updater(prev));
    if (Object.keys(validationErrors).length > 0) {
      setValidationErrors({});
    }
    if (justSaved) {
      setJustSaved(false);
    }
  };

  const focusEditOnError = () => {
    setActiveView('editor');
    if (effectiveLayout === 'preview') {
      setRequestedLayout(
        displayProfile === 'windows' || displayProfile === 'ipad-landscape' ? 'split' : 'edit'
      );
    }
  };

  const handleSave = (): boolean => {
    const errors = validateInvoice(activeInvoice);
    setValidationErrors(errors);
    if (hasValidationErrors(errors)) {
      focusEditOnError();
      return false;
    }

    setSavedInvoices((prev) => upsertInvoice(prev, activeInvoice));
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 2200);
    return true;
  };

  const handlePrint = () => {
    const errors = validateInvoice(activeInvoice);
    setValidationErrors(errors);
    if (hasValidationErrors(errors)) {
      focusEditOnError();
      return;
    }
    setSavedInvoices((prev) => upsertInvoice(prev, activeInvoice));
    window.print();
  };

  // Windows & Desktop keyboard shortcuts: Ctrl/Cmd+S to save, Ctrl/Cmd+P to validate & print
  const saveRef = useRef(handleSave);
  const printRef = useRef(handlePrint);
  saveRef.current = handleSave;
  printRef.current = handlePrint;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === 's') {
        e.preventDefault();
        saveRef.current();
      } else if (key === 'p') {
        e.preventDefault();
        printRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSaveAsImage = async (
    formatOverride?: ImageExportFormat,
    invoiceOverride?: InvoiceData
  ) => {
    if (isExportingImage) return;

    const targetInvoice = invoiceOverride ?? activeInvoice;
    const format = formatOverride ?? imageFormat;

    setImageExportError(null);
    setIsExportingImage(true);
    setJustSavedImage(false);

    try {
      if (invoiceOverride) {
        setExportTargetInvoice(invoiceOverride);
      }
      await waitForPaint();

      const el = exportDocRef.current;
      if (!el) {
        throw new Error('Export container unavailable');
      }

      const filename = buildInvoiceImageFilename(targetInvoice.invoiceNumber, format);
      await exportElementAsImage(el, {
        filename,
        format,
        pixelRatio: 2,
      });

      setJustSavedImage(true);
      window.setTimeout(() => setJustSavedImage(false), 2200);
    } catch {
      setImageExportError(copy.saveImageError);
    } finally {
      if (invoiceOverride) {
        setExportTargetInvoice(null);
      }
      setIsExportingImage(false);
    }
  };

  const handleSaveDefaultRate = (
    primary: CurrencyCode,
    secondary: CurrencyCode,
    rate: number
  ) => {
    setCustomRates((prev) => setCustomDefaultRate(prev, primary, secondary, rate));
  };

  const handleCreateNew = () => {
    const nextNum = generateNextInvoiceNumber(savedInvoices.map((i) => i.invoiceNumber));
    const activeSecondary = resolveSecondaryCurrency(
      activeInvoice.currency,
      activeInvoice.secondaryCurrency
    );
    const preferredRate = isValidExchangeRate(activeInvoice.exchangeRateKhr)
      ? activeInvoice.exchangeRateKhr
      : getDefaultRateForPair(activeInvoice.currency, activeSecondary, customRates);
    const blank = createBlankInvoice(nextNum, activeInvoice.language, preferredRate);
    // Preserve sender business profile, active template, and custom exchange rate for faster repeat invoicing
    const nextInvoice: InvoiceData = {
      ...blank,
      templateId: activeInvoice.templateId,
      accentColor: activeInvoice.accentColor,
      currency: activeInvoice.currency,
      secondaryCurrency: activeSecondary,
      showDualKhr: activeInvoice.showDualKhr,
      exchangeRateKhr: preferredRate,
      logoDataUrl: activeInvoice.logoDataUrl,
      paymentQrDataUrl: activeInvoice.paymentQrDataUrl ?? null,
      signatureDataUrl: activeInvoice.signatureDataUrl ?? null,
      imageSizes: resolveImageSizes(activeInvoice.imageSizes),
      attachedImages: [],
      business: { ...activeInvoice.business },
      paymentBank: activeInvoice.paymentBank,
      paymentAccountName: activeInvoice.paymentAccountName,
      paymentAccountNumber: activeInvoice.paymentAccountNumber,
    };
    setActiveInvoice(nextInvoice);
    setValidationErrors({});
    setActiveView('editor');
    if (effectiveLayout === 'preview') {
      setRequestedLayout('auto');
    }
  };

  const handleSelectTemplateFromStrip = (templateId: TemplateId) => {
    const meta = getTemplateById(templateId);
    handleInvoiceChange((prev) => ({
      ...prev,
      templateId,
      accentColor: meta.defaultAccent,
    }));
  };

  const handleSelectTemplateFromGallery = (templateId: TemplateId, defaultAccent: string) => {
    handleInvoiceChange((prev) => ({
      ...prev,
      templateId,
      accentColor: defaultAccent,
    }));
    setActiveView('editor');
  };

  const handleOpenSaved = (invoice: InvoiceData) => {
    setActiveInvoice(invoice);
    setValidationErrors({});
    setActiveView('editor');
    if (effectiveLayout === 'preview') {
      setRequestedLayout('auto');
    }
  };

  const handleDuplicateSaved = (invoice: InvoiceData) => {
    const copyDoc = duplicateInvoice(savedInvoices, invoice);
    setSavedInvoices((prev) => upsertInvoice(prev, copyDoc));
    setActiveInvoice(copyDoc);
    setValidationErrors({});
    setActiveView('editor');
    if (effectiveLayout === 'preview') {
      setRequestedLayout('auto');
    }
  };

  const handleDeleteSaved = (id: string) => {
    setSavedInvoices((prev) => deleteInvoiceById(prev, id));
  };

  const invoiceForExport = exportTargetInvoice ?? activeInvoice;

  const appSurface = (
    <div
      data-display-profile={displayProfile}
      className={
        simulatedViewport.isFramed
          ? 'relative flex flex-col bg-[#F8FAFC] text-slate-900 rounded-2xl border border-slate-300 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.28)] overflow-hidden'
          : 'min-h-dvh flex flex-col bg-[#F8FAFC] text-slate-900'
      }
      style={
        simulatedViewport.isFramed
          ? {
              width: `${simulatedViewport.width}px`,
              height: `${simulatedViewport.height}px`,
            }
          : undefined
      }
    >
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        onSaveImage={() => handleSaveAsImage(imageFormat)}
        onPrint={handlePrint}
        isExportingImage={isExportingImage}
        justSavedImage={justSavedImage}
        copy={copy}
        savedCount={savedInvoices.length}
        displayProfile={displayProfile}
        isFramed={simulatedViewport.isFramed}
      />

      {/* Screen Workspace (hidden during print; bottom padding clears fixed mobile tab bar on native mobile) */}
      <div
        className={`no-print flex-1 flex flex-col ${
          simulatedViewport.isFramed
            ? 'min-h-0 overflow-y-auto overflow-x-clip custom-scrollbar'
            : isMobileProfile
              ? 'pb-[calc(4rem+env(safe-area-inset-bottom,0px))]'
              : ''
        }`}
      >
        {activeView === 'editor' && (
          <div className="flex-1 flex flex-col">
            {/* Mobile & iPad Portrait Workspace Switcher (Edit / Split on iPad / Preview) */}
            {showTopWorkspaceSwitcher && (
              <div className="bg-white border-b border-slate-200 px-3.5 sm:px-6 py-2 flex items-center justify-center">
                <div
                  role="group"
                  aria-label={copy.workspaceLayoutLabel}
                  className="inline-flex w-full max-w-md p-1 bg-slate-100 rounded-lg gap-1"
                >
                  <button
                    type="button"
                    aria-pressed={effectiveLayout === 'edit'}
                    onClick={() => setRequestedLayout('edit')}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 text-[13px] font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      effectiveLayout === 'edit'
                        ? 'bg-white text-slate-950 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <FilePenLine className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{copy.editTab}</span>
                  </button>

                  {/* Split View option available on iPad */}
                  {!isMobileProfile && (
                    <button
                      type="button"
                      aria-pressed={effectiveLayout === 'split'}
                      onClick={() => setRequestedLayout('split')}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 text-[13px] font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        effectiveLayout === 'split'
                          ? 'bg-white text-slate-950 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{copy.splitTab}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    aria-pressed={effectiveLayout === 'preview'}
                    onClick={() => setRequestedLayout('preview')}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 text-[13px] font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      effectiveLayout === 'preview'
                        ? 'bg-white text-slate-950 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{copy.previewTab}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Adaptive Editor + Live A4 Preview Grid */}
            <main
              className={`flex-1 w-full mx-auto ${
                isSplitView
                  ? 'max-w-[1600px] grid grid-cols-12 items-start'
                  : 'max-w-[1600px] flex flex-col'
              }`}
            >
              {effectiveLayout !== 'preview' && (
                <div
                  className={
                    isSplitView
                      ? displayProfile === 'ipad-portrait'
                        ? 'col-span-6'
                        : 'col-span-5'
                      : isMobileProfile
                        ? 'w-full'
                        : 'w-full max-w-3xl mx-auto my-5 px-4'
                  }
                >
                  <InvoiceForm
                    invoice={activeInvoice}
                    customRates={customRates}
                    onChange={handleInvoiceChange}
                    onSaveDefaultRate={handleSaveDefaultRate}
                    onSave={handleSave}
                    onNew={handleCreateNew}
                    onOpenTemplates={() => setActiveView('templates')}
                    onSelectTemplate={handleSelectTemplateFromStrip}
                    justSaved={justSaved}
                    errors={validationErrors}
                    isSplitView={isSplitView}
                    layoutMode={effectiveLayout}
                    onChangeLayoutMode={setRequestedLayout}
                    displayProfile={displayProfile}
                    displayMode={displayMode}
                    onChangeDisplayMode={handleChangeDisplayMode}
                    copy={copy}
                  />
                </div>
              )}

              {effectiveLayout !== 'edit' && (
                <div
                  className={
                    isSplitView
                      ? `${
                          displayProfile === 'ipad-portrait' ? 'col-span-6' : 'col-span-7'
                        } sticky ${simulatedViewport.isFramed ? 'top-0' : 'top-14'}`
                      : 'flex-1 w-full'
                  }
                >
                  <LivePreviewPane
                    invoice={activeInvoice}
                    imageFormat={imageFormat}
                    onChangeImageFormat={setImageFormat}
                    onSaveImage={(fmt) => handleSaveAsImage(fmt)}
                    isExportingImage={isExportingImage}
                    justSavedImage={justSavedImage}
                    imageExportError={imageExportError}
                    onClearImageError={() => setImageExportError(null)}
                    isSplitView={isSplitView}
                    layoutMode={effectiveLayout}
                    onChangeLayoutMode={setRequestedLayout}
                    displayProfile={displayProfile}
                    viewportWidth={simulatedViewport.width}
                    viewportHeight={simulatedViewport.height}
                    isFramed={simulatedViewport.isFramed}
                    copy={copy}
                  />
                </div>
              )}
            </main>
          </div>
        )}

        {activeView === 'templates' && (
          <TemplateGallery
            currentInvoice={activeInvoice}
            onSelectTemplate={handleSelectTemplateFromGallery}
            displayProfile={displayProfile}
            copy={copy}
          />
        )}

        {activeView === 'saved' && (
          <SavedInvoicesView
            invoices={savedInvoices}
            language={activeInvoice.language}
            onOpenInvoice={handleOpenSaved}
            onSaveImageInvoice={(inv) => handleSaveAsImage(imageFormat, inv)}
            onDuplicateInvoice={handleDuplicateSaved}
            onDeleteInvoice={handleDeleteSaved}
            onCreateNew={handleCreateNew}
            isExportingImage={isExportingImage}
            displayProfile={displayProfile}
            copy={copy}
          />
        )}
      </div>

      {isMobileProfile && (
        <MobileBottomNav
          activeView={activeView}
          onSelectView={setActiveView}
          copy={copy}
          savedCount={savedInvoices.length}
          isFramed={simulatedViewport.isFramed}
        />
      )}
    </div>
  );

  return (
    <>
      {simulatedViewport.isFramed ? (
        <div className="no-print min-h-dvh bg-[#E2E8F0] flex flex-col items-center">
          {/* Minimal Device Preview Bar (shown only while testing Mobile or iPad frame on desktop) */}
          <div className="w-full bg-slate-950 text-white px-4 py-2 flex items-center justify-center gap-3">
            <span className="text-[12px] text-slate-400 hidden sm:inline">
              {copy.displayModeLabel}:
            </span>
            <div
              role="group"
              aria-label={copy.displayModeLabel}
              className="inline-flex items-center gap-1 p-0.5 bg-slate-800 rounded-md"
            >
              <button
                type="button"
                aria-pressed={displayMode === 'mobile'}
                onClick={() => handleChangeDisplayMode('mobile')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 text-[12px] font-semibold rounded transition-colors cursor-pointer ${
                  displayMode === 'mobile'
                    ? 'bg-white text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.displayMobile} (390px)</span>
              </button>
              <button
                type="button"
                aria-pressed={displayMode === 'ipad'}
                onClick={() => handleChangeDisplayMode('ipad')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 text-[12px] font-semibold rounded transition-colors cursor-pointer ${
                  displayMode === 'ipad'
                    ? 'bg-white text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Tablet className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.displayIpad} (820px)</span>
              </button>
              <button
                type="button"
                aria-pressed={displayMode === 'windows'}
                onClick={() => handleChangeDisplayMode('windows')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 text-[12px] font-semibold rounded transition-colors cursor-pointer ${
                  displayMode === 'windows'
                    ? 'bg-white text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.displayWindows}</span>
              </button>
            </div>
          </div>

          <div className="flex-1 w-full flex items-start justify-center p-3 sm:p-4 overflow-auto">
            {appSurface}
          </div>
        </div>
      ) : (
        appSurface
      )}

      {/* Dedicated Unscaled Offscreen Export Mount for Crisp A4 PNG/JPG Capture */}
      <div
        className="no-print fixed top-0 left-0 w-0 h-0 overflow-hidden pointer-events-none"
        aria-hidden="true"
      >
        <div ref={exportDocRef} data-testid="invoice-export-surface" className="w-[794px] bg-white">
          <InvoiceTemplateRenderer invoice={invoiceForExport} />
        </div>
      </div>

      {/* Dedicated Exact A4 Print Mount (invisible on screen, sole content in print/PDF) */}
      <div className="hidden print-only-container" aria-hidden="true">
        <InvoiceTemplateRenderer invoice={activeInvoice} isPrintMount />
      </div>
    </>
  );
}
