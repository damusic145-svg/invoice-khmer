import { useState } from 'react';
import { Copy, Download, FilePlus2, ImageDown, Pencil, Search, Trash2 } from 'lucide-react';
import { getTemplateById } from '../constants/templates';
import type { InvoiceData, InvoiceStatus, Language } from '../types/invoice';
import type { UiCopy } from '../utils/i18n';
import { calculateInvoiceTotals, formatMoney } from '../utils/invoiceMath';
import { filterSavedInvoices, summarizeSavedInvoices } from '../utils/invoiceStorage';
import type { DisplayProfile } from '../utils/responsiveLayout';

interface SavedInvoicesViewProps {
  invoices: InvoiceData[];
  language: Language;
  onOpenInvoice: (invoice: InvoiceData) => void;
  onSaveImageInvoice: (invoice: InvoiceData) => void;
  onDuplicateInvoice: (invoice: InvoiceData) => void;
  onDeleteInvoice: (id: string) => void;
  onCreateNew: () => void;
  isExportingImage: boolean;
  displayProfile: DisplayProfile;
  copy: UiCopy;
}

const STATUS_FILTERS: (InvoiceStatus | 'all')[] = ['all', 'unpaid', 'paid', 'overdue', 'draft'];

function getStatusTextClass(status: InvoiceStatus): string {
  switch (status) {
    case 'paid':
      return 'text-emerald-700 font-semibold';
    case 'overdue':
      return 'text-red-700 font-semibold';
    case 'unpaid':
      return 'text-amber-700 font-semibold';
    case 'draft':
    default:
      return 'text-slate-600 font-medium';
  }
}

export function SavedInvoicesView({
  invoices,
  language,
  onOpenInvoice,
  onSaveImageInvoice,
  onDuplicateInvoice,
  onDeleteInvoice,
  onCreateNew,
  isExportingImage,
  displayProfile,
  copy,
}: SavedInvoicesViewProps) {
  const isMobile = displayProfile === 'mobile';
  const isWindows = displayProfile === 'windows';
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | 'all'>('all');

  const summary = summarizeSavedInvoices(invoices);
  const filtered = filterSavedInvoices(invoices, query, statusFilter);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(invoices, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sastra-invoices-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="max-w-[1440px] mx-auto px-3.5 sm:px-6 py-6 sm:py-8 space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 sm:pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-[22px] sm:text-[28px] font-bold tracking-tight text-slate-950">
            {copy.savedTitle}
          </h1>
          <p className="text-[13.5px] sm:text-[14px] text-slate-600 mt-1">{copy.savedSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {invoices.length > 0 && (
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-[38px] px-3.5 py-2 text-[13px] font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{copy.exportJson}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-[38px] px-4 py-2 text-[13px] font-semibold text-white bg-slate-950 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FilePlus2 className="w-4 h-4" aria-hidden="true" />
            <span>{copy.newInvoice}</span>
          </button>
        </div>
      </div>

      {/* Real Computed Summary Strip (Seamless 2x2 on Mobile/iPad, 4x1 on Windows) */}
      <div
        className={`grid ${
          isWindows ? 'grid-cols-4' : 'grid-cols-2'
        } gap-px bg-slate-200 border border-slate-200 rounded-xl overflow-hidden`}
      >
        <div className="bg-white p-4 sm:p-5">
          <div className="text-[12px] font-medium text-slate-500">{copy.statCount}</div>
          <div className="text-[20px] sm:text-[24px] font-bold font-mono-tabular text-slate-950 mt-1">
            {summary.count}
          </div>
        </div>
        <div className="bg-white p-4 sm:p-5">
          <div className="text-[12px] font-medium text-slate-500">{copy.statTotalBilled}</div>
          <div className="text-[20px] sm:text-[24px] font-bold font-mono-tabular text-slate-950 mt-1 truncate">
            {formatMoney(summary.totalBilledUsd, 'USD')}
          </div>
        </div>
        <div className="bg-white p-4 sm:p-5">
          <div className="text-[12px] font-medium text-slate-500">{copy.statPaid}</div>
          <div className="text-[20px] sm:text-[24px] font-bold font-mono-tabular text-emerald-700 mt-1 truncate">
            {formatMoney(summary.totalPaidUsd, 'USD')}
          </div>
        </div>
        <div className="bg-white p-4 sm:p-5">
          <div className="text-[12px] font-medium text-slate-500">{copy.statOutstanding}</div>
          <div className="text-[20px] sm:text-[24px] font-bold font-mono-tabular text-amber-700 mt-1 truncate">
            {formatMoney(summary.totalOutstandingUsd, 'USD')}
          </div>
        </div>
      </div>

      {/* Search & Status Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchPlaceholder}
            className="w-full pl-9 pr-3 py-2 text-[13.5px] bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900"
          />
        </div>

        <div
          role="group"
          aria-label={copy.status}
          className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
        >
          {STATUS_FILTERS.map((st) => {
            const active = statusFilter === st;
            const label = st === 'all' ? copy.filterAll : copy.statuses[st];
            return (
              <button
                key={st}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-[12.5px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-950 font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Populated Table or Empty State */}
      {invoices.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <h2 className="text-[17px] font-bold text-slate-900">{copy.emptySavedTitle}</h2>
          <p className="text-[13.5px] text-slate-500 mt-1.5 max-w-md mx-auto">
            {copy.emptySavedDesc}
          </p>
          <button
            type="button"
            onClick={onCreateNew}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-[13px] font-semibold text-white bg-slate-950 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <FilePlus2 className="w-4 h-4" aria-hidden="true" />
            <span>{copy.newInvoice}</span>
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <h2 className="text-[16px] font-bold text-slate-900">{copy.emptyFilterTitle}</h2>
          <p className="text-[13.5px] text-slate-500 mt-1">{copy.emptyFilterDesc}</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setStatusFilter('all');
            }}
            className="mt-4 px-4 py-2 text-[13px] font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            {copy.clearFilters}
          </button>
        </div>
      ) : isMobile ? (
        /* Mobile Card List — zero horizontal scroll, 44px touch targets */
        <div className="space-y-3" data-testid="saved-invoices-mobile-list">
            {filtered.map((inv) => {
              const totals = calculateInvoiceTotals(inv);
              const tpl = getTemplateById(inv.templateId);
              const tplName = language === 'km' ? tpl.nameKm : tpl.nameEn;

              return (
                <article
                  key={inv.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[12.5px]">
                        <span className="font-mono-tabular font-bold text-slate-950">
                          {inv.invoiceNumber}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className={getStatusTextClass(inv.status)}>
                          {copy.statuses[inv.status]}
                        </span>
                      </div>
                      <h3 className="text-[15px] font-semibold text-slate-900 mt-1 truncate">
                        {inv.client.name || '—'}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-slate-500 mt-0.5">
                        <span className="font-mono-tabular">{inv.issueDate}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">
                          {tpl.number} {tplName}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-[16px] font-bold font-mono-tabular text-slate-950">
                        {formatMoney(totals.grandTotal, inv.currency)}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenInvoice(inv)}
                      aria-label={`${copy.actionEdit} ${inv.invoiceNumber}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 text-[13px] font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{copy.actionEdit}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSaveImageInvoice(inv)}
                      disabled={isExportingImage}
                      aria-label={`${copy.actionSaveImage} ${inv.invoiceNumber}`}
                      title={copy.actionSaveImage}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-600 hover:text-slate-950 bg-slate-50 hover:bg-slate-100 border border-slate-200 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <ImageDown className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateInvoice(inv)}
                      aria-label={`${copy.actionDuplicate} ${inv.invoiceNumber}`}
                      title={copy.actionDuplicate}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-600 hover:text-slate-950 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                    >
                      <Copy className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteInvoice(inv.id)}
                      aria-label={`${copy.actionDelete} ${inv.invoiceNumber}`}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-600 hover:text-red-600 bg-slate-50 hover:bg-red-50 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
      ) : (
        /* iPad & Windows Data Table */
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto custom-scrollbar">
            <table className="w-full border-collapse text-left min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[12px] text-slate-500">
                  <th className="py-3 px-4 font-semibold">{copy.colInvoice}</th>
                  <th className="py-3 px-4 font-semibold">{copy.colClient}</th>
                  <th className="py-3 px-4 font-semibold">{copy.colTemplate}</th>
                  <th className="py-3 px-4 font-semibold">{copy.colDate}</th>
                  <th className="py-3 px-4 font-semibold">{copy.colStatus}</th>
                  <th className="py-3 px-4 font-semibold text-right">{copy.colTotal}</th>
                  <th className="py-3 px-4 font-semibold text-right">{copy.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13.5px]">
                {filtered.map((inv) => {
                  const totals = calculateInvoiceTotals(inv);
                  const tpl = getTemplateById(inv.templateId);
                  const tplName = language === 'km' ? tpl.nameKm : tpl.nameEn;

                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono-tabular font-semibold text-slate-950 whitespace-nowrap">
                        {inv.invoiceNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-900">{inv.client.name || '—'}</div>
                        {inv.client.contactName && (
                          <div className="text-[12px] text-slate-500">{inv.client.contactName}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-[12.5px] text-slate-600 whitespace-nowrap">
                        <span className="font-mono-tabular text-slate-400 mr-1.5">
                          {tpl.number}
                        </span>
                        <span>{tplName}</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-[12.5px] text-slate-600 whitespace-nowrap">
                        {inv.issueDate}
                      </td>
                      <td className="py-3.5 px-4 text-[12.5px] whitespace-nowrap">
                        <span className={getStatusTextClass(inv.status)}>
                          {copy.statuses[inv.status]}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold text-slate-950 whitespace-nowrap">
                        {formatMoney(totals.grandTotal, inv.currency)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenInvoice(inv)}
                            aria-label={`${copy.actionEdit} ${inv.invoiceNumber}`}
                            className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1.5 text-[12px] font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{copy.actionEdit}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onSaveImageInvoice(inv)}
                            disabled={isExportingImage}
                            aria-label={`${copy.actionSaveImage} ${inv.invoiceNumber}`}
                            title={copy.actionSaveImage}
                            className="min-w-[34px] min-h-[34px] flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-50 rounded-md transition-colors cursor-pointer"
                          >
                            <ImageDown className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicateInvoice(inv)}
                            aria-label={`${copy.actionDuplicate} ${inv.invoiceNumber}`}
                            title={copy.actionDuplicate}
                            className="min-w-[34px] min-h-[34px] flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteInvoice(inv.id)}
                            aria-label={`${copy.actionDelete} ${inv.invoiceNumber}`}
                            className="min-w-[34px] min-h-[34px] flex items-center justify-center text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
      )}
    </main>
  );
}
