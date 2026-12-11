import test from 'node:test';
import assert from 'node:assert/strict';
import type { InvoiceData } from '../types/invoice';
import {
  calculateInvoiceTotals,
  calculateLineTotal,
  createBlankInvoice,
  formatKhr,
  formatMoney,
  generateNextInvoiceNumber,
  hasValidationErrors,
  validateInvoice,
} from './invoiceMath';
import {
  deleteInvoiceById,
  duplicateInvoice,
  filterSavedInvoices,
  isLegacySeedInvoiceId,
  loadSavedInvoices,
  normalizeInvoice,
  STORAGE_KEY,
  summarizeSavedInvoices,
  upsertInvoice,
} from './invoiceStorage';
import {
  calculateFitDimensions,
  clampImageSize,
  createInvoiceImage,
  DEFAULT_IMAGE_SIZES,
  getAttachedImageWidthCss,
  IMAGE_SIZE_LIMITS,
  MAX_IMAGE_FILE_BYTES,
  resolveAttachedImageDimensions,
  resolveImageSizes,
  validateImageFile,
} from './imageUtils';
import {
  ALL_CURRENCIES,
  convertCurrencyAmount,
  CUSTOM_RATES_STORAGE_KEY,
  formatExchangeRateFormula,
  getDefaultRateForPair,
  loadCustomExchangeRates,
  parseExchangeRateInput,
  persistCustomExchangeRates,
  resolveSecondaryCurrency,
  setCustomDefaultRate,
} from './exchangeRate';
import { buildInvoiceImageFilename } from './invoiceExport';
import { INVOICE_TEMPLATES } from '../constants/templates';

function makeTestInvoice(overrides: Partial<InvoiceData> = {}): InvoiceData {
  const base = createBlankInvoice('INV-2026-001', 'km');
  return {
    ...base,
    id: 'inv-test-001',
    business: {
      name: 'Angkor Tech Co., Ltd',
      address: 'Phnom Penh',
      phone: '+855 12 000 111',
      email: 'billing@angkortech.kh',
      website: '',
      taxId: 'K001-123456789',
    },
    client: {
      name: 'Bayon Coffee',
      contactName: 'Sokha',
      address: 'Siem Reap',
      phone: '+855 12 222 333',
      email: 'accounts@bayoncoffee.kh',
      taxId: '',
    },
    items: [
      { id: 't1', description: 'Brand Identity', quantity: 1, unitPrice: 850, imageDataUrl: null },
      { id: 't2', description: 'Web Development', quantity: 1, unitPrice: 1200, imageDataUrl: null },
      { id: 't3', description: 'Product Photography', quantity: 2, unitPrice: 175, imageDataUrl: null },
    ],
    taxRate: 10,
    discountType: 'percent',
    discountValue: 5,
    shippingFee: 0,
    amountPaid: 500,
    ...overrides,
  };
}

test('defines exactly 10 unique invoice templates', () => {
  assert.equal(INVOICE_TEMPLATES.length, 10);
  const uniqueIds = new Set(INVOICE_TEMPLATES.map((t) => t.id));
  assert.equal(uniqueIds.size, 10);
});

test('createBlankInvoice starts completely clean without hardcoded demo data', () => {
  const blank = createBlankInvoice('INV-2026-001', 'km');
  assert.equal(blank.business.name, '');
  assert.equal(blank.business.address, '');
  assert.equal(blank.business.phone, '');
  assert.equal(blank.business.email, '');
  assert.equal(blank.client.name, '');
  assert.equal(blank.items.length, 1);
  assert.equal(blank.items[0].description, '');
  assert.equal(blank.items[0].unitPrice, 0);
  assert.equal(blank.paymentBank, '');
  assert.equal(blank.paymentAccountName, '');
  assert.equal(blank.paymentAccountNumber, '');
  assert.equal(blank.notes, '');
  assert.equal(blank.terms, '');
  assert.equal(blank.taxRate, 0);
});

test('loadSavedInvoices returns empty array by default and strips legacy demo records', () => {
  const emptyStore = { getItem: () => null };
  assert.deepEqual(loadSavedInvoices(emptyStore), []);

  const userInvoice = makeTestInvoice({ id: 'inv-user-100', invoiceNumber: 'INV-2026-100' });
  const legacyDemo = makeTestInvoice({ id: 'seed-inv-001', invoiceNumber: 'INV-2026-001' });
  assert.equal(isLegacySeedInvoiceId(legacyDemo.id), true);
  assert.equal(isLegacySeedInvoiceId(userInvoice.id), false);

  const mixedStore = {
    getItem: (key: string) =>
      key === STORAGE_KEY ? JSON.stringify([legacyDemo, userInvoice]) : null,
  };
  const loaded = loadSavedInvoices(mixedStore);
  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].id, 'inv-user-100');
});

test('buildInvoiceImageFilename sanitizes filenames for PNG and JPEG exports', () => {
  assert.equal(buildInvoiceImageFilename('INV-2026-001', 'png'), 'INV-2026-001.png');
  assert.equal(buildInvoiceImageFilename('INV-2026-001', 'jpeg'), 'INV-2026-001.jpg');
  assert.equal(buildInvoiceImageFilename('  INV / 2026 : 042  ', 'png'), 'INV-2026-042.png');
  assert.equal(buildInvoiceImageFilename('   ', 'jpeg'), 'invoice.jpg');
});

test('calculates line totals and invoice totals with percentage discount, VAT, shipping, and KHR conversion', () => {
  const sample = makeTestInvoice();
  // Items: 850 + 1200 + (2 * 175 = 350) = 2400
  // Discount 5%: 120 -> Taxable: 2280
  // Tax 10%: 228 -> Grand Total: 2508
  // Paid: 500 -> Balance Due: 2008
  assert.equal(calculateLineTotal({ quantity: 2, unitPrice: 175 }), 350);

  const totals = calculateInvoiceTotals(sample);
  assert.equal(totals.subtotal, 2400);
  assert.equal(totals.discountAmount, 120);
  assert.equal(totals.taxableAmount, 2280);
  assert.equal(totals.taxAmount, 228);
  assert.equal(totals.grandTotal, 2508);
  assert.equal(totals.balanceDue, 2008);
  assert.equal(totals.grandTotalKhr, 2508 * 4100);
  assert.equal(totals.balanceDueKhr, 2008 * 4100);
});

test('calculates fixed discount clamped to subtotal and shipping fees', () => {
  const sample = makeTestInvoice({
    items: [
      { id: 'f1', description: 'Print Menu', quantity: 1, unitPrice: 680, imageDataUrl: null },
      { id: 'f2', description: 'Microsite', quantity: 1, unitPrice: 920, imageDataUrl: null },
    ],
    discountType: 'fixed',
    discountValue: 100,
    taxRate: 10,
    shippingFee: 25,
    amountPaid: 0,
  });
  // Items: 680 + 920 = 1600, Fixed discount: 100 -> 1500, VAT 10%: 150, Shipping: 25 -> 1675
  const totals = calculateInvoiceTotals(sample);
  assert.equal(totals.subtotal, 1600);
  assert.equal(totals.discountAmount, 100);
  assert.equal(totals.taxAmount, 150);
  assert.equal(totals.grandTotal, 1675);
  assert.equal(totals.balanceDue, 1675);
});

test('formats USD, KHR, and EUR cleanly without THB', () => {
  assert.deepEqual(ALL_CURRENCIES, ['USD', 'KHR', 'EUR']);
  assert.equal(formatMoney(1250.5, 'USD'), '$1,250.50');
  assert.equal(formatMoney(410000, 'KHR'), '410,000 ៛');
  assert.equal(formatMoney(99, 'EUR'), '€99.00');
  assert.equal(formatKhr(10282800), '10,282,800 ៛');
});

test('validates required invoice fields without silently bypassing empty values', () => {
  const blank = createBlankInvoice('INV-2026-009', 'en');
  const errors = validateInvoice(blank);
  assert.equal(hasValidationErrors(errors), true);
  assert.ok(errors.businessName);
  assert.ok(errors.clientName);
  assert.ok(errors.items);

  const valid = makeTestInvoice();
  assert.equal(hasValidationErrors(validateInvoice(valid)), false);
});

test('generates incremental invoice numbers and handles CRUD & filtering', () => {
  const list = [
    makeTestInvoice({ id: 'inv-1', invoiceNumber: 'INV-2026-001', status: 'unpaid' }),
    makeTestInvoice({ id: 'inv-2', invoiceNumber: 'INV-2026-002', status: 'paid' }),
    makeTestInvoice({
      id: 'inv-3',
      invoiceNumber: 'INV-2026-003',
      status: 'overdue',
      client: {
        name: 'Kampot Resort',
        contactName: 'Dara',
        address: 'Kampot',
        phone: '',
        email: '',
      },
    }),
  ];

  const nextNum = generateNextInvoiceNumber(list.map((s) => s.invoiceNumber));
  assert.match(nextNum, /004$/);

  const duplicated = duplicateInvoice(list, list[0]);
  assert.notEqual(duplicated.id, list[0].id);
  assert.equal(duplicated.status, 'draft');

  const updatedList = upsertInvoice(list, duplicated);
  assert.equal(updatedList.length, list.length + 1);

  const filtered = filterSavedInvoices(updatedList, 'kampot', 'overdue');
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].invoiceNumber, 'INV-2026-003');

  const afterDelete = deleteInvoiceById(updatedList, duplicated.id);
  assert.equal(afterDelete.length, list.length);

  const summary = summarizeSavedInvoices(list);
  assert.equal(summary.count, 3);
  assert.ok(summary.totalBilledUsd > 0);
});

test('validates image file types and sizes and computes proportional fit dimensions', () => {
  assert.deepEqual(validateImageFile({ type: 'image/png', size: 1024 }), { valid: true });
  assert.deepEqual(validateImageFile({ type: 'image/jpeg', size: MAX_IMAGE_FILE_BYTES }), {
    valid: true,
  });
  assert.deepEqual(validateImageFile({ type: 'application/pdf', size: 1024 }), {
    valid: false,
    reason: 'invalid-type',
  });
  assert.deepEqual(validateImageFile({ type: 'image/png', size: MAX_IMAGE_FILE_BYTES + 1 }), {
    valid: false,
    reason: 'too-large',
  });

  // Landscape downscale
  assert.deepEqual(calculateFitDimensions(2000, 1000, 1000), { width: 1000, height: 500 });
  // Portrait downscale
  assert.deepEqual(calculateFitDimensions(600, 1200, 600), { width: 300, height: 600 });
  // Small image stays untouched
  assert.deepEqual(calculateFitDimensions(320, 240, 900), { width: 320, height: 240 });
});

test('normalizes legacy invoices and deep-copies images on duplicate', () => {
  const legacy = makeTestInvoice();
  const normalized = normalizeInvoice(legacy);
  assert.equal(normalized.paymentQrDataUrl, null);
  assert.equal(normalized.signatureDataUrl, null);
  assert.deepEqual(normalized.attachedImages, []);
  assert.equal(normalized.items[0].imageDataUrl, null);

  const attached = createInvoiceImage('data:image/png;base64,AAA', 'Product sample');
  const withMedia = {
    ...normalized,
    paymentQrDataUrl: 'data:image/png;base64,QR',
    signatureDataUrl: 'data:image/png;base64,SIG',
    attachedImages: [attached],
    items: normalized.items.map((item, idx) =>
      idx === 0 ? { ...item, imageDataUrl: 'data:image/png;base64,ITEM' } : item
    ),
  };

  const dup = duplicateInvoice([withMedia], withMedia);
  assert.equal(dup.paymentQrDataUrl, 'data:image/png;base64,QR');
  assert.equal(dup.signatureDataUrl, 'data:image/png;base64,SIG');
  assert.equal(dup.items[0].imageDataUrl, 'data:image/png;base64,ITEM');
  assert.equal(dup.attachedImages?.length, 1);
  assert.equal(dup.attachedImages?.[0].caption, 'Product sample');
  assert.notEqual(dup.attachedImages?.[0].id, attached.id);
});

test('clamps image sizes, resolves defaults, computes attached width CSS, and preserves sizes on duplicate', () => {
  assert.equal(clampImageSize(500, 28, 140, 52), 140);
  assert.equal(clampImageSize(5, 28, 140, 52), 28);
  assert.equal(clampImageSize(Number.NaN, 28, 140, 52), 52);

  const defaults = resolveImageSizes(undefined);
  assert.deepEqual(defaults, DEFAULT_IMAGE_SIZES);

  const custom = resolveImageSizes({
    logoHeight: 96,
    itemImageSize: 72,
    qrSize: 128,
    signatureHeight: 88,
  });
  assert.equal(custom.logoHeight, 96);
  assert.equal(custom.itemImageSize, 72);
  assert.equal(custom.qrSize, 128);
  assert.equal(custom.signatureHeight, 88);

  const img = createInvoiceImage('data:image/png;base64,BBB', 'Photo', 100, 260);
  assert.deepEqual(resolveAttachedImageDimensions(img), { widthPercent: 100, heightPx: 260 });
  assert.equal(getAttachedImageWidthCss(100, 14), '100%');
  assert.equal(getAttachedImageWidthCss(50, 14), 'calc(50% - 7.00px)');
  assert.equal(getAttachedImageWidthCss(33, 14), 'calc(33.3333% - 9.33px)');

  const legacyWithoutSizes = makeTestInvoice({ imageSizes: undefined });
  const normalized = normalizeInvoice(legacyWithoutSizes);
  assert.deepEqual(normalized.imageSizes, DEFAULT_IMAGE_SIZES);

  const customizedInvoice: InvoiceData = {
    ...normalized,
    imageSizes: {
      logoHeight: IMAGE_SIZE_LIMITS.logoHeight.presets[2],
      itemImageSize: IMAGE_SIZE_LIMITS.itemImageSize.presets[2],
      qrSize: IMAGE_SIZE_LIMITS.qrSize.presets[2],
      signatureHeight: IMAGE_SIZE_LIMITS.signatureHeight.presets[2],
    },
    attachedImages: [img],
  };

  const duplicated = duplicateInvoice([customizedInvoice], customizedInvoice);
  assert.deepEqual(duplicated.imageSizes, customizedInvoice.imageSizes);
  assert.equal(duplicated.attachedImages?.[0].widthPercent, 100);
  assert.equal(duplicated.attachedImages?.[0].heightPx, 260);
});

test('handles custom exchange rates across USD, KHR, and EUR in both directions', () => {
  // USD -> KHR with custom rate 4,050
  assert.equal(convertCurrencyAmount(100, 'USD', 'KHR', 4050), 405000);
  assert.equal(formatExchangeRateFormula('USD', 'KHR', 4050), '1 USD = 4,050 ៛');

  // KHR -> USD uses the natural Khmer convention (1 USD = 4,050 ៛) and divides
  assert.equal(convertCurrencyAmount(405000, 'KHR', 'USD', 4050), 100);
  assert.equal(formatExchangeRateFormula('KHR', 'USD', 4050), '1 USD = 4,050 ៛');

  // USD -> EUR with decimal custom rate 0.92
  assert.equal(convertCurrencyAmount(100, 'USD', 'EUR', 0.92), 92);
  assert.equal(formatExchangeRateFormula('USD', 'EUR', 0.92), '1 USD = 0.92 €');

  // Input parsing tolerates commas and decimals, rejects empty/zero/invalid
  assert.equal(parseExchangeRateInput('4,050'), 4050);
  assert.equal(parseExchangeRateInput('4075.5'), 4075.5);
  assert.equal(parseExchangeRateInput(''), null);
  assert.equal(parseExchangeRateInput('0'), null);
  assert.equal(parseExchangeRateInput('.'), null);

  // Secondary currency resolves cleanly without matching primary
  assert.equal(resolveSecondaryCurrency('USD', undefined), 'KHR');
  assert.equal(resolveSecondaryCurrency('KHR', undefined), 'USD');
  assert.equal(resolveSecondaryCurrency('KHR', 'KHR'), 'USD');
  assert.equal(resolveSecondaryCurrency('USD', 'EUR'), 'EUR');
});

test('calculates custom exchange rate totals, validates invalid rates, and persists custom defaults', () => {
  const khrInvoice = makeTestInvoice({
    currency: 'KHR',
    secondaryCurrency: 'USD',
    showDualKhr: true,
    exchangeRateKhr: 4000,
    items: [{ id: 'k1', description: 'Consulting', quantity: 1, unitPrice: 800000, imageDataUrl: null }],
    taxRate: 0,
    discountValue: 0,
    amountPaid: 200000,
  });

  const totals = calculateInvoiceTotals(khrInvoice);
  assert.equal(totals.secondaryCurrency, 'USD');
  assert.equal(totals.effectiveExchangeRate, 4000);
  assert.equal(totals.grandTotalSecondary, 200);
  assert.equal(totals.balanceDueSecondary, 150);

  // Invalid exchange rate while dual currency is enabled triggers validation error
  const invalidRateInvoice = makeTestInvoice({
    showDualKhr: true,
    exchangeRateKhr: 0,
  });
  const errors = validateInvoice(invalidRateInvoice);
  assert.ok(errors.exchangeRate);
  assert.equal(calculateInvoiceTotals(invalidRateInvoice).effectiveExchangeRate, null);

  // Invalid rate is allowed when conversion toggle is off
  const disabledConversion = makeTestInvoice({
    showDualKhr: false,
    exchangeRateKhr: 0,
  });
  assert.equal(validateInvoice(disabledConversion).exchangeRate, undefined);

  // Persists and reloads custom default rates per currency pair symmetrically for USD <-> KHR
  const memory: Record<string, string> = {};
  const mockStorage = {
    getItem: (k: string) => memory[k] ?? null,
    setItem: (k: string, v: string) => {
      memory[k] = v;
    },
  };
  const updatedMap = setCustomDefaultRate({}, 'USD', 'KHR', 4050);
  persistCustomExchangeRates(updatedMap, mockStorage);
  assert.ok(memory[CUSTOM_RATES_STORAGE_KEY]);

  const reloaded = loadCustomExchangeRates(mockStorage);
  assert.equal(getDefaultRateForPair('USD', 'KHR', reloaded), 4050);
  assert.equal(getDefaultRateForPair('KHR', 'USD', reloaded), 4050);
  assert.equal(getDefaultRateForPair('EUR', 'KHR', reloaded), 4450);

  // Filters legacy THB rates and sanitizes legacy THB invoices cleanly
  const legacyRatesStore = {
    getItem: (k: string) =>
      k === CUSTOM_RATES_STORAGE_KEY ? JSON.stringify({ USD_KHR: 4050, THB_KHR: 120, USD_THB: 35 }) : null,
  };
  assert.deepEqual(loadCustomExchangeRates(legacyRatesStore), { USD_KHR: 4050 });

  const legacyThbInvoice = {
    ...makeTestInvoice(),
    currency: 'THB',
    secondaryCurrency: 'KHR',
    exchangeRateKhr: 120,
  } as unknown as InvoiceData;
  const sanitizedInvoice = normalizeInvoice(legacyThbInvoice);
  assert.equal(sanitizedInvoice.currency, 'USD');
  assert.equal(sanitizedInvoice.secondaryCurrency, 'KHR');
  assert.equal(sanitizedInvoice.exchangeRateKhr, 4100);
});
