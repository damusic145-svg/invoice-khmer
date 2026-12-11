import { formatExchangeRateFormula } from '../../utils/exchangeRate';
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
 * Template 06: Bold Geometric
 */
export function BoldGeometricTemplate({ invoice, totals, copy }: TemplateProps) {
  const accent = invoice.accentColor;

  return (
    <div className="flex flex-col justify-between min-h-[1123px] p-10 bg-white text-slate-900">
      <div>
        {/* Architectural Top Band */}
        <div className="grid grid-cols-12 gap-4 items-stretch pb-8 border-b-2 border-slate-900">
          <div className="col-span-7 flex flex-col justify-between">
            <div className="flex items-center gap-3">
              <BrandLogo invoice={invoice} size="md" />
              <div>
                <h1 className="text-[19px] font-bold tracking-tight text-slate-950">
                  {invoice.business.name || '—'}
                </h1>
                {invoice.business.taxId && (
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    {copy.docTin}: {invoice.business.taxId}
                  </div>
                )}
              </div>
            </div>
            <div className="text-[11.5px] text-slate-600 mt-4 leading-relaxed">
              <div>{invoice.business.address}</div>
              <div>{[invoice.business.phone, invoice.business.email].filter(Boolean).join(' · ')}</div>
            </div>
          </div>

          <div
            className="col-span-5 p-5 text-white flex flex-col justify-between"
            style={{ backgroundColor: accent }}
          >
            <div className="text-[11px] text-white/80 font-medium">{copy.docInvoice}</div>
            <div className="text-[24px] font-bold font-mono-tabular tracking-tight my-1">
              {invoice.invoiceNumber || '—'}
            </div>
            <div className="flex items-center justify-between text-[11px] text-white/85 pt-2 border-t border-white/25 tabular-nums">
              <span>{invoice.issueDate}</span>
              <span>→ {invoice.dueDate}</span>
            </div>
          </div>
        </div>

        {/* Structured Info Boxes */}
        <div className="grid grid-cols-12 gap-5 my-6">
          <div className="col-span-7 p-4 border border-slate-200">
            <div className="text-[11px] font-semibold text-slate-400 mb-1">{copy.docBillTo}</div>
            <div className="text-[15px] font-bold text-slate-900">{invoice.client.name || '—'}</div>
            {invoice.client.contactName && (
              <div className="text-[12px] text-slate-700">{invoice.client.contactName}</div>
            )}
            <div className="text-[11.5px] text-slate-600 mt-1">{invoice.client.address}</div>
            <div className="text-[11px] text-slate-500 mt-1">
              {[invoice.client.phone, invoice.client.email].filter(Boolean).join(' · ')}
            </div>
          </div>

          <div className="col-span-5 p-4 bg-slate-900 text-white flex flex-col justify-between">
            <div className="flex items-center justify-between text-[11px] text-slate-300">
              <span>{copy.docBalanceDue}</span>
              <span>{copy.statuses[invoice.status]}</span>
            </div>
            <div className="text-[25px] font-bold font-mono-tabular mt-2">
              {formatMoney(totals.balanceDue, invoice.currency)}
            </div>
            {invoice.showDualKhr && totals.effectiveExchangeRate && (
              <div className="text-[11px] text-slate-300 font-mono-tabular mt-1">
                {formatMoney(totals.balanceDueSecondary, totals.secondaryCurrency)}
              </div>
            )}
          </div>
        </div>

        {/* Grid Table */}
        <table className="w-full border-collapse text-left border border-slate-300 mt-4">
          <thead>
            <tr className="bg-slate-100 text-[11.5px] text-slate-800 border-b border-slate-300">
              <th className="py-2.5 px-3 font-bold border-r border-slate-200 w-10 text-center">
                {copy.docNo}
              </th>
              <th className="py-2.5 px-3 font-bold border-r border-slate-200">{copy.docDescription}</th>
              <th className="py-2.5 px-3 font-bold text-right border-r border-slate-200 w-20">
                {copy.docQty}
              </th>
              <th className="py-2.5 px-3 font-bold text-right border-r border-slate-200 w-28">
                {copy.docUnitPrice}
              </th>
              <th className="py-2.5 px-3 font-bold text-right w-32">{copy.docAmount}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-[12px]">
            {invoice.items.map((item, idx) => (
              <tr key={item.id}>
                <td className="py-3 px-3 text-center font-mono-tabular text-slate-500 border-r border-slate-200">
                  {idx + 1}
                </td>
                <td className="py-3 px-3 font-medium text-slate-900 border-r border-slate-200">
                  <ItemDescriptionCell item={item} imageSize={invoice.imageSizes?.itemImageSize} />
                </td>
                <td className="py-3 px-3 text-right tabular-nums text-slate-700 border-r border-slate-200">
                  {item.quantity}
                </td>
                <td className="py-3 px-3 text-right tabular-nums text-slate-700 border-r border-slate-200">
                  {formatMoney(item.unitPrice, invoice.currency)}
                </td>
                <td className="py-3 px-3 text-right font-semibold tabular-nums text-slate-950">
                  {formatMoney(calculateLineTotal(item), invoice.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="grid grid-cols-12 gap-8 mt-7">
          <div className="col-span-6 text-[11.5px] space-y-3">
            {(invoice.paymentBank || invoice.paymentQrDataUrl) && (
              <div className="p-4 border border-slate-200 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 mb-1.5">{copy.docPaymentInfo}</div>
                  <div className="text-slate-700">{invoice.paymentBank}</div>
                  <div className="text-slate-600">{invoice.paymentAccountName}</div>
                  <div className="font-mono-tabular font-semibold text-slate-900 mt-0.5">
                    {invoice.paymentAccountNumber}
                  </div>
                </div>
                <PaymentQrBlock invoice={invoice} copy={copy} compact />
              </div>
            )}
            {invoice.notes && <p className="text-slate-600 leading-relaxed">{invoice.notes}</p>}
          </div>
          <div className="col-span-6 p-4 bg-slate-50 border border-slate-200">
            <TotalsSummaryRows invoice={invoice} totals={totals} copy={copy} />
          </div>
        </div>

        <AttachedImagesBlock invoice={invoice} copy={copy} variant="bordered" />
        <OptionalFooterSignature invoice={invoice} copy={copy} />
      </div>

      <div className="pt-6 mt-8 border-t-2 border-slate-900 flex items-center justify-between text-[11px] text-slate-600">
        <span>{invoice.terms}</span>
        <span className="font-semibold text-slate-900">{invoice.business.name}</span>
      </div>
    </div>
  );
}

/**
 * Template 07: Khmer VAT Tax Invoice (វិក្កយបត្រអាករផ្លូវការ)
 */
export function KhmerTaxTemplate({ invoice, totals, copy }: TemplateProps) {
  const accent = invoice.accentColor;

  return (
    <div className="flex flex-col justify-between min-h-[1123px] p-10 bg-white text-slate-900">
      <div>
        {/* Official Supplier Masthead */}
        <div className="flex items-start justify-between gap-6 pb-5 border-b-2" style={{ borderColor: accent }}>
          <div className="flex items-start gap-4">
            <BrandLogo invoice={invoice} size="lg" />
            <div>
              <h1 className="text-[19px] font-bold text-slate-950 leading-snug">
                {invoice.business.name || '—'}
              </h1>
              <p className="text-[11.5px] text-slate-700 mt-1">{invoice.business.address}</p>
              {(invoice.business.phone || invoice.business.email) && (
                <p className="text-[11px] text-slate-600 mt-0.5">
                  {[
                    invoice.business.phone ? `${copy.phone}: ${invoice.business.phone}` : '',
                    invoice.business.email,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              )}
              <div className="mt-2 inline-flex items-center gap-2 text-[11.5px] font-semibold text-slate-900">
                <span>{copy.docTin}:</span>
                <span className="font-mono-tabular px-2 py-0.5 border border-slate-400">
                  {invoice.business.taxId || '—'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Centered Official Title */}
        <div className="text-center py-5">
          <h2 className="text-[22px] font-bold tracking-tight" style={{ color: accent }}>
            {invoice.language === 'km' ? 'វិក្កយបត្រអាករ' : 'TAX INVOICE'}
          </h2>
          <div className="text-[12px] font-semibold text-slate-500 mt-0.5">
            {invoice.language === 'km' ? 'TAX INVOICE' : 'វិក្កយបត្រអាករ'}
          </div>
        </div>

        {/* Two-box Customer + Invoice Meta */}
        <div className="grid grid-cols-12 gap-4 mb-6 text-[11.5px]">
          <div className="col-span-7 border border-slate-300 p-3.5 space-y-1">
            <div className="font-bold text-slate-900 mb-1">{copy.docBillTo}</div>
            <div>
              <span className="text-slate-500">{copy.clientName}: </span>
              <strong className="text-slate-950">{invoice.client.name || '—'}</strong>
            </div>
            {invoice.client.contactName && (
              <div>
                <span className="text-slate-500">{copy.clientContact}: </span>
                <span className="text-slate-800">{invoice.client.contactName}</span>
              </div>
            )}
            <div>
              <span className="text-slate-500">{copy.address}: </span>
              <span className="text-slate-800">{invoice.client.address || '—'}</span>
            </div>
            <div>
              <span className="text-slate-500">{copy.phone}: </span>
              <span className="text-slate-800">{invoice.client.phone || '—'}</span>
            </div>
            <div>
              <span className="text-slate-500">{copy.docTin}: </span>
              <span className="font-mono-tabular font-semibold text-slate-900">
                {invoice.client.taxId || '—'}
              </span>
            </div>
          </div>

          <div className="col-span-5 border border-slate-300 p-3.5 space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">{copy.docInvoiceNo}:</span>
              <span className="font-mono-tabular font-bold text-slate-950">
                {invoice.invoiceNumber || '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{copy.docIssueDate}:</span>
              <span className="tabular-nums font-medium">{invoice.issueDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{copy.docDueDate}:</span>
              <span className="tabular-nums font-medium">{invoice.dueDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{copy.docStatus}:</span>
              <span className="font-semibold" style={{ color: getStatusColor(invoice.status) }}>
                {copy.statuses[invoice.status]}
              </span>
            </div>
            {invoice.showDualKhr && (
              <div
                data-testid="tax-invoice-exchange-rate"
                className="flex justify-between pt-1.5 border-t border-slate-200 text-[11px]"
              >
                <span className="text-slate-500">{copy.docExchangeRateLabel}:</span>
                <span className="font-mono-tabular font-medium">
                  {totals.effectiveExchangeRate
                    ? formatExchangeRateFormula(
                        invoice.currency,
                        totals.secondaryCurrency,
                        totals.effectiveExchangeRate
                      )
                    : '—'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Formal Boxed Tax Table */}
        <table className="w-full border-collapse border border-slate-400 text-[12px]">
          <thead>
            <tr style={{ backgroundColor: `${accent}14` }} className="border-b border-slate-400">
              <th className="py-2.5 px-2.5 border-r border-slate-400 text-center w-12 font-bold">
                {copy.docNo}
              </th>
              <th className="py-2.5 px-3 border-r border-slate-400 text-left font-bold">
                {copy.docDescription}
              </th>
              <th className="py-2.5 px-2.5 border-r border-slate-400 text-right w-20 font-bold">
                {copy.docQty}
              </th>
              <th className="py-2.5 px-2.5 border-r border-slate-400 text-right w-28 font-bold">
                {copy.docUnitPrice}
              </th>
              <th className="py-2.5 px-3 text-right w-32 font-bold">{copy.docAmount}</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, idx) => (
              <tr key={item.id} className="border-b border-slate-300">
                <td className="py-2.5 px-2.5 border-r border-slate-300 text-center tabular-nums">
                  {idx + 1}
                </td>
                <td className="py-2.5 px-3 border-r border-slate-300 text-slate-900">
                  <ItemDescriptionCell item={item} imageSize={invoice.imageSizes?.itemImageSize} />
                </td>
                <td className="py-2.5 px-2.5 border-r border-slate-300 text-right tabular-nums">
                  {item.quantity}
                </td>
                <td className="py-2.5 px-2.5 border-r border-slate-300 text-right tabular-nums">
                  {formatMoney(item.unitPrice, invoice.currency)}
                </td>
                <td className="py-2.5 px-3 text-right font-semibold tabular-nums">
                  {formatMoney(calculateLineTotal(item), invoice.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals & Bank Details */}
        <div className="grid grid-cols-12 gap-6 mt-5">
          <div className="col-span-6 text-[11.5px] space-y-3">
            {(invoice.paymentBank || invoice.paymentQrDataUrl) && (
              <div className="p-3 border border-slate-300 bg-slate-50/70 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 mb-1">{copy.docPaymentInfo}</div>
                  <div>
                    {copy.docBank}: <strong>{invoice.paymentBank}</strong>
                  </div>
                  <div>
                    {copy.docAccountName}: {invoice.paymentAccountName}
                  </div>
                  <div>
                    {copy.docAccountNo}:{' '}
                    <strong className="font-mono-tabular">{invoice.paymentAccountNumber}</strong>
                  </div>
                </div>
                <PaymentQrBlock invoice={invoice} copy={copy} compact />
              </div>
            )}
            {invoice.notes && (
              <p className="text-[11px] text-slate-600 leading-relaxed">{invoice.notes}</p>
            )}
          </div>
          <div className="col-span-6 border border-slate-300 p-3.5">
            <TotalsSummaryRows invoice={invoice} totals={totals} copy={copy} />
          </div>
        </div>

        <AttachedImagesBlock invoice={invoice} copy={copy} variant="bordered" />
      </div>

      {/* Dual Signature Footer (Buyer & Seller) */}
      <div className="grid grid-cols-2 gap-12 pt-10 mt-8">
        <div className="text-center flex flex-col justify-end">
          <div className="h-14 border-b border-slate-400 mx-6 mb-2" />
          <div className="text-[12px] font-semibold text-slate-900">{copy.docBuyerSignature}</div>
          <div className="text-[10.5px] text-slate-500 mt-0.5">
            {invoice.language === 'km' ? 'កាលបរិច្ឆេទ / Date: ____ / ____ / 20__' : 'Date: ____ / ____ / 20__'}
          </div>
        </div>
        <div className="text-center flex flex-col justify-end">
          <div className="min-h-14 flex items-end justify-center border-b border-slate-400 mx-6 mb-2 pb-1">
            <SignatureStampImage invoice={invoice} align="center" />
          </div>
          <div className="text-[12px] font-semibold text-slate-900">{copy.docSellerSignature}</div>
          <div className="text-[10.5px] text-slate-500 mt-0.5">
            {invoice.language === 'km' ? 'កាលបរិច្ឆេទ / Date: ____ / ____ / 20__' : 'Date: ____ / ____ / 20__'}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Template 08: Compact Ledger (High-Density Accounting Sheet)
 */
export function CompactLedgerTemplate({ invoice, totals, copy }: TemplateProps) {
  return (
    <div className="flex flex-col justify-between min-h-[1123px] p-9 bg-white text-slate-900">
      <div>
        {/* Dense Accounting Masthead */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-900">
          <div className="flex items-start gap-3">
            {invoice.logoDataUrl && <BrandLogo invoice={invoice} size="sm" />}
            <div>
              <div className="text-[16px] font-bold text-slate-950">{invoice.business.name || '—'}</div>
              <div className="text-[11px] text-slate-600 mt-0.5">{invoice.business.address}</div>
              <div className="text-[10.5px] text-slate-500 font-mono-tabular mt-0.5">
                {[invoice.business.phone, invoice.business.email, invoice.business.taxId ? `TIN ${invoice.business.taxId}` : '']
                  .filter(Boolean)
                  .join(' | ')}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[18px] font-bold font-mono-tabular text-slate-950">
              {copy.docInvoice} #{invoice.invoiceNumber || '—'}
            </div>
            <div className="text-[11px] font-mono-tabular text-slate-600 mt-1">
              {copy.docIssueDate}: {invoice.issueDate} | {copy.docDueDate}: {invoice.dueDate}
            </div>
          </div>
        </div>

        {/* Compact Strip */}
        <div className="grid grid-cols-12 gap-4 py-4 border-b border-slate-300 text-[11.5px]">
          <div className="col-span-6">
            <span className="text-slate-400 font-mono-tabular mr-2">{copy.docBillTo}:</span>
            <span className="font-semibold text-slate-950">{invoice.client.name || '—'}</span>
            {invoice.client.address && (
              <div className="text-[11px] text-slate-600 mt-0.5">{invoice.client.address}</div>
            )}
          </div>
          <div className="col-span-3">
            <div className="text-[10.5px] text-slate-400">{copy.docStatus}</div>
            <div className="font-semibold mt-0.5" style={{ color: getStatusColor(invoice.status) }}>
              {copy.statuses[invoice.status]}
            </div>
          </div>
          <div className="col-span-3 text-right">
            <div className="text-[10.5px] text-slate-400">{copy.docBalanceDue}</div>
            <div className="text-[17px] font-bold font-mono-tabular text-slate-950">
              {formatMoney(totals.balanceDue, invoice.currency)}
            </div>
          </div>
        </div>

        {/* High-Density Monospace Ledger */}
        <table className="w-full border-collapse text-left mt-5">
          <thead>
            <tr className="bg-slate-100 border-y border-slate-400 text-[10.5px] font-mono-tabular text-slate-700">
              <th className="py-2 px-2 w-10 text-center">ITEM</th>
              <th className="py-2 px-2">{copy.docDescription}</th>
              <th className="py-2 px-2 text-right w-16">{copy.docQty}</th>
              <th className="py-2 px-2 text-right w-28">{copy.docUnitPrice}</th>
              <th className="py-2 px-2 text-right w-32">{copy.docAmount}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-[11.5px]">
            {invoice.items.map((item, idx) => (
              <tr key={item.id}>
                <td className="py-2 px-2 text-center font-mono-tabular text-slate-500">
                  {String(idx + 1).padStart(3, '0')}
                </td>
                <td className="py-2 px-2 text-slate-900">
                  <ItemDescriptionCell
                    item={item}
                    compact
                    imageSize={invoice.imageSizes?.itemImageSize}
                  />
                </td>
                <td className="py-2 px-2 text-right font-mono-tabular text-slate-700">
                  {item.quantity}
                </td>
                <td className="py-2 px-2 text-right font-mono-tabular text-slate-700">
                  {formatMoney(item.unitPrice, invoice.currency)}
                </td>
                <td className="py-2 px-2 text-right font-mono-tabular font-semibold text-slate-950">
                  {formatMoney(calculateLineTotal(item), invoice.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="grid grid-cols-12 gap-6 mt-6 pt-4 border-t border-slate-400">
          <div className="col-span-6 text-[11px] space-y-2 text-slate-600">
            {(invoice.paymentBank || invoice.paymentAccountNumber || invoice.paymentQrDataUrl) && (
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="font-semibold text-slate-900">{copy.docPaymentInfo}: </span>
                  <span>
                    {[invoice.paymentBank, invoice.paymentAccountName].filter(Boolean).join(' / ')}
                    {(invoice.paymentBank || invoice.paymentAccountName) &&
                    invoice.paymentAccountNumber
                      ? ' / '
                      : ''}
                    {invoice.paymentAccountNumber && (
                      <strong className="font-mono-tabular text-slate-900">
                        {invoice.paymentAccountNumber}
                      </strong>
                    )}
                  </span>
                </div>
                <PaymentQrBlock invoice={invoice} copy={copy} compact />
              </div>
            )}
            {invoice.notes && <div>{invoice.notes}</div>}
          </div>
          <div className="col-span-6">
            <TotalsSummaryRows
              invoice={invoice}
              totals={totals}
              copy={copy}
              mono
              highlightTotal={false}
            />
          </div>
        </div>

        <AttachedImagesBlock invoice={invoice} copy={copy} variant="bordered" />
        <OptionalFooterSignature invoice={invoice} copy={copy} mono />
      </div>

      <div className="pt-5 border-t border-slate-300 flex items-center justify-between text-[10.5px] font-mono-tabular text-slate-500">
        <span>{invoice.terms}</span>
        <span>{invoice.invoiceNumber}</span>
      </div>
    </div>
  );
}

/**
 * Template 09: Soft Nordic
 */
export function SoftNordicTemplate({ invoice, totals, copy }: TemplateProps) {
  const accent = invoice.accentColor;

  return (
    <div className="flex flex-col justify-between min-h-[1123px] p-10 bg-white text-slate-800">
      <div>
        {/* Soft Tinted Header Surface */}
        <div
          className="rounded-xl p-7 flex items-start justify-between gap-6"
          style={{ backgroundColor: `${accent}10` }}
        >
          <div className="flex items-start gap-4">
            <BrandLogo invoice={invoice} size="md" />
            <div>
              <h1 className="text-[19px] font-bold text-slate-900">{invoice.business.name || '—'}</h1>
              <p className="text-[11.5px] text-slate-600 mt-1 max-w-xs leading-relaxed">
                {invoice.business.address}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                {[invoice.business.phone, invoice.business.email].filter(Boolean).join(' · ')}
              </p>
            </div>
          </div>

          <div className="text-right">
            <div className="text-[24px] font-bold tracking-tight" style={{ color: accent }}>
              {copy.docInvoice}
            </div>
            <div className="font-mono-tabular text-[13px] font-semibold text-slate-800 mt-1">
              {invoice.invoiceNumber || '—'}
            </div>
            <div className="text-[11px] text-slate-500 mt-2 tabular-nums">
              {copy.docIssueDate}: {invoice.issueDate}
            </div>
            <div className="text-[11px] text-slate-500 tabular-nums">
              {copy.docDueDate}: {invoice.dueDate}
            </div>
          </div>
        </div>

        {/* Client & Status Row */}
        <div className="grid grid-cols-12 gap-6 py-7 px-2">
          <div className="col-span-8">
            <div className="text-[11px] font-medium text-slate-400 mb-1">{copy.docBillTo}</div>
            <div className="text-[15px] font-semibold text-slate-900">
              {invoice.client.name || '—'}
            </div>
            {invoice.client.contactName && (
              <div className="text-[12px] text-slate-600">{invoice.client.contactName}</div>
            )}
            <div className="text-[11.5px] text-slate-500 mt-1">{invoice.client.address}</div>
          </div>
          <div className="col-span-4 text-right flex flex-col justify-center">
            <div className="text-[11px] text-slate-400">{copy.docStatus}</div>
            <div
              className="text-[13px] font-semibold mt-0.5"
              style={{ color: getStatusColor(invoice.status) }}
            >
              {copy.statuses[invoice.status]}
            </div>
          </div>
        </div>

        {/* Soft Alternating Table */}
        <div className="rounded-xl overflow-hidden border border-slate-200/80">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-50 text-[11.5px] text-slate-500 border-b border-slate-200">
                <th className="py-3 px-4 font-semibold">{copy.docDescription}</th>
                <th className="py-3 px-3 font-semibold text-right w-20">{copy.docQty}</th>
                <th className="py-3 px-3 font-semibold text-right w-28">{copy.docUnitPrice}</th>
                <th className="py-3 px-4 font-semibold text-right w-32">{copy.docAmount}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[12px]">
              {invoice.items.map((item, idx) => (
                <tr key={item.id} className={idx % 2 === 1 ? 'bg-slate-50/50' : 'bg-white'}>
                  <td className="py-3.5 px-4 font-medium text-slate-900">
                    <ItemDescriptionCell item={item} imageSize={invoice.imageSizes?.itemImageSize} />
                  </td>
                  <td className="py-3.5 px-3 text-right text-slate-600 tabular-nums">
                    {item.quantity}
                  </td>
                  <td className="py-3.5 px-3 text-right text-slate-600 tabular-nums">
                    {formatMoney(item.unitPrice, invoice.currency)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-semibold text-slate-900 tabular-nums">
                    {formatMoney(calculateLineTotal(item), invoice.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Bottom Panel */}
        <div className="grid grid-cols-12 gap-6 mt-7">
          {invoice.paymentBank ||
          invoice.paymentAccountNumber ||
          invoice.paymentQrDataUrl ||
          invoice.notes ? (
            <div className="col-span-6 p-5 rounded-xl bg-slate-50 text-[11.5px] space-y-2.5">
              {(invoice.paymentBank || invoice.paymentAccountNumber || invoice.paymentQrDataUrl) && (
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 mb-1">{copy.docPaymentInfo}</div>
                    <div className="text-slate-600">{invoice.paymentBank}</div>
                    <div className="text-slate-600">{invoice.paymentAccountName}</div>
                    <div className="font-mono-tabular font-semibold text-slate-900 mt-0.5">
                      {invoice.paymentAccountNumber}
                    </div>
                  </div>
                  <PaymentQrBlock invoice={invoice} copy={copy} compact />
                </div>
              )}
              {invoice.notes && <p className="text-slate-500 leading-relaxed pt-1">{invoice.notes}</p>}
            </div>
          ) : (
            <div className="col-span-6" />
          )}

          <div
            className="col-span-6 p-5 rounded-xl"
            style={{ backgroundColor: `${accent}0C` }}
          >
            <TotalsSummaryRows invoice={invoice} totals={totals} copy={copy} />
          </div>
        </div>

        <AttachedImagesBlock invoice={invoice} copy={copy} variant="soft" />
        <OptionalFooterSignature invoice={invoice} copy={copy} />
      </div>

      <div className="pt-6 text-center text-[11px] text-slate-400">
        {invoice.terms}
      </div>
    </div>
  );
}

/**
 * Template 10: Brutalist Mono (Architectural Grid)
 */
export function BrutalistMonoTemplate({ invoice, totals, copy }: TemplateProps) {
  const accent = invoice.accentColor;

  return (
    <div className="flex flex-col justify-between min-h-[1123px] p-9 bg-white text-slate-950">
      <div className="border-2 border-slate-950">
        {/* Top Cell Grid */}
        <div className="grid grid-cols-12 border-b-2 border-slate-950">
          <div className="col-span-7 p-6 border-r-2 border-slate-950">
            <div className="flex items-center gap-3">
              <BrandLogo invoice={invoice} size="sm" />
              <h1 className="text-[18px] font-bold tracking-tight">{invoice.business.name || '—'}</h1>
            </div>
            <p className="text-[11px] text-slate-700 mt-3 leading-relaxed">
              {invoice.business.address}
            </p>
            <p className="text-[10.5px] font-mono-tabular text-slate-600 mt-1">
              {[invoice.business.phone, invoice.business.email].filter(Boolean).join(' / ')}
            </p>
          </div>

          <div className="col-span-5 p-6 flex flex-col justify-between bg-slate-950 text-white">
            <div className="flex items-center justify-between text-[11px] font-mono-tabular text-slate-300">
              <span>{copy.docInvoice}</span>
              <span>{copy.statuses[invoice.status]}</span>
            </div>
            <div className="text-[22px] font-bold font-mono-tabular tracking-tight mt-2">
              {invoice.invoiceNumber || '—'}
            </div>
            <div className="text-[10.5px] font-mono-tabular text-slate-300 mt-2">
              {invoice.issueDate} → {invoice.dueDate}
            </div>
          </div>
        </div>

        {/* Client & Amount Row */}
        <div className="grid grid-cols-12 border-b-2 border-slate-950">
          <div className="col-span-7 p-5 border-r-2 border-slate-950 text-[12px]">
            <div className="text-[10px] font-mono-tabular text-slate-500 mb-1">{copy.docBillTo}</div>
            <div className="font-bold text-[14.5px]">{invoice.client.name || '—'}</div>
            {invoice.client.contactName && <div className="text-slate-700">{invoice.client.contactName}</div>}
            <div className="text-[11px] text-slate-600 mt-1">{invoice.client.address}</div>
          </div>
          <div className="col-span-5 p-5 flex flex-col justify-center">
            <div className="text-[10px] font-mono-tabular text-slate-500">{copy.docBalanceDue}</div>
            <div className="text-[24px] font-bold font-mono-tabular mt-1" style={{ color: accent }}>
              {formatMoney(totals.balanceDue, invoice.currency)}
            </div>
          </div>
        </div>

        {/* Line Items Grid */}
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b-2 border-slate-950 bg-slate-100 text-[10.5px] font-mono-tabular">
              <th className="py-2.5 px-3 border-r border-slate-950 w-10 text-center">#</th>
              <th className="py-2.5 px-3 border-r border-slate-950">{copy.docDescription}</th>
              <th className="py-2.5 px-3 border-r border-slate-950 text-right w-18">{copy.docQty}</th>
              <th className="py-2.5 px-3 border-r border-slate-950 text-right w-28">
                {copy.docUnitPrice}
              </th>
              <th className="py-2.5 px-3 text-right w-32">{copy.docAmount}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-950 text-[12px]">
            {invoice.items.map((item, idx) => (
              <tr key={item.id}>
                <td className="py-3 px-3 border-r border-slate-950 text-center font-mono-tabular">
                  {String(idx + 1).padStart(2, '0')}
                </td>
                <td className="py-3 px-3 border-r border-slate-950 font-medium">
                  <ItemDescriptionCell
                    item={item}
                    compact
                    imageSize={invoice.imageSizes?.itemImageSize}
                  />
                </td>
                <td className="py-3 px-3 border-r border-slate-950 text-right font-mono-tabular">
                  {item.quantity}
                </td>
                <td className="py-3 px-3 border-r border-slate-950 text-right font-mono-tabular">
                  {formatMoney(item.unitPrice, invoice.currency)}
                </td>
                <td className="py-3 px-3 text-right font-bold font-mono-tabular">
                  {formatMoney(calculateLineTotal(item), invoice.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Footer Split inside Border */}
        <div className="grid grid-cols-12 border-t-2 border-slate-950">
          <div className="col-span-6 p-5 border-r-2 border-slate-950 text-[11px] space-y-2.5">
            {(invoice.paymentBank || invoice.paymentQrDataUrl) && (
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-mono-tabular font-bold text-[10.5px] mb-1">
                    {copy.docPaymentInfo}
                  </div>
                  <div>{invoice.paymentBank}</div>
                  <div>{invoice.paymentAccountName}</div>
                  <div className="font-mono-tabular font-bold">{invoice.paymentAccountNumber}</div>
                </div>
                <PaymentQrBlock invoice={invoice} copy={copy} compact />
              </div>
            )}
            {invoice.notes && <p className="text-slate-600 leading-relaxed">{invoice.notes}</p>}
          </div>
          <div className="col-span-6 p-5">
            <TotalsSummaryRows invoice={invoice} totals={totals} copy={copy} mono />
          </div>
        </div>

        {invoice.attachedImages && invoice.attachedImages.length > 0 && (
          <div className="p-5 border-t-2 border-slate-950 [&>div]:mt-0 [&>div]:pt-0 [&>div]:border-t-0">
            <AttachedImagesBlock invoice={invoice} copy={copy} variant="mono" />
          </div>
        )}
      </div>

      <OptionalFooterSignature invoice={invoice} copy={copy} mono />

      <div className="pt-4 flex items-center justify-between text-[10.5px] font-mono-tabular text-slate-500">
        <span>{invoice.terms}</span>
        <span>
          {invoice.business.taxId ? `${copy.docTin}: ${invoice.business.taxId}` : invoice.invoiceNumber}
        </span>
      </div>
    </div>
  );
}
