import type { InvoiceData } from '../../types/invoice';
import { getCopy } from '../../utils/i18n';
import { calculateInvoiceTotals } from '../../utils/invoiceMath';
import {
  ClassicCorporateTemplate,
  EditorialSerifTemplate,
  ExecutiveBannerTemplate,
  ModernMinimalistTemplate,
  SidebarStudioTemplate,
} from './TemplatesGroupA';
import {
  BoldGeometricTemplate,
  BrutalistMonoTemplate,
  CompactLedgerTemplate,
  KhmerTaxTemplate,
  SoftNordicTemplate,
} from './TemplatesGroupB';

interface InvoiceTemplateRendererProps {
  invoice: InvoiceData;
  isPrintMount?: boolean;
}

export function InvoiceTemplateRenderer({
  invoice,
  isPrintMount = false,
}: InvoiceTemplateRendererProps) {
  const totals = calculateInvoiceTotals(invoice);
  const copy = getCopy(invoice.language);
  const props = { invoice, totals, copy };

  const renderTemplate = () => {
    switch (invoice.templateId) {
      case 'modern-minimalist':
        return <ModernMinimalistTemplate {...props} />;
      case 'executive-banner':
        return <ExecutiveBannerTemplate {...props} />;
      case 'sidebar-studio':
        return <SidebarStudioTemplate {...props} />;
      case 'editorial-serif':
        return <EditorialSerifTemplate {...props} />;
      case 'bold-geometric':
        return <BoldGeometricTemplate {...props} />;
      case 'khmer-tax':
        return <KhmerTaxTemplate {...props} />;
      case 'compact-ledger':
        return <CompactLedgerTemplate {...props} />;
      case 'soft-nordic':
        return <SoftNordicTemplate {...props} />;
      case 'brutalist-mono':
        return <BrutalistMonoTemplate {...props} />;
      case 'classic-corporate':
      default:
        return <ClassicCorporateTemplate {...props} />;
    }
  };

  return (
    <div
      data-testid={isPrintMount ? 'invoice-print-document' : 'invoice-document'}
      data-template-id={invoice.templateId}
      className="w-[794px] min-h-[1123px] bg-white text-slate-900 overflow-hidden"
    >
      {renderTemplate()}
    </div>
  );
}
