import type {
  CurrencyCode,
  InvoiceData,
  InvoiceTotals,
  LineItem,
  ValidationErrors,
} from '../types/invoice';
import {
  convertCurrencyAmount,
  isValidExchangeRate,
  resolveSecondaryCurrency,
} from './exchangeRate';
import { getCopy } from './i18n';
import { DEFAULT_IMAGE_SIZES } from './imageUtils';

export function roundCurrency(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateLineTotal(item: Pick<LineItem, 'quantity' | 'unitPrice'>): number {
  const qty = Number.isFinite(item.quantity) ? Math.max(0, item.quantity) : 0;
  const price = Number.isFinite(item.unitPrice) ? Math.max(0, item.unitPrice) : 0;
  return roundCurrency(qty * price);
}

export function calculateInvoiceTotals(invoice: InvoiceData): InvoiceTotals {
  const subtotal = roundCurrency(
    invoice.items.reduce((sum, item) => sum + calculateLineTotal(item), 0)
  );

  const rawDiscount = Number.isFinite(invoice.discountValue) ? Math.max(0, invoice.discountValue) : 0;
  const discountAmount =
    invoice.discountType === 'percent'
      ? roundCurrency(subtotal * (Math.min(100, rawDiscount) / 100))
      : roundCurrency(Math.min(subtotal, rawDiscount));

  const taxableAmount = roundCurrency(Math.max(0, subtotal - discountAmount));
  const taxRate = Number.isFinite(invoice.taxRate) ? Math.max(0, invoice.taxRate) : 0;
  const taxAmount = roundCurrency(taxableAmount * (taxRate / 100));

  const shippingFee = Number.isFinite(invoice.shippingFee) ? Math.max(0, invoice.shippingFee) : 0;
  const grandTotal = roundCurrency(taxableAmount + taxAmount + shippingFee);

  const amountPaid = Number.isFinite(invoice.amountPaid) ? Math.max(0, invoice.amountPaid) : 0;
  const balanceDue = roundCurrency(Math.max(0, grandTotal - amountPaid));

  const secondaryCurrency = resolveSecondaryCurrency(invoice.currency, invoice.secondaryCurrency);
  const effectiveExchangeRate = isValidExchangeRate(invoice.exchangeRateKhr)
    ? invoice.exchangeRateKhr
    : null;

  const grandTotalSecondary = effectiveExchangeRate
    ? convertCurrencyAmount(grandTotal, invoice.currency, secondaryCurrency, effectiveExchangeRate)
    : 0;
  const balanceDueSecondary = effectiveExchangeRate
    ? convertCurrencyAmount(balanceDue, invoice.currency, secondaryCurrency, effectiveExchangeRate)
    : 0;

  const khrRate = effectiveExchangeRate ?? 4100;
  const grandTotalKhr =
    invoice.currency === 'KHR'
      ? Math.round(grandTotal)
      : secondaryCurrency === 'KHR' && effectiveExchangeRate
        ? grandTotalSecondary
        : Math.round(grandTotal * khrRate);
  const balanceDueKhr =
    invoice.currency === 'KHR'
      ? Math.round(balanceDue)
      : secondaryCurrency === 'KHR' && effectiveExchangeRate
        ? balanceDueSecondary
        : Math.round(balanceDue * khrRate);

  return {
    subtotal,
    discountAmount,
    taxableAmount,
    taxAmount,
    shippingFee,
    grandTotal,
    amountPaid,
    balanceDue,
    secondaryCurrency,
    effectiveExchangeRate,
    grandTotalSecondary,
    balanceDueSecondary,
    grandTotalKhr,
    balanceDueKhr,
  };
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (currency === 'KHR') {
    const formatted = Math.round(safe).toLocaleString('en-US');
    return `${formatted} ៛`;
  }
  const symbols: Record<Exclude<CurrencyCode, 'KHR'>, string> = {
    USD: '$',
    EUR: '€',
  };
  const formatted = safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${symbols[currency]}${formatted}`;
}

export function formatKhr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${safe.toLocaleString('en-US')} ៛`;
}

export function validateInvoice(invoice: InvoiceData): ValidationErrors {
  const copy = getCopy(invoice.language);
  const errors: ValidationErrors = {};

  if (!invoice.invoiceNumber.trim()) {
    errors.invoiceNumber = copy.errInvoiceNumber;
  }
  if (!invoice.business.name.trim()) {
    errors.businessName = copy.errBusinessName;
  }
  if (!invoice.client.name.trim()) {
    errors.clientName = copy.errClientName;
  }

  const hasValidItem =
    invoice.items.length > 0 &&
    invoice.items.some(
      (item) =>
        item.description.trim().length > 0 &&
        Number.isFinite(item.quantity) &&
        item.quantity > 0 &&
        Number.isFinite(item.unitPrice) &&
        item.unitPrice >= 0
    );

  if (!hasValidItem) {
    errors.items = copy.errItems;
  }

  if (invoice.showDualKhr && !isValidExchangeRate(invoice.exchangeRateKhr)) {
    errors.exchangeRate = copy.errExchangeRate;
  }

  return errors;
}

export function hasValidationErrors(errors: ValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function generateNextInvoiceNumber(existingNumbers: string[]): string {
  const year = new Date().getFullYear();
  let maxSeq = 0;
  for (const num of existingNumbers) {
    const match = num.match(/(\d+)$/);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > maxSeq) {
        maxSeq = parsed;
      }
    }
  }
  const next = String(maxSeq + 1).padStart(3, '0');
  return `INV-${year}-${next}`;
}

export function createBlankInvoice(
  nextNumber?: string,
  language: 'km' | 'en' = 'km',
  initialExchangeRate = 4100
): InvoiceData {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const due = new Date(now.getTime() + 14 * 86400000).toISOString().slice(0, 10);
  const defaultNumber = nextNumber ?? `INV-${now.getFullYear()}-001`;
  const safeRate = isValidExchangeRate(initialExchangeRate) ? initialExchangeRate : 4100;

  return {
    id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    templateId: 'classic-corporate',
    accentColor: '#1D4ED8',
    language,
    currency: 'USD',
    secondaryCurrency: 'KHR',
    showDualKhr: true,
    exchangeRateKhr: safeRate,
    invoiceNumber: defaultNumber,
    issueDate: today,
    dueDate: due,
    status: 'unpaid',
    logoDataUrl: null,
    paymentQrDataUrl: null,
    signatureDataUrl: null,
    attachedImages: [],
    imageSizes: { ...DEFAULT_IMAGE_SIZES },
    business: {
      name: '',
      address: '',
      phone: '',
      email: '',
      website: '',
      taxId: '',
    },
    client: {
      name: '',
      contactName: '',
      address: '',
      phone: '',
      email: '',
      taxId: '',
    },
    items: [
      {
        id: `item-${Date.now()}-1`,
        description: '',
        quantity: 1,
        unitPrice: 0,
        imageDataUrl: null,
      },
    ],
    taxRate: 0,
    discountType: 'percent',
    discountValue: 0,
    shippingFee: 0,
    amountPaid: 0,
    paymentBank: '',
    paymentAccountName: '',
    paymentAccountNumber: '',
    notes: '',
    terms: '',
    updatedAt: now.toISOString(),
  };
}
