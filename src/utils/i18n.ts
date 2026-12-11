import type { InvoiceStatus, Language, TemplateCategory } from '../types/invoice';

export interface UiCopy {
  brandName: string;
  navEditor: string;
  navTemplates: string;
  navSaved: string;
  navEditorShort: string;
  navTemplatesShort: string;
  navSavedShort: string;
  printPdf: string;
  printPdfShort: string;
  saveImage: string;
  saveImageShort: string;
  savingImage: string;
  savedImageFeedback: string;
  saveImageError: string;
  imageFormatLabel: string;
  saveInvoice: string;
  savedFeedback: string;
  newInvoice: string;
  browseAllTemplates: string;
  editTab: string;
  previewTab: string;
  splitTab: string;
  workspaceLayoutLabel: string;
  displayModeLabel: string;
  displayMobile: string;
  displayIpad: string;
  displayWindows: string;
  languageLabel: string;
  currencyLabel: string;
  accentLabel: string;
  templateStripLabel: string;
  sectionBusiness: string;
  sectionClient: string;
  sectionMeta: string;
  sectionItems: string;
  sectionTotals: string;
  sectionPayment: string;
  sectionImages: string;
  uploadLogo: string;
  changeLogo: string;
  removeLogo: string;
  logoHint: string;
  itemPhotoAdd: string;
  itemPhotoChange: string;
  itemPhotoRemove: string;
  paymentQrLabel: string;
  paymentQrUpload: string;
  paymentQrChange: string;
  paymentQrRemove: string;
  signatureImageLabel: string;
  signatureImageUpload: string;
  signatureImageChange: string;
  signatureImageRemove: string;
  attachedImagesLabel: string;
  attachedImagesUpload: string;
  attachedImagesDropHint: string;
  attachedImagesCaptionPlaceholder: string;
  attachedImagesRemove: string;
  attachedImagesLimitHint: string;
  imageErrorType: string;
  imageErrorSize: string;
  imageSizeLabel: string;
  logoSizeLabel: string;
  itemPhotoSizeLabel: string;
  qrSizeLabel: string;
  signatureSizeLabel: string;
  photoWidthLabel: string;
  photoHeightLabel: string;
  sizeSmall: string;
  sizeMedium: string;
  sizeLarge: string;
  sizeReset: string;
  docScanToPay: string;
  docAttachedImages: string;
  companyName: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  taxId: string;
  clientName: string;
  clientContact: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  status: string;
  dualKhrToggle: string;
  exchangeRate: string;
  customExchangeRateTitle: string;
  secondaryCurrencyLabel: string;
  saveDefaultRate: string;
  savedDefaultRate: string;
  resetDefaultRate: string;
  quickRatesLabel: string;
  customRatePlaceholder: string;
  itemDescription: string;
  itemQty: string;
  itemPrice: string;
  itemTotal: string;
  addItem: string;
  taxRate: string;
  discount: string;
  shippingFee: string;
  amountPaid: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  notes: string;
  terms: string;
  // Document labels
  docInvoice: string;
  docTaxInvoice: string;
  docFrom: string;
  docBillTo: string;
  docInvoiceNo: string;
  docIssueDate: string;
  docDueDate: string;
  docStatus: string;
  docNo: string;
  docDescription: string;
  docQty: string;
  docUnitPrice: string;
  docAmount: string;
  docSubtotal: string;
  docDiscount: string;
  docTax: string;
  docShipping: string;
  docGrandTotal: string;
  docGrandTotalKhr: string;
  docTotalInCurrency: string;
  docBalanceDueInCurrency: string;
  docExchangeRateLabel: string;
  docAmountPaid: string;
  docBalanceDue: string;
  docPaymentInfo: string;
  docBank: string;
  docAccountName: string;
  docAccountNo: string;
  docNotes: string;
  docTerms: string;
  docBuyerSignature: string;
  docSellerSignature: string;
  docTin: string;
  // Gallery
  galleryTitle: string;
  gallerySubtitle: string;
  useTemplate: string;
  activeTemplate: string;
  categories: Record<TemplateCategory, string>;
  // Saved history
  savedTitle: string;
  savedSubtitle: string;
  searchPlaceholder: string;
  filterAll: string;
  statTotalBilled: string;
  statPaid: string;
  statOutstanding: string;
  statCount: string;
  colInvoice: string;
  colClient: string;
  colTemplate: string;
  colDate: string;
  colStatus: string;
  colTotal: string;
  colActions: string;
  actionEdit: string;
  actionSaveImage: string;
  actionDuplicate: string;
  actionDelete: string;
  exportJson: string;
  emptySavedTitle: string;
  emptySavedDesc: string;
  emptyFilterTitle: string;
  emptyFilterDesc: string;
  clearFilters: string;
  statuses: Record<InvoiceStatus, string>;
  // Validation
  errInvoiceNumber: string;
  errBusinessName: string;
  errClientName: string;
  errItems: string;
  errExchangeRate: string;
  validationBanner: string;
  // Preview toolbar
  livePreviewLabel: string;
  zoomOut: string;
  zoomIn: string;
  zoomReset: string;
  fitPage: string;
  fitWidth: string;
}

const KM_COPY: UiCopy = {
  brandName: 'សាស្ត្រា Invoice',
  navEditor: 'បង្កើតវិក្កយបត្រ',
  navTemplates: 'គំរូទាំង ១០',
  navSaved: 'ប្រវត្តិវិក្កយបត្រ',
  navEditorShort: 'បង្កើត',
  navTemplatesShort: 'គំរូ ១០',
  navSavedShort: 'ប្រវត្តិ',
  printPdf: 'បោះពុម្ព / PDF',
  printPdfShort: 'PDF',
  saveImage: 'រក្សាទុកជារូបភាព',
  saveImageShort: 'រូបភាព',
  savingImage: 'កំពុងរក្សាទុក...',
  savedImageFeedback: 'បានរក្សាទុករូបភាព',
  saveImageError: 'មិនអាចរក្សាទុកជារូបភាពបានទេ សូមសាកល្បងម្តងទៀត។',
  imageFormatLabel: 'ប្រភេទរូបភាព',
  saveInvoice: 'រក្សាទុក',
  savedFeedback: 'បានរក្សាទុក',
  newInvoice: 'វិក្កយបត្រថ្មី',
  browseAllTemplates: 'មើលគំរូទាំង ១០',
  editTab: 'កែសម្រួល',
  previewTab: 'មើលវិក្កយបត្រ',
  splitTab: 'បង្ហាញពីរផ្នែក',
  workspaceLayoutLabel: 'ទម្រង់អេក្រង់',
  displayModeLabel: 'អេក្រង់ឧបករណ៍',
  displayMobile: 'Mobile',
  displayIpad: 'iPad',
  displayWindows: 'Windows',
  languageLabel: 'ភាសា',
  currencyLabel: 'រូបិយប័ណ្ណ',
  accentLabel: 'ពណ៌គំរូ',
  templateStripLabel: 'ជ្រើសរើសគំរូរហ័ស (០១–១០)',
  sectionBusiness: 'ព័ត៌មានក្រុមហ៊ុន / អ្នកលក់',
  sectionClient: 'ព័ត៌មានអតិថិជន / អ្នកទិញ',
  sectionMeta: 'ព័ត៌មានវិក្កយបត្រ',
  sectionItems: 'បញ្ជីទំនិញ ឬសេវាកម្ម',
  sectionTotals: 'ពន្ធ បញ្ចុះតម្លៃ និងការទូទាត់',
  sectionPayment: 'គណនីធនាគារ និងកំណត់ចំណាំ',
  sectionImages: 'រូបភាពភ្ជាប់ QR និងត្រា/ហត្ថលេខា',
  uploadLogo: 'បញ្ចូលឡូហ្គោ',
  changeLogo: 'ប្តូរឡូហ្គោ',
  removeLogo: 'លុបឡូហ្គោ',
  logoHint: 'PNG, JPG ឬ SVG',
  itemPhotoAdd: 'ដាក់រូបទំនិញ',
  itemPhotoChange: 'ប្តូររូបទំនិញ',
  itemPhotoRemove: 'លុបរូបទំនិញ',
  paymentQrLabel: 'រូបភាព QR ទូទាត់ប្រាក់ (KHQR / ABA)',
  paymentQrUpload: 'បញ្ចូលរូប QR',
  paymentQrChange: 'ប្តូររូប QR',
  paymentQrRemove: 'លុបរូប QR',
  signatureImageLabel: 'រូបភាពត្រា ឬហត្ថលេខា',
  signatureImageUpload: 'បញ្ចូលត្រា / ហត្ថលេខា',
  signatureImageChange: 'ប្តូរត្រា / ហត្ថលេខា',
  signatureImageRemove: 'លុបត្រា / ហត្ថលេខា',
  attachedImagesLabel: 'រូបភាពភ្ជាប់លើវិក្កយបត្រ',
  attachedImagesUpload: 'ជ្រើសរើសរូបភាព',
  attachedImagesDropHint: 'អូសទម្លាក់ ឬចុចដើម្បីដាក់រូបភាពផលិតផល / ឯកសារភ្ជាប់ (អតិបរមា ៦ រូប)',
  attachedImagesCaptionPlaceholder: 'ចំណងជើងរូបភាព (ស្រេចចិត្ត)...',
  attachedImagesRemove: 'លុបរូបភាព',
  attachedImagesLimitHint: 'បានដាក់រូបភាពអតិបរមា ៦ រូបហើយ',
  imageErrorType: 'សូមជ្រើសរើសឯកសារជារូបភាពតែប៉ុណ្ណោះ (JPG, PNG, WebP, SVG)។',
  imageErrorSize: 'ទំហំរូបភាពធំពេក (អតិបរមា 10MB ក្នុងមួយរូប)។',
  imageSizeLabel: 'ទំហំរូបភាព',
  logoSizeLabel: 'ទំហំឡូហ្គោ',
  itemPhotoSizeLabel: 'ទំហំរូបទំនិញ',
  qrSizeLabel: 'ទំហំរូប QR',
  signatureSizeLabel: 'ទំហំត្រា / ហត្ថលេខា',
  photoWidthLabel: 'ទទឹង',
  photoHeightLabel: 'កម្ពស់',
  sizeSmall: 'តូច',
  sizeMedium: 'កណ្តាល',
  sizeLarge: 'ធំ',
  sizeReset: 'ស្តង់ដារ',
  docScanToPay: 'ស្កេនដើម្បីទូទាត់',
  docAttachedImages: 'រូបភាពភ្ជាប់',
  companyName: 'ឈ្មោះក្រុមហ៊ុន ឬហាង',
  address: 'អាសយដ្ឋាន',
  phone: 'លេខទូរស័ព្ទ',
  email: 'អ៊ីមែល',
  website: 'គេហទំព័រ',
  taxId: 'លេខអត្តសញ្ញាណកម្មសារពើពន្ធ (VAT TIN)',
  clientName: 'ឈ្មោះអតិថិជន ឬក្រុមហ៊ុន',
  clientContact: 'ឈ្មោះអ្នកទំនាក់ទំនង',
  invoiceNumber: 'លេខវិក្កយបត្រ',
  issueDate: 'កាលបរិច្ឆេទចេញ',
  dueDate: 'ថ្ងៃផុតកំណត់បង់',
  status: 'ស្ថានភាព',
  dualKhrToggle: 'បង្ហាញតម្លៃប្តូរប្រាក់លើវិក្កយបត្រ',
  exchangeRate: 'អត្រាប្តូរប្រាក់កំណត់ដោយខ្លួនឯង',
  customExchangeRateTitle: 'អត្រាប្តូរប្រាក់កំណត់ដោយខ្លួនឯង',
  secondaryCurrencyLabel: 'ប្តូរទៅជារូបិយប័ណ្ណ',
  saveDefaultRate: 'រក្សាជាអត្រាលំនាំដើម',
  savedDefaultRate: 'បានរក្សាអត្រាលំនាំដើម',
  resetDefaultRate: 'ស្តង់ដារ',
  quickRatesLabel: 'អត្រារហ័ស',
  customRatePlaceholder: 'បញ្ចូលអត្រាប្តូរប្រាក់...',
  itemDescription: 'បរិយាយទំនិញ ឬសេវាកម្ម',
  itemQty: 'ចំនួន',
  itemPrice: 'តម្លៃឯកតា',
  itemTotal: 'សរុប',
  addItem: 'បន្ថែមមុខទំនិញ',
  taxRate: 'អាករ / VAT (%)',
  discount: 'បញ្ចុះតម្លៃ',
  shippingFee: 'ថ្លៃដឹកជញ្ជូន',
  amountPaid: 'ប្រាក់បានកក់ / បង់រួច',
  bankName: 'ឈ្មោះធនាគារ (ABA / ACLEDA / KHQR)',
  accountName: 'ឈ្មោះគណនី',
  accountNumber: 'លេខគណនី',
  notes: 'កំណត់ចំណាំជូនអតិថិជន',
  terms: 'លក្ខខណ្ឌនៃការទូទាត់',
  docInvoice: 'វិក្កយបត្រ',
  docTaxInvoice: 'វិក្កយបត្រអាករ',
  docFrom: 'ពី / អ្នកលក់',
  docBillTo: 'ជូនចំពោះ / អតិថិជន',
  docInvoiceNo: 'លេខវិក្កយបត្រ',
  docIssueDate: 'កាលបរិច្ឆេទ',
  docDueDate: 'ថ្ងៃផុតកំណត់',
  docStatus: 'ស្ថានភាព',
  docNo: 'ល.រ',
  docDescription: 'បរិយាយមុខទំនិញ / សេវាកម្ម',
  docQty: 'ចំនួន',
  docUnitPrice: 'តម្លៃឯកតា',
  docAmount: 'តម្លៃសរុប',
  docSubtotal: 'សរុបរង',
  docDiscount: 'បញ្ចុះតម្លៃ',
  docTax: 'អាករ (VAT)',
  docShipping: 'ថ្លៃដឹកជញ្ជូន',
  docGrandTotal: 'សរុបរួម',
  docGrandTotalKhr: 'សរុបជាប្រាក់រៀល',
  docTotalInCurrency: 'សរុបជា',
  docBalanceDueInCurrency: 'នៅសល់ត្រូវបង់ជា',
  docExchangeRateLabel: 'អត្រាប្តូរប្រាក់',
  docAmountPaid: 'បានបង់រួច',
  docBalanceDue: 'ប្រាក់នៅសល់ត្រូវបង់',
  docPaymentInfo: 'ព័ត៌មានទូទាត់ប្រាក់',
  docBank: 'ធនាគារ',
  docAccountName: 'ឈ្មោះគណនី',
  docAccountNo: 'លេខគណនី',
  docNotes: 'កំណត់ចំណាំ',
  docTerms: 'លក្ខខណ្ឌ',
  docBuyerSignature: 'ហត្ថលេខា និងឈ្មោះអ្នកទិញ',
  docSellerSignature: 'ហត្ថលេខា និងឈ្មោះអ្នកលក់',
  docTin: 'លេខ TIN',
  galleryTitle: 'គំរូវិក្កយបត្រទាំង ១០ រចនាបថ',
  gallerySubtitle: 'ចុចជ្រើសរើសគំរូណាមួយ ដើម្បីអនុវត្តភ្លាមៗលើទិន្នន័យវិក្កយបត្របច្ចុប្បន្នរបស់អ្នក។',
  useTemplate: 'ប្រើគំរូនេះ',
  activeTemplate: 'កំពុងប្រើប្រាស់',
  categories: {
    all: 'ទាំងអស់ (១០)',
    business: 'អាជីវកម្ម',
    minimal: 'សាមញ្ញ',
    creative: 'ច្នៃប្រឌិត',
    editorial: 'បុរាណ & ប្រណីត',
  },
  savedTitle: 'ប្រវត្តិវិក្កយបត្រដែលបានរក្សាទុក',
  savedSubtitle: 'គ្រប់គ្រង ស្វែងរក ចម្លង ឬកែសម្រួលវិក្កយបត្រដែលអ្នកបានបង្កើត។',
  searchPlaceholder: 'ស្វែងរកតាមលេខវិក្កយបត្រ ឬឈ្មោះអតិថិជន...',
  filterAll: 'ទាំងអស់',
  statTotalBilled: 'ទឹកប្រាក់សរុប',
  statPaid: 'បានទូទាត់រួច',
  statOutstanding: 'មិនទាន់ទូទាត់',
  statCount: 'ចំនួនវិក្កយបត្រ',
  colInvoice: 'លេខវិក្កយបត្រ',
  colClient: 'អតិថិជន',
  colTemplate: 'គំរូ',
  colDate: 'កាលបរិច្ឆេទ',
  colStatus: 'ស្ថានភាព',
  colTotal: 'សរុបរួម',
  colActions: 'សកម្មភាព',
  actionEdit: 'កែសម្រួល',
  actionSaveImage: 'រក្សាទុកជារូបភាព',
  actionDuplicate: 'ចម្លង',
  actionDelete: 'លុប',
  exportJson: 'ទាញយកទិន្នន័យ JSON',
  emptySavedTitle: 'មិនទាន់មានវិក្កយបត្ររក្សាទុកទេ',
  emptySavedDesc: 'ចាប់ផ្តើមបង្កើតវិក្កយបត្រដំបូងរបស់អ្នកជាមួយគំរូទាំង ១០ ហើយចុចរក្សាទុក។',
  emptyFilterTitle: 'រកមិនឃើញវិក្កយបត្រដែលត្រូវគ្នា',
  emptyFilterDesc: 'សាកល្បងប្តូរពាក្យស្វែងរក ឬជម្រើសស្ថានភាពផ្សេងទៀត។',
  clearFilters: 'សម្អាតតម្រង',
  statuses: {
    draft: 'ព្រាង',
    unpaid: 'មិនទាន់បង់',
    paid: 'បានបង់',
    overdue: 'ហួសកំណត់',
  },
  errInvoiceNumber: 'សូមបញ្ចូលលេខវិក្កយបត្រ',
  errBusinessName: 'សូមបញ្ចូលឈ្មោះក្រុមហ៊ុន ឬអ្នកលក់',
  errClientName: 'សូមបញ្ចូលឈ្មោះអតិថិជន',
  errItems: 'សូមបន្ថែមយ៉ាងហោចណាស់មុខទំនិញ ១ ដែលមានបរិយាយត្រឹមត្រូវ',
  errExchangeRate: 'សូមបញ្ចូលអត្រាប្តូរប្រាក់ដែលធំជាង 0',
  validationBanner: 'សូមពិនិត្យ និងបំពេញព័ត៌មានចាំបាច់ខាងក្រោមមុនពេលរក្សាទុក ឬបោះពុម្ព។',
  livePreviewLabel: 'មើលគំរូ A4 ផ្ទាល់',
  zoomOut: 'បង្រួម',
  zoomIn: 'ពង្រីក',
  zoomReset: 'ទំហំស្តង់ដារ',
  fitPage: 'ពេញទំព័រ',
  fitWidth: 'ពេញទទឹង',
};

const EN_COPY: UiCopy = {
  brandName: 'Sastra Invoice',
  navEditor: 'Editor',
  navTemplates: '10 Templates',
  navSaved: 'Saved Invoices',
  navEditorShort: 'Editor',
  navTemplatesShort: 'Templates',
  navSavedShort: 'Saved',
  printPdf: 'Print / PDF',
  printPdfShort: 'PDF',
  saveImage: 'Save as Image',
  saveImageShort: 'Image',
  savingImage: 'Saving...',
  savedImageFeedback: 'Image Saved',
  saveImageError: 'Could not save as image. Please try again.',
  imageFormatLabel: 'Image format',
  saveInvoice: 'Save',
  savedFeedback: 'Saved',
  newInvoice: 'New Invoice',
  browseAllTemplates: 'Browse all 10',
  editTab: 'Edit Details',
  previewTab: 'Live Preview',
  splitTab: 'Split View',
  workspaceLayoutLabel: 'Workspace Layout',
  displayModeLabel: 'Display Mode',
  displayMobile: 'Mobile',
  displayIpad: 'iPad',
  displayWindows: 'Windows',
  languageLabel: 'Language',
  currencyLabel: 'Currency',
  accentLabel: 'Accent',
  templateStripLabel: 'Quick Template Switch (01–10)',
  sectionBusiness: 'Business / Sender Details',
  sectionClient: 'Client / Bill To',
  sectionMeta: 'Invoice Details',
  sectionItems: 'Line Items',
  sectionTotals: 'Tax, Discount & Payment',
  sectionPayment: 'Bank Account & Notes',
  sectionImages: 'Images, Payment QR & Stamp',
  uploadLogo: 'Upload Logo',
  changeLogo: 'Change Logo',
  removeLogo: 'Remove Logo',
  logoHint: 'PNG, JPG, or SVG',
  itemPhotoAdd: 'Add item photo',
  itemPhotoChange: 'Change item photo',
  itemPhotoRemove: 'Remove item photo',
  paymentQrLabel: 'Payment QR Code (KHQR / ABA)',
  paymentQrUpload: 'Upload QR',
  paymentQrChange: 'Change QR',
  paymentQrRemove: 'Remove QR',
  signatureImageLabel: 'Company Stamp / Signature',
  signatureImageUpload: 'Upload Stamp / Signature',
  signatureImageChange: 'Change Stamp',
  signatureImageRemove: 'Remove Stamp',
  attachedImagesLabel: 'Attached Invoice Photos',
  attachedImagesUpload: 'Add Photos',
  attachedImagesDropHint: 'Drop or click to attach product photos or reference images (up to 6)',
  attachedImagesCaptionPlaceholder: 'Photo caption (optional)...',
  attachedImagesRemove: 'Remove photo',
  attachedImagesLimitHint: 'Maximum of 6 attached photos reached',
  imageErrorType: 'Please choose a valid image file (JPG, PNG, WebP, or SVG).',
  imageErrorSize: 'Image file is too large (max 10MB per image).',
  imageSizeLabel: 'Image size',
  logoSizeLabel: 'Logo size',
  itemPhotoSizeLabel: 'Item photo size',
  qrSizeLabel: 'QR size',
  signatureSizeLabel: 'Stamp size',
  photoWidthLabel: 'Width',
  photoHeightLabel: 'Height',
  sizeSmall: 'S',
  sizeMedium: 'M',
  sizeLarge: 'L',
  sizeReset: 'Reset',
  docScanToPay: 'Scan to pay',
  docAttachedImages: 'Attached Photos',
  companyName: 'Business or Studio Name',
  address: 'Address',
  phone: 'Phone',
  email: 'Email',
  website: 'Website',
  taxId: 'VAT / Tax ID (TIN)',
  clientName: 'Client or Company Name',
  clientContact: 'Attention / Contact Person',
  invoiceNumber: 'Invoice Number',
  issueDate: 'Issue Date',
  dueDate: 'Due Date',
  status: 'Status',
  dualKhrToggle: 'Show Converted Currency on Invoice',
  exchangeRate: 'Custom Exchange Rate',
  customExchangeRateTitle: 'Custom Exchange Rate',
  secondaryCurrencyLabel: 'Convert to',
  saveDefaultRate: 'Save as default',
  savedDefaultRate: 'Default rate saved',
  resetDefaultRate: 'Reset',
  quickRatesLabel: 'Quick rates',
  customRatePlaceholder: 'Enter custom rate...',
  itemDescription: 'Item or Service Description',
  itemQty: 'Qty',
  itemPrice: 'Unit Price',
  itemTotal: 'Amount',
  addItem: 'Add Line Item',
  taxRate: 'Tax / VAT (%)',
  discount: 'Discount',
  shippingFee: 'Shipping / Handling',
  amountPaid: 'Deposit / Amount Paid',
  bankName: 'Bank Name (ABA / ACLEDA / KHQR)',
  accountName: 'Account Name',
  accountNumber: 'Account Number',
  notes: 'Notes to Client',
  terms: 'Payment Terms',
  docInvoice: 'INVOICE',
  docTaxInvoice: 'TAX INVOICE',
  docFrom: 'From',
  docBillTo: 'Bill To',
  docInvoiceNo: 'Invoice No.',
  docIssueDate: 'Issue Date',
  docDueDate: 'Due Date',
  docStatus: 'Status',
  docNo: '#',
  docDescription: 'Description',
  docQty: 'Qty',
  docUnitPrice: 'Unit Price',
  docAmount: 'Amount',
  docSubtotal: 'Subtotal',
  docDiscount: 'Discount',
  docTax: 'Tax / VAT',
  docShipping: 'Shipping',
  docGrandTotal: 'Grand Total',
  docGrandTotalKhr: 'Total in KHR',
  docTotalInCurrency: 'Total in',
  docBalanceDueInCurrency: 'Balance due in',
  docExchangeRateLabel: 'Exchange Rate',
  docAmountPaid: 'Amount Paid',
  docBalanceDue: 'Balance Due',
  docPaymentInfo: 'Payment Details',
  docBank: 'Bank',
  docAccountName: 'Account Name',
  docAccountNo: 'Account No.',
  docNotes: 'Notes',
  docTerms: 'Terms',
  docBuyerSignature: 'Buyer Signature & Name',
  docSellerSignature: 'Seller Signature & Name',
  docTin: 'VAT TIN',
  galleryTitle: '10 Professional Invoice Templates',
  gallerySubtitle: 'Select any design to preview and apply it immediately to your live invoice data.',
  useTemplate: 'Use Template',
  activeTemplate: 'Active',
  categories: {
    all: 'All (10)',
    business: 'Business',
    minimal: 'Minimal',
    creative: 'Creative',
    editorial: 'Editorial',
  },
  savedTitle: 'Saved Invoices',
  savedSubtitle: 'Manage, search, duplicate, or reopen your saved invoices anytime.',
  searchPlaceholder: 'Search by invoice number or client name...',
  filterAll: 'All',
  statTotalBilled: 'Total Billed',
  statPaid: 'Collected',
  statOutstanding: 'Outstanding',
  statCount: 'Invoices',
  colInvoice: 'Invoice #',
  colClient: 'Client',
  colTemplate: 'Template',
  colDate: 'Issue Date',
  colStatus: 'Status',
  colTotal: 'Total',
  colActions: 'Actions',
  actionEdit: 'Open',
  actionSaveImage: 'Save as image',
  actionDuplicate: 'Duplicate',
  actionDelete: 'Delete',
  exportJson: 'Export JSON',
  emptySavedTitle: 'No saved invoices yet',
  emptySavedDesc: 'Create your first invoice with any of the 10 templates and click Save.',
  emptyFilterTitle: 'No matching invoices',
  emptyFilterDesc: 'Try adjusting your search query or clearing the status filter.',
  clearFilters: 'Clear filters',
  statuses: {
    draft: 'Draft',
    unpaid: 'Unpaid',
    paid: 'Paid',
    overdue: 'Overdue',
  },
  errInvoiceNumber: 'Invoice number is required.',
  errBusinessName: 'Business name is required.',
  errClientName: 'Client name is required.',
  errItems: 'Add at least one line item with a description and valid amount.',
  errExchangeRate: 'Please enter a valid exchange rate greater than 0.',
  validationBanner: 'Please fix the required fields highlighted below before saving or printing.',
  livePreviewLabel: 'Live A4 Preview',
  zoomOut: 'Zoom out',
  zoomIn: 'Zoom in',
  zoomReset: 'Reset zoom',
  fitPage: 'Fit Page',
  fitWidth: 'Fit Width',
};

export function getCopy(lang: Language): UiCopy {
  return lang === 'km' ? KM_COPY : EN_COPY;
}
