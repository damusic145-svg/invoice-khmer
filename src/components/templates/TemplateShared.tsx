import type { InvoiceData, InvoiceStatus, InvoiceTotals, LineItem } from '../../types/invoice';
import type { UiCopy } from '../../utils/i18n';
import {
  getAttachedImageWidthCss,
  resolveAttachedImageDimensions,
  resolveImageSizes,
} from '../../utils/imageUtils';
import { formatExchangeRateFormula } from '../../utils/exchangeRate';
import { formatMoney } from '../../utils/invoiceMath';

export interface TemplateProps {
  invoice: InvoiceData;
  totals: InvoiceTotals;
  copy: UiCopy;
}

export function BrandLogo({
  invoice,
  inverted = false,
  size = 'md',
}: {
  invoice: InvoiceData;
  inverted?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dim = size === 'sm' ? 'h-9 w-9 text-sm' : size === 'lg' ? 'h-14 w-14 text-lg' : 'h-11 w-11 text-base';
  const { logoHeight } = resolveImageSizes(invoice.imageSizes);

  if (invoice.logoDataUrl) {
    return (
      <img
        src={invoice.logoDataUrl}
        alt={invoice.business.name || 'Company Logo'}
        referrerPolicy="no-referrer"
        data-testid="invoice-brand-logo"
        style={{ height: `${logoHeight}px`, maxWidth: '100%' }}
        className="w-auto object-contain shrink-0"
      />
    );
  }

  const trimmedName = invoice.business.name.trim();
  if (!trimmedName) {
    return null;
  }

  const initials = trimmedName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase();

  return (
    <div
      className={`${dim} flex items-center justify-center font-bold tracking-tight shrink-0 rounded`}
      style={{
        backgroundColor: inverted ? 'rgba(255,255,255,0.16)' : invoice.accentColor,
        color: '#FFFFFF',
      }}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

export function ItemDescriptionCell({
  item,
  compact = false,
  imageSize,
}: {
  item: LineItem;
  compact?: boolean;
  imageSize?: number;
}) {
  if (!item.imageDataUrl) {
    return <>{item.description || '—'}</>;
  }

  const resolvedSize =
    imageSize !== undefined
      ? resolveImageSizes({ itemImageSize: imageSize }).itemImageSize
      : compact
        ? 32
        : 44;

  return (
    <div className="flex items-center gap-3">
      <img
        src={item.imageDataUrl}
        alt={item.description || 'Item photo'}
        referrerPolicy="no-referrer"
        data-testid="invoice-item-image"
        style={{ width: `${resolvedSize}px`, height: `${resolvedSize}px` }}
        className="rounded object-cover border border-slate-200 bg-slate-50 shrink-0"
      />
      <span>{item.description || '—'}</span>
    </div>
  );
}

export function PaymentQrBlock({
  invoice,
  copy,
  inverted = false,
  compact = false,
}: {
  invoice: InvoiceData;
  copy: UiCopy;
  inverted?: boolean;
  compact?: boolean;
}) {
  if (!invoice.paymentQrDataUrl) return null;

  const { qrSize } = resolveImageSizes(invoice.imageSizes);

  return (
    <div
      className={`shrink-0 max-w-full flex flex-col ${inverted ? 'items-start' : 'items-center'}`}
      data-testid="invoice-payment-qr"
    >
      <div
        className={`bg-white max-w-full ${compact ? 'p-1' : 'p-1.5'} rounded border ${
          inverted ? 'border-white/30' : 'border-slate-200'
        }`}
      >
        <img
          src={invoice.paymentQrDataUrl}
          alt={copy.docScanToPay}
          referrerPolicy="no-referrer"
          data-testid="invoice-payment-qr-img"
          style={{ width: `${qrSize}px`, height: `${qrSize}px` }}
          className="max-w-full object-contain block"
        />
      </div>
      <span
        className={`text-[9.5px] mt-1 font-medium ${
          inverted ? 'text-white/80' : 'text-slate-500'
        }`}
      >
        {copy.docScanToPay}
      </span>
    </div>
  );
}

export function SignatureStampImage({
  invoice,
  align = 'right',
}: {
  invoice: InvoiceData;
  align?: 'center' | 'right';
}) {
  if (!invoice.signatureDataUrl) return null;

  const { signatureHeight } = resolveImageSizes(invoice.imageSizes);

  return (
    <div
      className={`flex ${align === 'center' ? 'justify-center' : 'justify-end'} mb-1`}
      data-testid="invoice-signature-image"
    >
      <img
        src={invoice.signatureDataUrl}
        alt={invoice.business.name || 'Signature'}
        referrerPolicy="no-referrer"
        data-testid="invoice-signature-img"
        style={{
          height: `${signatureHeight}px`,
          maxWidth: `${Math.round(signatureHeight * 3)}px`,
        }}
        className="w-auto max-w-full object-contain"
      />
    </div>
  );
}

export function OptionalFooterSignature({
  invoice,
  copy,
  mono = false,
}: {
  invoice: InvoiceData;
  copy: UiCopy;
  mono?: boolean;
}) {
  if (!invoice.signatureDataUrl) return null;

  return (
    <div className="flex justify-end mt-6">
      <div className="text-right">
        <SignatureStampImage invoice={invoice} align="right" />
        <div className="w-40 border-t border-slate-300 pt-1 text-[10.5px] text-slate-500">
          <span className={mono ? 'font-mono-tabular' : ''}>{copy.docSellerSignature}</span>
        </div>
      </div>
    </div>
  );
}

export function AttachedImagesBlock({
  invoice,
  copy,
  variant = 'default',
}: {
  invoice: InvoiceData;
  copy: UiCopy;
  variant?: 'default' | 'bordered' | 'soft' | 'mono' | 'serif';
}) {
  const images = invoice.attachedImages ?? [];
  if (images.length === 0) return null;

  const headingCls =
    variant === 'serif'
      ? 'font-display-serif text-[13px] font-semibold text-slate-900 mb-2.5'
      : variant === 'mono'
        ? 'font-mono-tabular text-[10.5px] font-bold text-slate-900 mb-2.5'
        : 'text-[11.5px] font-semibold text-slate-800 mb-2.5';

  const frameCls =
    variant === 'bordered'
      ? 'border border-slate-300 bg-white'
      : variant === 'mono'
        ? 'border border-slate-950 bg-white'
        : variant === 'soft'
          ? 'rounded-xl overflow-hidden border border-slate-200/80 bg-slate-50/40'
          : 'rounded overflow-hidden border border-slate-200 bg-white';

  return (
    <div className="mt-7 pt-5 border-t border-slate-200" data-testid="invoice-attached-images">
      <div className={headingCls}>{copy.docAttachedImages}</div>
      <div className="flex flex-wrap gap-3.5 items-start">
        {images.map((img, idx) => {
          const { widthPercent, heightPx } = resolveAttachedImageDimensions(img);
          const widthCss = getAttachedImageWidthCss(widthPercent, 14);
          return (
            <figure
              key={img.id}
              data-testid={`invoice-attached-figure-${idx}`}
              style={{ width: widthCss }}
              className={`${frameCls} break-inside-avoid shrink-0 max-w-full`}
            >
              <div
                style={{ height: `${heightPx}px` }}
                className="w-full bg-slate-50 overflow-hidden"
              >
                <img
                  src={img.dataUrl}
                  alt={img.caption || `${copy.docAttachedImages} ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  data-testid={`invoice-attached-img-${idx}`}
                  className="w-full h-full object-cover block"
                />
              </div>
              {img.caption.trim() && (
                <figcaption
                  className={`px-2.5 py-1.5 text-[10.5px] text-slate-600 leading-snug ${
                    variant === 'mono'
                      ? 'font-mono-tabular border-t border-slate-950'
                      : 'border-t border-slate-100'
                  }`}
                >
                  {img.caption}
                </figcaption>
              )}
            </figure>
          );
        })}
      </div>
    </div>
  );
}

export function getStatusColor(status: InvoiceStatus): string {
  switch (status) {
    case 'paid':
      return '#15803D';
    case 'overdue':
      return '#B91C1C';
    case 'unpaid':
      return '#B45309';
    case 'draft':
    default:
      return '#475569';
  }
}

export function TotalsSummaryRows({
  invoice,
  totals,
  copy,
  mono = false,
  highlightTotal = true,
  accentHex,
}: {
  invoice: InvoiceData;
  totals: InvoiceTotals;
  copy: UiCopy;
  mono?: boolean;
  highlightTotal?: boolean;
  accentHex?: string;
}) {
  const numCls = mono ? 'font-mono-tabular' : 'tabular-nums';
  const accent = accentHex ?? invoice.accentColor;

  return (
    <div className="space-y-1.5 text-[12px]">
      <div className="flex items-center justify-between text-slate-600">
        <span>{copy.docSubtotal}</span>
        <span className={`font-medium text-slate-900 ${numCls}`}>
          {formatMoney(totals.subtotal, invoice.currency)}
        </span>
      </div>

      {totals.discountAmount > 0 && (
        <div className="flex items-center justify-between text-slate-600">
          <span>
            {copy.docDiscount}
            {invoice.discountType === 'percent' ? ` (${invoice.discountValue}%)` : ''}
          </span>
          <span className={`font-medium text-slate-900 ${numCls}`}>
            -{formatMoney(totals.discountAmount, invoice.currency)}
          </span>
        </div>
      )}

      {invoice.taxRate > 0 && (
        <div className="flex items-center justify-between text-slate-600">
          <span>
            {copy.docTax} ({invoice.taxRate}%)
          </span>
          <span className={`font-medium text-slate-900 ${numCls}`}>
            {formatMoney(totals.taxAmount, invoice.currency)}
          </span>
        </div>
      )}

      {totals.shippingFee > 0 && (
        <div className="flex items-center justify-between text-slate-600">
          <span>{copy.docShipping}</span>
          <span className={`font-medium text-slate-900 ${numCls}`}>
            {formatMoney(totals.shippingFee, invoice.currency)}
          </span>
        </div>
      )}

      <div
        className={`flex items-center justify-between pt-2.5 mt-2 border-t ${
          highlightTotal ? 'border-slate-300' : 'border-slate-200'
        }`}
      >
        <span className="font-semibold text-[13px] text-slate-900">{copy.docGrandTotal}</span>
        <span
          className={`font-bold text-[15px] ${numCls}`}
          style={{ color: highlightTotal ? accent : '#0F172A' }}
        >
          {formatMoney(totals.grandTotal, invoice.currency)}
        </span>
      </div>

      {invoice.showDualKhr && (
        <div
          data-testid="invoice-converted-total"
          className="flex items-center justify-between gap-2 text-[11px] text-slate-500"
        >
          <span>
            {totals.secondaryCurrency === 'KHR'
              ? copy.docGrandTotalKhr
              : `${copy.docTotalInCurrency} ${totals.secondaryCurrency}`}{' '}
            (
            {totals.effectiveExchangeRate
              ? formatExchangeRateFormula(
                  invoice.currency,
                  totals.secondaryCurrency,
                  totals.effectiveExchangeRate
                )
              : '—'}
            )
          </span>
          <span className={`font-medium text-slate-700 whitespace-nowrap ${numCls}`}>
            {totals.effectiveExchangeRate
              ? formatMoney(totals.grandTotalSecondary, totals.secondaryCurrency)
              : '—'}
          </span>
        </div>
      )}

      {totals.amountPaid > 0 && (
        <>
          <div className="flex items-center justify-between text-slate-600 pt-1">
            <span>{copy.docAmountPaid}</span>
            <span className={`font-medium text-slate-900 ${numCls}`}>
              -{formatMoney(totals.amountPaid, invoice.currency)}
            </span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-200">
            <span className="font-semibold text-slate-900">{copy.docBalanceDue}</span>
            <span className={`font-bold text-[14px] text-slate-900 ${numCls}`}>
              {formatMoney(totals.balanceDue, invoice.currency)}
            </span>
          </div>
          {invoice.showDualKhr && totals.effectiveExchangeRate && (
            <div
              data-testid="invoice-converted-balance"
              className="flex items-center justify-between text-[11px] text-slate-500"
            >
              <span>
                {copy.docBalanceDueInCurrency} {totals.secondaryCurrency}
              </span>
              <span className={`font-medium text-slate-700 whitespace-nowrap ${numCls}`}>
                {formatMoney(totals.balanceDueSecondary, totals.secondaryCurrency)}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}
