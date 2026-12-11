import type { InvoiceData, InvoiceStatus } from '../types/invoice';
import {
  getStandardRateForPair,
  resolveSecondaryCurrency,
  sanitizeCurrencyCode,
} from './exchangeRate';
import { resolveAttachedImageDimensions, resolveImageSizes } from './imageUtils';
import { calculateInvoiceTotals, generateNextInvoiceNumber } from './invoiceMath';

export const STORAGE_KEY = 'sastra_invoices_v1';

export function isLegacySeedInvoiceId(id: string): boolean {
  return id.startsWith('seed-inv-');
}

export function normalizeInvoice(raw: InvoiceData): InvoiceData {
  const safeCurrency = sanitizeCurrencyCode(raw.currency, 'USD');
  const safeSecondary = resolveSecondaryCurrency(safeCurrency, raw.secondaryCurrency);
  const currencyChanged =
    safeCurrency !== raw.currency ||
    (raw.secondaryCurrency !== undefined && safeSecondary !== raw.secondaryCurrency);

  return {
    ...raw,
    currency: safeCurrency,
    secondaryCurrency: safeSecondary,
    exchangeRateKhr: currencyChanged
      ? getStandardRateForPair(safeCurrency, safeSecondary)
      : raw.exchangeRateKhr,
    logoDataUrl: raw.logoDataUrl ?? null,
    paymentQrDataUrl: raw.paymentQrDataUrl ?? null,
    signatureDataUrl: raw.signatureDataUrl ?? null,
    imageSizes: resolveImageSizes(raw.imageSizes),
    attachedImages: Array.isArray(raw.attachedImages)
      ? raw.attachedImages.map((img) => {
          const dims = resolveAttachedImageDimensions(img);
          return {
            ...img,
            widthPercent: dims.widthPercent,
            heightPx: dims.heightPx,
          };
        })
      : [],
    items: Array.isArray(raw.items)
      ? raw.items.map((item) => ({
          ...item,
          imageDataUrl: item.imageDataUrl ?? null,
        }))
      : [],
  };
}

export function loadSavedInvoices(storage?: Pick<Storage, 'getItem'>): InvoiceData[] {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!store) return [];
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return (parsed as InvoiceData[])
        .filter((item) => item && typeof item.id === 'string' && !isLegacySeedInvoiceId(item.id))
        .map(normalizeInvoice);
    }
    return [];
  } catch {
    return [];
  }
}

export function persistSavedInvoices(
  invoices: InvoiceData[],
  storage?: Pick<Storage, 'setItem'>
): void {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!store) return;
    store.setItem(STORAGE_KEY, JSON.stringify(invoices));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function upsertInvoice(list: InvoiceData[], invoice: InvoiceData): InvoiceData[] {
  const stamped: InvoiceData = {
    ...invoice,
    updatedAt: new Date().toISOString(),
  };
  const idx = list.findIndex((item) => item.id === invoice.id);
  if (idx === -1) {
    return [stamped, ...list];
  }
  const next = [...list];
  next[idx] = stamped;
  return next;
}

export function deleteInvoiceById(list: InvoiceData[], id: string): InvoiceData[] {
  return list.filter((item) => item.id !== id);
}

export function duplicateInvoice(list: InvoiceData[], source: InvoiceData): InvoiceData {
  const nextNumber = generateNextInvoiceNumber(list.map((i) => i.invoiceNumber));
  return {
    ...source,
    id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    invoiceNumber: nextNumber,
    status: 'draft',
    amountPaid: 0,
    items: source.items.map((item, idx) => ({
      ...item,
      id: `item-${Date.now()}-${idx}`,
      imageDataUrl: item.imageDataUrl ?? null,
    })),
    paymentQrDataUrl: source.paymentQrDataUrl ?? null,
    signatureDataUrl: source.signatureDataUrl ?? null,
    imageSizes: resolveImageSizes(source.imageSizes),
    attachedImages: (source.attachedImages ?? []).map((img, idx) => {
      const dims = resolveAttachedImageDimensions(img);
      return {
        ...img,
        id: `img-${Date.now()}-${idx}`,
        widthPercent: dims.widthPercent,
        heightPx: dims.heightPx,
      };
    }),
    updatedAt: new Date().toISOString(),
  };
}

export function filterSavedInvoices(
  list: InvoiceData[],
  query: string,
  statusFilter: InvoiceStatus | 'all'
): InvoiceData[] {
  const q = query.trim().toLowerCase();
  return list.filter((inv) => {
    if (statusFilter !== 'all' && inv.status !== statusFilter) {
      return false;
    }
    if (!q) return true;
    return (
      inv.invoiceNumber.toLowerCase().includes(q) ||
      inv.client.name.toLowerCase().includes(q) ||
      (inv.client.contactName ?? '').toLowerCase().includes(q) ||
      inv.business.name.toLowerCase().includes(q)
    );
  });
}

export function summarizeSavedInvoices(list: InvoiceData[]) {
  let totalBilledUsd = 0;
  let totalPaidUsd = 0;
  let totalOutstandingUsd = 0;

  for (const inv of list) {
    const totals = calculateInvoiceTotals(inv);
    // Normalize KHR invoices to USD for mixed-currency summary display
    const divisor =
      inv.currency === 'KHR' ? (inv.exchangeRateKhr > 0 ? inv.exchangeRateKhr : 4100) : 1;
    const grand = totals.grandTotal / divisor;
    const paid = inv.status === 'paid' ? grand : Math.min(grand, totals.amountPaid / divisor);
    const outstanding = inv.status === 'paid' ? 0 : Math.max(0, grand - paid);

    totalBilledUsd += grand;
    totalPaidUsd += paid;
    totalOutstandingUsd += outstanding;
  }

  return {
    count: list.length,
    totalBilledUsd: Math.round(totalBilledUsd * 100) / 100,
    totalPaidUsd: Math.round(totalPaidUsd * 100) / 100,
    totalOutstandingUsd: Math.round(totalOutstandingUsd * 100) / 100,
  };
}
