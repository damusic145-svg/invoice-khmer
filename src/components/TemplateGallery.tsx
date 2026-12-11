import { useState } from 'react';
import { Check } from 'lucide-react';
import { INVOICE_TEMPLATES } from '../constants/templates';
import type { InvoiceData, TemplateCategory, TemplateId } from '../types/invoice';
import type { UiCopy } from '../utils/i18n';
import type { DisplayProfile } from '../utils/responsiveLayout';
import { InvoiceTemplateRenderer } from './templates/InvoiceTemplateRenderer';

interface TemplateGalleryProps {
  currentInvoice: InvoiceData;
  onSelectTemplate: (templateId: TemplateId, defaultAccent: string) => void;
  displayProfile: DisplayProfile;
  copy: UiCopy;
}

const CATEGORIES: TemplateCategory[] = ['all', 'business', 'minimal', 'creative', 'editorial'];

export function TemplateGallery({
  currentInvoice,
  onSelectTemplate,
  displayProfile,
  copy,
}: TemplateGalleryProps) {
  const [category, setCategory] = useState<TemplateCategory>('all');
  const gridColsClass =
    displayProfile === 'mobile'
      ? 'grid-cols-1'
      : displayProfile === 'ipad-portrait'
        ? 'grid-cols-2'
        : displayProfile === 'ipad-landscape'
          ? 'grid-cols-3'
          : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

  const filtered =
    category === 'all'
      ? INVOICE_TEMPLATES
      : INVOICE_TEMPLATES.filter((t) => t.category === category);

  return (
    <main className="max-w-[1600px] mx-auto px-3.5 sm:px-6 py-6 sm:py-8">
      {/* Gallery Header & Filter Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-5 pb-5 sm:pb-6 border-b border-slate-200">
        <div className="max-w-2xl">
          <h1 className="text-[22px] sm:text-[28px] font-bold tracking-tight text-slate-950 text-balance">
            {copy.galleryTitle}
          </h1>
          <p className="text-[14px] sm:text-[14.5px] text-slate-600 mt-1.5 leading-relaxed">
            {copy.gallerySubtitle}
          </p>
        </div>

        <div
          role="group"
          aria-label="Template Categories"
          className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start lg:self-auto"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(cat)}
                className={`min-h-[36px] sm:min-h-[34px] px-3 py-1.5 text-[12.5px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-950 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {copy.categories[cat]}
              </button>
            );
          })}
        </div>
      </div>

      {/* 10 Live Preview Template Grid */}
      <div
        data-testid="template-gallery-grid"
        className={`grid ${gridColsClass} gap-4 sm:gap-6 mt-6 sm:mt-8`}
      >
        {filtered.map((tpl) => {
          const isSelected = currentInvoice.templateId === tpl.id;
          const title = currentInvoice.language === 'km' ? tpl.nameKm : tpl.nameEn;
          const summary = currentInvoice.language === 'km' ? tpl.summaryKm : tpl.summaryEn;
          const previewInvoice: InvoiceData = {
            ...currentInvoice,
            templateId: tpl.id,
            accentColor: isSelected ? currentInvoice.accentColor : tpl.defaultAccent,
          };

          return (
            <article
              key={tpl.id}
              data-testid={`template-card-${tpl.id}`}
              className={`group flex flex-col bg-white rounded-xl border transition-colors overflow-hidden ${
                isSelected
                  ? 'border-slate-950 ring-1 ring-slate-950'
                  : 'border-slate-200 hover:border-slate-400'
              }`}
            >
              {/* Scaled Live A4 Miniature (Full Page Unclipped) */}
              <div className="relative bg-slate-100/90 border-b border-slate-200 h-[346px] flex items-center justify-center p-4">
                <div className="relative w-[222px] h-[314px] overflow-hidden shadow-sm bg-white border border-slate-200/80 shrink-0">
                  <div
                    className="pointer-events-none select-none origin-top-left"
                    style={{
                      width: '794px',
                      height: '1123px',
                      transform: 'scale(0.28)',
                    }}
                    aria-hidden="true"
                  >
                    <InvoiceTemplateRenderer invoice={previewInvoice} />
                  </div>
                </div>
              </div>

              {/* Clean Metadata & Action Footer */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-[12px] text-slate-500">
                    <span className="font-mono-tabular font-semibold text-slate-700">
                      {tpl.number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{copy.categories[tpl.category]}</span>
                  </div>
                  <h2 className="text-[15.5px] font-bold text-slate-950 mt-1">{title}</h2>
                  <p className="text-[12.5px] text-slate-600 mt-1 leading-relaxed">{summary}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectTemplate(tpl.id, tpl.defaultAccent)}
                  className={`w-full min-h-[42px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[13px] font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-slate-950 text-white'
                      : 'bg-slate-100 text-slate-900 hover:bg-slate-950 hover:text-white'
                  }`}
                >
                  {isSelected && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                  <span className="truncate">
                    {isSelected
                      ? `${copy.activeTemplate} (${tpl.number})`
                      : `${copy.useTemplate} — ${title}`}
                  </span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
