import {
  Check,
  FilePenLine,
  FolderClock,
  ImageDown,
  LayoutGrid,
  Loader2,
  Printer,
} from 'lucide-react';
import type { ActiveView } from '../types/invoice';
import type { UiCopy } from '../utils/i18n';
import type { DisplayProfile } from '../utils/responsiveLayout';

interface TopBarProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  onSaveImage: () => void;
  onPrint: () => void;
  isExportingImage: boolean;
  justSavedImage: boolean;
  copy: UiCopy;
  savedCount: number;
  displayProfile: DisplayProfile;
  isFramed?: boolean;
}

interface NavItemDef {
  id: ActiveView;
  label: string;
  mobileLabel: string;
  Icon: typeof FilePenLine;
}

function buildNavItems(copy: UiCopy, savedCount: number): NavItemDef[] {
  return [
    {
      id: 'editor',
      label: copy.navEditor,
      mobileLabel: copy.navEditorShort,
      Icon: FilePenLine,
    },
    {
      id: 'templates',
      label: copy.navTemplates,
      mobileLabel: copy.navTemplatesShort,
      Icon: LayoutGrid,
    },
    {
      id: 'saved',
      label: `${copy.navSaved} (${savedCount})`,
      mobileLabel: savedCount > 0 ? `${copy.navSavedShort} (${savedCount})` : copy.navSavedShort,
      Icon: FolderClock,
    },
  ];
}

export function TopBar({
  activeView,
  onSelectView,
  onSaveImage,
  onPrint,
  isExportingImage,
  justSavedImage,
  copy,
  savedCount,
  displayProfile,
  isFramed = false,
}: TopBarProps) {
  const isMobile = displayProfile === 'mobile';
  const useCompactActions = displayProfile === 'mobile' || displayProfile === 'ipad-portrait';
  const navItems = buildNavItems(copy, savedCount);

  return (
    <header
      className={`no-print ${
        isFramed ? 'shrink-0' : 'sticky top-0'
      } z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200`}
    >
      <div
        className={`max-w-[1600px] mx-auto flex items-center justify-between ${
          isMobile ? 'px-3.5 h-[52px] gap-2' : 'px-4 sm:px-6 h-14 gap-4 lg:gap-8'
        }`}
      >
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('editor')}
          className={`${
            isMobile ? 'text-[15.5px]' : 'text-[17px]'
          } font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 rounded cursor-pointer py-1`}
        >
          {copy.brandName}
        </button>

        {/* Zone 2: Clean Typography Nav Links (iPad & Windows) */}
        {!isMobile && (
          <nav
            aria-label="Primary"
            className="flex items-center gap-5 lg:gap-7 text-[13.5px] lg:text-[14px] font-medium"
          >
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectView(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900 rounded-sm ${
                    isActive
                      ? 'text-slate-950 font-semibold'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute left-0 right-0 -bottom-[11px] h-[2px] bg-slate-950"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        )}

        {/* Zone 3: Save as Image + Print / PDF */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onSaveImage}
            disabled={isExportingImage}
            aria-label={copy.saveImage}
            className={`inline-flex items-center justify-center gap-1.5 ${
              isMobile ? 'min-h-[38px] px-2.5 text-[12.5px]' : 'min-h-[36px] px-3.5 text-[13px]'
            } py-1.5 font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 hover:border-slate-400 active:bg-slate-100 disabled:opacity-60 disabled:cursor-wait rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950`}
          >
            {isExportingImage ? (
              <Loader2 className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />
            ) : justSavedImage ? (
              <Check className="w-4 h-4 shrink-0 text-emerald-600" aria-hidden="true" />
            ) : (
              <ImageDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>
              {isExportingImage
                ? copy.savingImage
                : justSavedImage
                  ? copy.savedImageFeedback
                  : useCompactActions
                    ? copy.saveImageShort
                    : copy.saveImage}
            </span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            aria-label={copy.printPdf}
            className={`inline-flex items-center justify-center gap-1.5 ${
              isMobile ? 'min-h-[38px] px-2.5 text-[12.5px]' : 'min-h-[36px] px-4 text-[13px]'
            } py-1.5 font-semibold text-white bg-slate-950 hover:bg-slate-800 active:bg-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950`}
          >
            <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{useCompactActions ? copy.printPdfShort : copy.printPdf}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

interface MobileBottomNavProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  copy: UiCopy;
  savedCount: number;
  isFramed?: boolean;
}

export function MobileBottomNav({
  activeView,
  onSelectView,
  copy,
  savedCount,
  isFramed = false,
}: MobileBottomNavProps) {
  const navItems = buildNavItems(copy, savedCount);

  return (
    <nav
      aria-label="Mobile Navigation"
      className={`no-print ${
        isFramed ? 'shrink-0' : 'fixed bottom-0 inset-x-0 pb-safe'
      } z-40 bg-white/95 backdrop-blur-md border-t border-slate-200`}
    >
      <div className="grid grid-cols-3 h-[56px]">
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          const Icon = item.Icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              aria-current={isActive ? 'page' : undefined}
              aria-label={item.label}
              className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] px-2 transition-colors cursor-pointer ${
                isActive ? 'text-slate-950 font-semibold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {isActive && (
                <span
                  className="absolute top-0 inset-x-6 h-[2px] bg-slate-950 rounded-b-full"
                  aria-hidden="true"
                />
              )}
              <Icon
                className="w-[19px] h-[19px] shrink-0"
                strokeWidth={isActive ? 2.25 : 1.75}
                aria-hidden="true"
              />
              <span className="text-[11px] leading-tight whitespace-nowrap truncate max-w-full">
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
