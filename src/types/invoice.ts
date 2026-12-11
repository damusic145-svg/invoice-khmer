export type Language = 'km' | 'en';

export type CurrencyCode = 'USD' | 'KHR' | 'EUR';

export type InvoiceStatus = 'draft' | 'unpaid' | 'paid' | 'overdue';

export type DiscountType = 'percent' | 'fixed';

export type TemplateId =
  | 'classic-corporate'
  | 'modern-minimalist'
  | 'executive-banner'
  | 'sidebar-studio'
  | 'editorial-serif'
  | 'bold-geometric'
  | 'khmer-tax'
  | 'compact-ledger'
  | 'soft-nordic'
  | 'brutalist-mono';

export type TemplateCategory = 'all' | 'business' | 'minimal' | 'creative' | 'editorial';

export interface TemplateMeta {
  id: TemplateId;
  number: string;
  nameKm: string;
  nameEn: string;
  category: Exclude<TemplateCategory, 'all'>;
  summaryKm: string;
  summaryEn: string;
  defaultAccent: string;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  imageDataUrl?: string | null;
}

export interface InvoiceImage {
  id: string;
  dataUrl: string;
  caption: string;
  widthPercent?: number;
  heightPx?: number;
}

export interface ImageSizeSettings {
  logoHeight: number;
  itemImageSize: number;
  qrSize: number;
  signatureHeight: number;
}

export interface PartyInfo {
  name: string;
  contactName?: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  taxId?: string;
}

export interface InvoiceData {
  id: string;
  templateId: TemplateId;
  accentColor: string;
  language: Language;
  currency: CurrencyCode;
  secondaryCurrency?: CurrencyCode;
  showDualKhr: boolean;
  exchangeRateKhr: number;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  logoDataUrl: string | null;
  paymentQrDataUrl?: string | null;
  signatureDataUrl?: string | null;
  attachedImages?: InvoiceImage[];
  imageSizes?: ImageSizeSettings;
  business: PartyInfo;
  client: PartyInfo;
  items: LineItem[];
  taxRate: number;
  discountType: DiscountType;
  discountValue: number;
  shippingFee: number;
  amountPaid: number;
  paymentBank: string;
  paymentAccountName: string;
  paymentAccountNumber: string;
  notes: string;
  terms: string;
  updatedAt: string;
}

export interface InvoiceTotals {
  subtotal: number;
  discountAmount: number;
  taxableAmount: number;
  taxAmount: number;
  shippingFee: number;
  grandTotal: number;
  amountPaid: number;
  balanceDue: number;
  secondaryCurrency: CurrencyCode;
  effectiveExchangeRate: number | null;
  grandTotalSecondary: number;
  balanceDueSecondary: number;
  grandTotalKhr: number;
  balanceDueKhr: number;
}

export interface ValidationErrors {
  invoiceNumber?: string;
  businessName?: string;
  clientName?: string;
  items?: string;
  exchangeRate?: string;
}

export type ActiveView = 'editor' | 'templates' | 'saved';
