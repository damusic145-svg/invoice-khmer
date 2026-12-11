import { calculateLineTotal, formatMoney } from '../../utils/invoiceMath';
import {
  AttachedImagesBlock,
  BrandLogo,
  getStatusColor,
  ItemDescriptionCell,
  OptionalFooterSignature,
  PaymentQrBlock,
  SignatureStampImage,
  TotalsSummaryRows,
  type TemplateProps,
} from './TemplateShared';

/**
 * Template 01: Classic Corporate
 */
export function ClassicCorporateTemplate({ invoice, totals, copy }: TemplateProps) {
  const accent = invoice.accentColor;

  return (
    <div className="flex flex-col justify-between min-h-[1123px] p-11 bg-white text-slate-900">
      <div>
        {/* Top Accent Rule */}
        <div className="h-1.5 w-full mb-8" style={{ backgroundColor: accent }} />

        {/* Header */}
        <div className="flex items-start justify-between gap-8 pb-7 border-b border-slate-200">
          <div className="flex items-start gap-4 max-w-[60%]">
            <BrandLogo invoice={invoice} />
            <div>
              <h1 className="text-[19px] font-bold tracking-tight text-slate-900 leading-snug">
                {invoice.business.name || '—'}
              </h1>
              <p className="text-[11.5px] text-slate-600 mt-1 leading-relaxed">
                {invoice.business.address}
              </p>
              {(invoice.business.phone || invoice.business.email) && (
                <div className="text-[11px] text-slate-500 mt-1.5">
                  {[invoice.business.phone, invoice.business.email].filter(Boolean).join(' · ')}
                </div>
              )}
              {invoice.business.taxId && (
                <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                  {copy.docTin}: {invoice.business.taxId}
                </p>
              )}
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="text-[28px] font-bold tracking-tight leading-none" style={{ color: accent }}>
              {copy.docInvoice}
            </div>
            <div className="mt-3 space-y-1 text-[11.5px]">
              <div className="flex justify-end gap-3">
                <span className="text-slate-500">{copy.docInvoiceNo}:</span>
                <span className="font-semibold text-slate-900 font-mono-tabular">
                  {invoice.invoiceNumber || '—'}
                </span>
              </div>
              <div className="flex justify-end gap-3">
                <span className="text-slate-500">{copy.docIssueDate}:</span>
                <span className="text-slate-800 tabular-nums">{invoice.issueDate}</span>
              </div>
              <div className="flex justify-end gap-3">
                <span className="text-slate-500">{copy.docDueDate}:</span>
                <span className="text-slate-800 tabular-nums">{invoice.dueDate}</span>
              </div>
              <div className="flex justify-end gap-3">
                <span className="text-slate-500">{copy.docStatus}:</span>
                <span className="font-semibold" style={{ color: getStatusColor(invoice.status) }}>
                  {copy.statuses[invoice.status]}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bill To & Balance Strip */}
        <div className="grid grid-cols-12 gap-6 py-6 border-b border-slate-100">
          <div className="col-span-7">
            <div className="text-[11px] font-semibold text-slate-400 mb-1.5">{copy.docBillTo}</div>
            <div className="text-[14.5px] font-bold text-slate-900">
              {invoice.client.name || '—'}
            </div>
            {invoice.client.contactName && (
              <div className="text-[12px] text-slate-700 mt-0.5">{invoice.client.contactName}</div>
            )}
            {invoice.client.address && (
              <div className="text-[11.5px] text-slate-600 mt-1 leading-relaxed">
                {invoice.client.address}
              </div>
            )}
            {(invoice.client.phone || invoice.client.email) && (
              <div className="text-[11px] text-slate-500 mt-1">
                {[invoice.client.phone, invoice.client.email].filter(Boolean).join(' · ')}
              </div>
            )}
            {invoice.client.taxId && (
              <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                {copy.docTin}: {invoice.client.taxId}
              </div>
            )}
          </div>

          <div className="col-span-5 flex flex-col justify-center items-end bg-slate-50 p-4 rounded border border-slate-200/80">
            <div className="text-[11px] text-slate-500">{copy.docBalanceDue}</div>
            <div className="text-[24px] font-bold tabular-nums mt-1" style={{ color: accent }}>
              {formatMoney(totals.balanceDue, invoice.currency)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
              {copy.docDueDate}: {invoice.dueDate}
            </div>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="mt-6">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr style={{ backgroundColor: accent }} className="text-white text-[11.5px]">
                <th className="py-2.5 px-3 font-semibold w-10 text-center">{copy.docNo}</th>
                <th className="py-2.5 px-3 font-semibold">{copy.docDescription}</th>
                <th className="py-2.5 px-3 font-semibold text-right w-20">{copy.docQty}</th>
                <th className="py-2.5 px-3 font-semibold text-right w-28">{copy.docUnitPrice}</th>
                <th className="py-2.5 px-3 font-semibold text-right w-32">{copy.docAmount}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-[12px]">
              {invoice.items.map((item, idx) => (
                <tr key={item.id} className={idx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'}>
                  <td className="py-3 px-3 text-center text-slate-500 tabular-nums">{idx + 1}</td>
                  <td className="py-3 px-3 text-slate-900 font-medium">
                    <ItemDescriptionCell item={item} imageSize={invoice.imageSizes?.itemImageSize} />
                  </td>
                  <td className="py-3 px-3 text-right text-slate-700 tabular-nums">{item.quantity}</td>
                  <td className="py-3 px-3 text-right text-slate-700 tabular-nums">
                    {formatMoney(item.unitPrice, invoice.currency)}
                  </td>
                  <td className="py-3 px-3 text-right font-semibold text-slate-900 tabular-nums">
                    {formatMoney(calculateLineTotal(item), invoice.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Payment Info + Totals */}
        <div className="grid grid-cols-12 gap-8 mt-8">
          <div className="col-span-6 space-y-4 text-[11.5px]">
            {(invoice.paymentBank || invoice.paymentAccountNumber || invoice.paymentQrDataUrl) && (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-semibold text-slate-800 mb-2">{copy.docPaymentInfo}</div>
                  <div className="space-y-1 text-slate-600">
                    {invoice.paymentBank && (
                      <div>
                        <span className="text-slate-500">{copy.docBank}: </span>
                        <span className="font-medium text-slate-900">{invoice.paymentBank}</span>
                      </div>
                    )}
                    {invoice.paymentAccountName && (
                      <div>
                        <span className="text-slate-500">{copy.docAccountName}: </span>
                        <span className="font-medium text-slate-900">{invoice.paymentAccountName}</span>
                      </div>
                    )}
                    {invoice.paymentAccountNumber && (
                      <div>
                        <span className="text-slate-500">{copy.docAccountNo}: </span>
                        <span className="font-mono-tabular font-semibold text-slate-900">
                          {invoice.paymentAccountNumber}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <PaymentQrBlock invoice={invoice} copy={copy} compact />
              </div>
            )}

            {invoice.notes && (
              <div>
                <div className="font-semibold text-slate-700 mb-1">{copy.docNotes}</div>
                <p className="text-slate-600 leading-relaxed">{invoice.notes}</p>
              </div>
            )}
          </div>

          <div className="col-span-6">
            <TotalsSummaryRows invoice={invoice} totals={totals} copy={copy} />
          </div>
        </div>

        <AttachedImagesBlock invoice={invoice} copy={copy} />
      </div>

      {/* Footer */}
      <div className="pt-8 mt-8 border-t border-slate-200 flex items-end justify-between text-[11px] text-slate-500">
        <div className="max-w-[60%]">
          {invoice.terms && (
            <>
              <span className="font-semibold text-slate-700">{copy.docTerms}: </span>
              <span>{invoice.terms}</span>
            </>
          )}
        </div>
        <div className="text-right">
          {invoice.signatureDataUrl ? (
            <SignatureStampImage invoice={invoice} align="right" />
          ) : (
            <div className="h-8" />
          )}
          <div className="w-44 border-b border-slate-300 mb-1.5" />
          <div>{copy.docSellerSignature}</div>
        </div>
      </div>
    </div>
  );
}

/**
 * Template 02: Modern Minimalist (Swiss Grid)
 */
export function ModernMinimalistTemplate({ invoice, totals, copy }: TemplateProps) {
  const accent = invoice.accentColor;

  return (
    <div className="flex flex-col justify-between min-h-[1123px] p-12 bg-white text-slate-900">
      <div>
        {/* Clean Swiss Masthead */}
        <div className="flex items-start justify-between pb-10">
          <div>
            <div className="flex items-center gap-3">
              <BrandLogo invoice={invoice} size="sm" />
              <span className="text-[18px] font-semibold tracking-tight text-slate-900">
                {invoice.business.name || '—'}
              </span>
            </div>
            <p className="text-[11.5px] text-slate-500 mt-3 max-w-xs leading-relaxed">
              {invoice.business.address}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {[invoice.business.phone, invoice.business.email, invoice.business.website]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>

          <div className="text-right">
            <div className="text-[11px] font-medium text-slate-400">{copy.docInvoice}</div>
            <div className="text-[26px] font-semibold font-mono-tabular tracking-tight text-slate-950 mt-0.5">
              {invoice.invoiceNumber || '—'}
            </div>
            <div
              className="text-[11.5px] font-semibold mt-1"
              style={{ color: getStatusColor(invoice.status) }}
            >
              {copy.statuses[invoice.status]}
            </div>
          </div>
        </div>

        {/* Hairline 3-column Metadata Row */}
        <div className="grid grid-cols-12 gap-6 py-6 border-y border-slate-200 text-[12px]">
          <div className="col-span-6">
            <div className="text-[11px] text-slate-400 mb-1.5">{copy.docBillTo}</div>
            <div className="font-semibold text-[14px] text-slate-900">{invoice.client.name || '—'}</div>
            {invoice.client.contactName && (
              <div className="text-slate-600 mt-0.5">{invoice.client.contactName}</div>
            )}
            {invoice.client.address && (
              <div className="text-slate-500 text-[11.5px] mt-1 leading-relaxed">
                {invoice.client.address}
              </div>
            )}
          </div>
          <div className="col-span-3">
            <div className="text-[11px] text-slate-400 mb-1.5">{copy.docIssueDate}</div>
            <div className="font-medium text-slate-900 tabular-nums">{invoice.issueDate}</div>
            <div className="text-[11px] text-slate-400 mt-3 mb-1">{copy.docDueDate}</div>
            <div className="font-medium text-slate-900 tabular-nums">{invoice.dueDate}</div>
          </div>
          <div className="col-span-3 text-right">
            <div className="text-[11px] text-slate-400 mb-1.5">{copy.docBalanceDue}</div>
            <div className="text-[20px] font-semibold tabular-nums" style={{ color: accent }}>
              {formatMoney(totals.balanceDue, invoice.currency)}
            </div>
            {invoice.business.taxId && (
              <div className="text-[10.5px] text-slate-400 mt-3 tabular-nums">
                {copy.docTin} {invoice.business.taxId}
              </div>
            )}
          </div>
        </div>

        {/* Airy Line Items */}
        <table className="w-full border-collapse text-left mt-8">
          <thead>
            <tr className="border-b border-slate-900 text-[11px] text-slate-500">
              <th className="py-2.5 font-medium">{copy.docDescription}</th>
              <th className="py-2.5 font-medium text-right w-20">{copy.docQty}</th>
              <th className="py-2.5 font-medium text-right w-28">{copy.docUnitPrice}</th>
              <th className="py-2.5 font-medium text-right w-32">{copy.docAmount}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[12.5px]">
            {invoice.items.map((item) => (
              <tr key={item.id}>
                <td className="py-4 pr-4 text-slate-900">
                  <ItemDescriptionCell item={item} imageSize={invoice.imageSizes?.itemImageSize} />
                </td>
                <td className="py-4 text-right text-slate-600 tabular-nums">{item.quantity}</td>
                <td className="py-4 text-right text-slate-600 tabular-nums">
                  {formatMoney(item.unitPrice, invoice.currency)}
                </td>
                <td className="py-4 text-right font-medium text-slate-950 tabular-nums">
                  {formatMoney(calculateLineTotal(item), invoice.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Summary aligned right */}
        <div className="grid grid-cols-12 gap-8 mt-10 pt-6 border-t border-slate-200">
          <div className="col-span-6 text-[11.5px] space-y-3 text-slate-600">
            {(invoice.paymentBank || invoice.paymentQrDataUrl) && (
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] text-slate-400 mb-1">{copy.docPaymentInfo}</div>
                  <div className="font-medium text-slate-900">{invoice.paymentBank}</div>
                  <div>{invoice.paymentAccountName}</div>
                  <div className="font-mono-tabular text-slate-900 mt-0.5">
                    {invoice.paymentAccountNumber}
                  </div>
                </div>
                <PaymentQrBlock invoice={invoice} copy={copy} compact />
              </div>
            )}
            {invoice.notes && <p className="leading-relaxed text-slate-500">{invoice.notes}</p>}
          </div>
          <div className="col-span-6">
            <TotalsSummaryRows invoice={invoice} totals={totals} copy={copy} />
          </div>
        </div>

        <AttachedImagesBlock invoice={invoice} copy={copy} />
        <OptionalFooterSignature invoice={invoice} copy={copy} />
      </div>

      <div className="pt-8 text-[11px] text-slate-400 flex items-center justify-between border-t border-slate-100">
        <span>{invoice.terms}</span>
        <span>{invoice.business.website || invoice.business.email}</span>
      </div>
    </div>
  );
}

/**
 * Template 03: Executive Slate Banner
 */
export function ExecutiveBannerTemplate({ invoice, totals, copy }: TemplateProps) {
  const accent = invoice.accentColor;

  return (
    <div className="flex flex-col justify-between min-h-[1123px] bg-white text-slate-900">
      <div>
        {/* Full-bleed dark/accent header band */}
        <div
          className="px-11 py-9 text-white flex items-start justify-between gap-8"
          style={{ backgroundColor: accent }}
        >
          <div className="flex items-start gap-4 max-w-[62%]">
            <BrandLogo invoice={invoice} inverted size="lg" />
            <div>
              <h1 className="text-[20px] font-bold tracking-tight leading-snug">
                {invoice.business.name || '—'}
              </h1>
              <p className="text-[11.5px] text-white/80 mt-1 leading-relaxed">
                {invoice.business.address}
              </p>
              <p className="text-[11px] text-white/75 mt-1">
                {[invoice.business.phone, invoice.business.email].filter(Boolean).join(' · ')}
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="text-[12px] text-white/75">{copy.docInvoice}</div>
            <div className="text-[24px] font-bold font-mono-tabular tracking-tight mt-0.5">
              {invoice.invoiceNumber || '—'}
            </div>
            <div className="text-[11.5px] text-white/85 mt-2 tabular-nums">
              {copy.docIssueDate}: {invoice.issueDate}
            </div>
            <div className="text-[11.5px] text-white/85 tabular-nums">
              {copy.docDueDate}: {invoice.dueDate}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="px-11 py-8">
          <div className="grid grid-cols-12 gap-6 pb-7 border-b border-slate-200">
            <div className="col-span-7">
              <div className="text-[11px] font-semibold text-slate-400 mb-1.5">{copy.docBillTo}</div>
              <div className="text-[15px] font-bold text-slate-900">{invoice.client.name || '—'}</div>
              {invoice.client.contactName && (
                <div className="text-[12px] text-slate-700 mt-0.5">{invoice.client.contactName}</div>
              )}
              {invoice.client.address && (
                <div className="text-[11.5px] text-slate-600 mt-1 leading-relaxed">
                  {invoice.client.address}
                </div>
              )}
              <div className="text-[11px] text-slate-500 mt-1">
                {[invoice.client.phone, invoice.client.email].filter(Boolean).join(' · ')}
              </div>
            </div>

            <div className="col-span-5 text-right flex flex-col justify-between">
              <div>
                <span className="text-[11px] text-slate-500">{copy.docStatus}: </span>
                <span
                  className="text-[12px] font-semibold"
                  style={{ color: getStatusColor(invoice.status) }}
                >
                  {copy.statuses[invoice.status]}
                </span>
              </div>
              <div className="mt-4">
                <div className="text-[11px] text-slate-500">{copy.docGrandTotal}</div>
                <div className="text-[26px] font-bold tabular-nums text-slate-950">
                  {formatMoney(totals.grandTotal, invoice.currency)}
                </div>
              </div>
            </div>
          </div>

          <table className="w-full border-collapse text-left mt-7">
            <thead>
              <tr className="border-b-2 border-slate-900 text-[11.5px] text-slate-600">
                <th className="py-2.5 font-semibold w-10">{copy.docNo}</th>
                <th className="py-2.5 font-semibold">{copy.docDescription}</th>
                <th className="py-2.5 font-semibold text-right w-20">{copy.docQty}</th>
                <th className="py-2.5 font-semibold text-right w-28">{copy.docUnitPrice}</th>
                <th className="py-2.5 font-semibold text-right w-32">{copy.docAmount}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-[12px]">
              {invoice.items.map((item, idx) => (
                <tr key={item.id}>
                  <td className="py-3.5 text-slate-400 font-mono-tabular">
                    {String(idx + 1).padStart(2, '0')}
                  </td>
                  <td className="py-3.5 pr-4 font-medium text-slate-900">
                    <ItemDescriptionCell item={item} imageSize={invoice.imageSizes?.itemImageSize} />
                  </td>
                  <td className="py-3.5 text-right text-slate-700 tabular-nums">{item.quantity}</td>
                  <td className="py-3.5 text-right text-slate-700 tabular-nums">
                    {formatMoney(item.unitPrice, invoice.currency)}
                  </td>
                  <td className="py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                    {formatMoney(calculateLineTotal(item), invoice.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="grid grid-cols-12 gap-8 mt-8 pt-6 border-t border-slate-200">
            <div className="col-span-6 space-y-4 text-[11.5px]">
              {(invoice.paymentBank || invoice.paymentAccountNumber || invoice.paymentQrDataUrl) && (
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 mb-1">{copy.docPaymentInfo}</div>
                    {(invoice.paymentBank || invoice.paymentAccountName) && (
                      <div className="text-slate-600">
                        {[invoice.paymentBank, invoice.paymentAccountName]
                          .filter(Boolean)
                          .join(' — ')}
                      </div>
                    )}
                    {invoice.paymentAccountNumber && (
                      <div className="font-mono-tabular font-semibold text-slate-900 mt-0.5">
                        {invoice.paymentAccountNumber}
                      </div>
                    )}
                  </div>
                  <PaymentQrBlock invoice={invoice} copy={copy} compact />
                </div>
              )}
              {invoice.notes && (
                <div>
                  <div className="font-semibold text-slate-900 mb-1">{copy.docNotes}</div>
                  <p className="text-slate-600 leading-relaxed">{invoice.notes}</p>
                </div>
              )}
            </div>
            <div className="col-span-6">
              <TotalsSummaryRows invoice={invoice} totals={totals} copy={copy} />
            </div>
          </div>

          <AttachedImagesBlock invoice={invoice} copy={copy} />
          <OptionalFooterSignature invoice={invoice} copy={copy} />
        </div>
      </div>

      <div className="px-11 py-6 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
        <span>{invoice.terms}</span>
        {invoice.business.taxId && (
          <span className="tabular-nums">
            {copy.docTin}: {invoice.business.taxId}
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Template 04: Sidebar Studio (30/70 Asymmetric Split)
 */
export function SidebarStudioTemplate({ invoice, totals, copy }: TemplateProps) {
  const accent = invoice.accentColor;

  return (
    <div className="grid grid-cols-12 min-h-[1123px] bg-white text-slate-900">
      {/* Left Rail (33%) */}
      <aside
        className="col-span-4 p-8 text-white flex flex-col justify-between"
        style={{ backgroundColor: accent }}
      >
        <div className="space-y-8">
          <div>
            <BrandLogo invoice={invoice} inverted size="lg" />
            <h1 className="text-[18px] font-bold mt-4 leading-snug">
              {invoice.business.name || '—'}
            </h1>
            <p className="text-[11px] text-white/80 mt-2 leading-relaxed">
              {invoice.business.address}
            </p>
            <div className="text-[11px] text-white/80 mt-2 space-y-0.5">
              {invoice.business.phone && <div>{invoice.business.phone}</div>}
              {invoice.business.email && <div>{invoice.business.email}</div>}
              {invoice.business.website && <div>{invoice.business.website}</div>}
            </div>
          </div>

          <div className="pt-6 border-t border-white/20 space-y-3 text-[11.5px]">
            <div>
              <div className="text-white/65 text-[10.5px]">{copy.docInvoiceNo}</div>
              <div className="font-mono-tabular font-semibold text-[14px] mt-0.5">
                {invoice.invoiceNumber || '—'}
              </div>
            </div>
            <div>
              <div className="text-white/65 text-[10.5px]">{copy.docIssueDate}</div>
              <div className="tabular-nums">{invoice.issueDate}</div>
            </div>
            <div>
              <div className="text-white/65 text-[10.5px]">{copy.docDueDate}</div>
              <div className="tabular-nums">{invoice.dueDate}</div>
            </div>
            <div>
              <div className="text-white/65 text-[10.5px]">{copy.docStatus}</div>
              <div className="font-semibold">{copy.statuses[invoice.status]}</div>
            </div>
          </div>

          {(invoice.paymentBank || invoice.paymentAccountNumber || invoice.paymentQrDataUrl) && (
            <div className="pt-6 border-t border-white/20 space-y-2.5 text-[11px]">
              <div className="space-y-1">
                <div className="font-semibold text-white">{copy.docPaymentInfo}</div>
                <div className="text-white/85">{invoice.paymentBank}</div>
                <div className="text-white/80">{invoice.paymentAccountName}</div>
                <div className="font-mono-tabular font-semibold text-[12.5px] text-white pt-0.5">
                  {invoice.paymentAccountNumber}
                </div>
              </div>
              <PaymentQrBlock invoice={invoice} copy={copy} inverted compact />
            </div>
          )}
        </div>

        <div className="pt-6 border-t border-white/20 text-[10.5px] text-white/75 space-y-1">
          {invoice.business.taxId && (
            <div className="tabular-nums">
              {copy.docTin}: {invoice.business.taxId}
            </div>
          )}
          <div>{invoice.terms}</div>
        </div>
      </aside>

      {/* Main Content Right Rail (67%) */}
      <div className="col-span-8 p-9 flex flex-col justify-between min-w-0">
        <div>
          <div className="pb-6 border-b border-slate-200 space-y-4">
            <div className="flex items-baseline justify-between gap-4">
              <div
                className="text-[24px] font-bold tracking-tight leading-none"
                style={{ color: accent }}
              >
                {copy.docInvoice}
              </div>
              <div className="text-[12px] font-mono-tabular font-semibold text-slate-500 shrink-0">
                {invoice.invoiceNumber || '—'}
              </div>
            </div>

            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-slate-400">{copy.docBillTo}</div>
              <div className="text-[15.5px] font-bold text-slate-900 mt-1 break-words">
                {invoice.client.name || '—'}
              </div>
              {invoice.client.contactName && (
                <div className="text-[12px] text-slate-700">{invoice.client.contactName}</div>
              )}
              {invoice.client.address && (
                <div className="text-[11.5px] text-slate-500 mt-1 leading-relaxed">
                  {invoice.client.address}
                </div>
              )}
              <div className="text-[11px] text-slate-500 mt-1">
                {[invoice.client.phone, invoice.client.email].filter(Boolean).join(' · ')}
              </div>
            </div>
          </div>

          <table className="w-full border-collapse text-left mt-7">
            <thead>
              <tr className="border-b border-slate-300 text-[11px] text-slate-500">
                <th className="py-2.5 font-semibold">{copy.docDescription}</th>
                <th className="py-2.5 font-semibold text-right w-16">{copy.docQty}</th>
                <th className="py-2.5 font-semibold text-right w-24">{copy.docUnitPrice}</th>
                <th className="py-2.5 font-semibold text-right w-28">{copy.docAmount}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[12px]">
              {invoice.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3.5 pr-3 font-medium text-slate-900">
                    <ItemDescriptionCell
                      item={item}
                      compact
                      imageSize={invoice.imageSizes?.itemImageSize}
                    />
                  </td>
                  <td className="py-3.5 text-right text-slate-600 tabular-nums">{item.quantity}</td>
                  <td className="py-3.5 text-right text-slate-600 tabular-nums">
                    {formatMoney(item.unitPrice, invoice.currency)}
                  </td>
                  <td className="py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                    {formatMoney(calculateLineTotal(item), invoice.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-8 pt-6 border-t border-slate-200 max-w-xs ml-auto">
            <TotalsSummaryRows invoice={invoice} totals={totals} copy={copy} />
          </div>

          <AttachedImagesBlock invoice={invoice} copy={copy} />
        </div>

        <div className="pt-8 mt-8 border-t border-slate-200 flex items-end justify-between gap-6">
          <div className="text-[11.5px] text-slate-600 max-w-xs">
            {invoice.notes && (
              <>
                <div className="font-semibold text-slate-800 mb-1">{copy.docNotes}</div>
                <p className="leading-relaxed">{invoice.notes}</p>
              </>
            )}
          </div>
          <div className="text-right text-[11px] text-slate-500 shrink-0">
            {invoice.signatureDataUrl ? (
              <SignatureStampImage invoice={invoice} align="right" />
            ) : (
              <div className="h-8" />
            )}
            <div className="w-36 border-b border-slate-300 mb-1" />
            <div>{copy.docSellerSignature}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Template 05: Editorial Serif
 */
export function EditorialSerifTemplate({ invoice, totals, copy }: TemplateProps) {
  const accent = invoice.accentColor;

  return (
    <div className="flex flex-col justify-between min-h-[1123px] p-12 bg-[#FDFCFB] text-slate-900">
      <div>
        {/* Centered Luxury Serif Masthead */}
        <div className="text-center pb-7 border-b-2 border-double border-slate-300">
          <div className="flex justify-center mb-3">
            <BrandLogo invoice={invoice} size="md" />
          </div>
          <h1 className="font-display-serif text-[26px] font-semibold tracking-tight text-slate-950">
            {invoice.business.name || '—'}
          </h1>
          <p className="text-[11.5px] text-slate-600 mt-1.5">{invoice.business.address}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {[invoice.business.phone, invoice.business.email, invoice.business.website]
              .filter(Boolean)
              .join('  ·  ')}
          </p>
        </div>

        {/* Title & Metadata */}
        <div className="flex items-baseline justify-between py-6 border-b border-slate-200">
          <div>
            <span className="font-display-serif text-[22px] font-medium" style={{ color: accent }}>
              {copy.docInvoice}
            </span>
            <span className="ml-3 font-mono-tabular text-[13px] text-slate-600">
              {invoice.invoiceNumber || '—'}
            </span>
          </div>
          <div className="text-[11.5px] text-slate-600 space-x-4 tabular-nums">
            <span>
              {copy.docIssueDate}: <strong className="text-slate-900">{invoice.issueDate}</strong>
            </span>
            <span>
              {copy.docDueDate}: <strong className="text-slate-900">{invoice.dueDate}</strong>
            </span>
          </div>
        </div>

        {/* Client Block */}
        <div className="grid grid-cols-12 gap-6 py-6">
          <div className="col-span-7">
            <div className="text-[11px] italic text-slate-500 mb-1">{copy.docBillTo}</div>
            <div className="font-display-serif text-[17px] font-semibold text-slate-900">
              {invoice.client.name || '—'}
            </div>
            {invoice.client.contactName && (
              <div className="text-[12px] text-slate-700 mt-0.5">{invoice.client.contactName}</div>
            )}
            {invoice.client.address && (
              <div className="text-[11.5px] text-slate-600 mt-1">{invoice.client.address}</div>
            )}
          </div>
          <div className="col-span-5 text-right flex flex-col justify-end">
            <div className="text-[11px] text-slate-500">{copy.docStatus}</div>
            <div
              className="text-[13px] font-semibold mt-0.5"
              style={{ color: getStatusColor(invoice.status) }}
            >
              {copy.statuses[invoice.status]}
            </div>
          </div>
        </div>

        {/* Editorial Table */}
        <table className="w-full border-collapse text-left mt-3">
          <thead>
            <tr className="border-y border-slate-400 text-[11.5px] text-slate-700">
              <th className="py-3 font-semibold">{copy.docDescription}</th>
              <th className="py-3 font-semibold text-right w-20">{copy.docQty}</th>
              <th className="py-3 font-semibold text-right w-28">{copy.docUnitPrice}</th>
              <th className="py-3 font-semibold text-right w-32">{copy.docAmount}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-[12.5px]">
            {invoice.items.map((item) => (
              <tr key={item.id}>
                <td className="py-4 pr-4 text-slate-900">
                  <ItemDescriptionCell item={item} imageSize={invoice.imageSizes?.itemImageSize} />
                </td>
                <td className="py-4 text-right text-slate-600 tabular-nums">{item.quantity}</td>
                <td className="py-4 text-right text-slate-600 tabular-nums">
                  {formatMoney(item.unitPrice, invoice.currency)}
                </td>
                <td className="py-4 text-right font-semibold text-slate-900 tabular-nums">
                  {formatMoney(calculateLineTotal(item), invoice.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="grid grid-cols-12 gap-8 mt-8">
          <div className="col-span-6 space-y-3 text-[11.5px] text-slate-600">
            {(invoice.paymentBank || invoice.paymentQrDataUrl) && (
              <div className="pt-2 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-display-serif text-[13px] font-semibold text-slate-900 mb-1">
                    {copy.docPaymentInfo}
                  </div>
                  <div>{invoice.paymentBank}</div>
                  <div>{invoice.paymentAccountName}</div>
                  <div className="font-mono-tabular text-slate-900">{invoice.paymentAccountNumber}</div>
                </div>
                <PaymentQrBlock invoice={invoice} copy={copy} compact />
              </div>
            )}
            {invoice.notes && <p className="italic text-slate-600 leading-relaxed">{invoice.notes}</p>}
          </div>

          <div className="col-span-6 border-t border-slate-300 pt-4">
            <TotalsSummaryRows invoice={invoice} totals={totals} copy={copy} />
          </div>
        </div>

        <AttachedImagesBlock invoice={invoice} copy={copy} variant="serif" />
        <OptionalFooterSignature invoice={invoice} copy={copy} />
      </div>

      <div className="pt-8 mt-8 border-t-2 border-double border-slate-300 text-center text-[11px] text-slate-500">
        {invoice.terms || invoice.business.name}
      </div>
    </div>
  );
}
