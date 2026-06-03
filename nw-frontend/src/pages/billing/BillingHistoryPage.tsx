import React, { useState } from 'react';
import { Zap, Package, CheckCircle, XCircle, Filter, Download, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardBody } from '@/components/ui';
import { Tabs, TabList, Tab, TabPanel, Select, Button } from '@/components/ui';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { useAiCreditLogs, usePurchasedAddOns, useInvoices } from '@/hooks/useBilling';
import { billingService } from '@/services/billing.service';
import { formatDate } from '@/utils/format';
import { cn } from '@/utils/cn';

const AI_MODELS = [
  { value: '', label: 'All Models' },
  { value: 'GROQ_LLAMA', label: 'Llama 3 (Groq)' },
  { value: 'GPT4O_MINI', label: 'GPT-4o Mini' },
  { value: 'GEMINI_1_5_FLASH', label: 'Gemini 1.5 Flash' },
  { value: 'GEMINI_1_5_PRO', label: 'Gemini 1.5 Pro' },
  { value: 'CLAUDE_HAIKU', label: 'Claude Haiku' },
  { value: 'CLAUDE_SONNET', label: 'Claude Sonnet' },
  { value: 'STABILITY_AI', label: 'Stability AI' },
];

const TASK_TYPES = [
  { value: '', label: 'All Tasks' },
  { value: 'TEXT', label: 'Text Generation' },
  { value: 'IMAGE', label: 'Image Generation' },
  { value: 'SPEECH', label: 'Speech-to-Text' },
  { value: 'TRANSLATION', label: 'Translation' },
];

export default function BillingHistoryPage() {
  const [activeTab, setActiveTab] = useState('invoices');
  const [invoicePage, setInvoicePage] = useState(1);
  const [addonPage, setAddonPage] = useState(1);
  const [aiPage, setAiPage] = useState(1);
  const [modelFilter, setModelFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const { data: invoices, isLoading: loadingInvoices } = useInvoices(invoicePage);
  const { data: addons, isLoading: loadingAddons } = usePurchasedAddOns(addonPage);
  const { data: aiLogs, isLoading: loadingAi } = useAiCreditLogs({
    page: aiPage,
    model: modelFilter || undefined,
    generationType: typeFilter || undefined,
  });

  const handleDownloadInvoice = async (invoiceId: string) => {
    if (!invoiceId) return;

    try {
      const blob = await billingService.downloadInvoice(invoiceId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${invoiceId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success('Invoice download started');
    } catch (error) {
      toast.error('Failed to download invoice');
    }
  };

  const handleExportAiLogs = () => {
    const params = new URLSearchParams();
    if (modelFilter) params.set('model', modelFilter);
    if (typeFilter) params.set('generationType', typeFilter);

    const apiBase = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';
    const a = document.createElement('a');
    a.href = `${apiBase}/billing/ai-logs/export?${params.toString()}`;
    a.download = `ai-usage-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    toast.success('Export started');
  };

  const invoiceColumns: Column<any>[] = [
    {
      key: 'number',
      header: 'Invoice #',
      cell: (row) => row.number || row.invoiceId || row.id,
    },
    {
      key: 'createdAt',
      header: 'Date',
      cell: (row) => formatDate(row.createdAt),
    },
    {
      key: 'description',
      header: 'Description',
      cell: (row) => row.description ?? 'Subscription charge',
    },
    {
      key: 'amountPaid',
      header: 'Amount',
      align: 'right',
      cell: (row) => `₹${(row.amountPaid / 100).toLocaleString()}`,
    },
    {
      key: 'status',
      header: 'Status',
      cell: (row) => (
        <Badge variant={row.status === 'PAID' ? 'success' : row.status === 'FAILED' ? 'error' : 'secondary'}>
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'download',
      header: '',
      align: 'right',
      cell: (row) => (
        row.invoiceId ? (
          <Button variant="ghost" size="sm" onClick={() => handleDownloadInvoice(row.invoiceId)}>
            <FileText size={14} className="mr-1" /> Download
          </Button>
        ) : (
          <span className="text-xs text-surface-500 italic">Unavailable</span>
        )
      ),
    },
  ];

  const addonColumns: Column<any>[] = [
    {
      key: 'purchasedAt',
      header: 'Date',
      cell: (row) => formatDate(row.purchasedAt),
    },
    {
      key: 'type',
      header: 'Add-on Type',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Package size={14} className="text-primary-400" />
          <span className="font-medium text-white">{row.type.replace(/_/g, ' ')}</span>
        </div>
      ),
    },
    {
      key: 'quantity',
      header: 'Units',
      cell: (row) => row.quantity.toLocaleString(),
    },
    {
      key: 'remaining',
      header: 'Remaining',
      cell: (row) => (
        <span className={cn("font-mono", row.remaining === 0 ? "text-surface-500" : "text-success")}>
          {row.remaining.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'priceTotal',
      header: 'Amount',
      align: 'right',
      cell: (row) => `₹${(row.priceTotal / 100).toLocaleString()}`,
    },
    {
      key: 'invoice',
      header: '',
      align: 'right',
      cell: (row) => (
        row.invoiceId ? (
          <Button variant="ghost" size="sm" onClick={() => handleDownloadInvoice(row.invoiceId)}>
            <FileText size={14} className="mr-1" /> Invoice
          </Button>
        ) : (
          <span className="text-xs text-surface-500 italic">Processing</span>
        )
      ),
    },
  ];

  const aiColumns: Column<any>[] = [
    {
      key: 'createdAt',
      header: 'Time',
      cell: (row) => formatDate(row.createdAt),
    },
    {
      key: 'generationType',
      header: 'Task',
      cell: (row) => (
        <Badge variant="default" className="uppercase text-[10px]">
          {row.generationType}
        </Badge>
      ),
    },
    {
      key: 'model',
      header: 'AI Model',
      cell: (row) => <span className="text-xs text-surface-400 font-mono">{row.model}</span>,
    },
    {
      key: 'creditsUsed',
      header: 'Credits',
      cell: (row) => (
        <div className="flex items-center gap-1 text-accent-400 font-bold">
          <Zap size={12} />
          {row.creditsUsed}
        </div>
      ),
    },
    {
      key: 'success',
      header: 'Status',
      align: 'right',
      cell: (row) => row.success ? <CheckCircle size={16} className="text-success ml-auto" /> : <XCircle size={16} className="text-error ml-auto" />,
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Billing History"
        subtitle="Track your resource consumption and purchases"
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Billing', to: '/dashboard/billing' }, { label: 'History' }]}
      />

      <Card className="bg-[#1E2A3A] border-white/5 overflow-hidden">
        <Tabs value={activeTab} onChange={setActiveTab} variant="underline" className="px-6 pt-2">
          <TabList>
            <Tab value="invoices">Invoices</Tab>
            <Tab value="addons">Add-on Purchases</Tab>
            <Tab value="ai-usage">AI Consumption</Tab>
          </TabList>

          <TabPanel value="invoices" className="py-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
              <div>
                <p className="text-sm text-surface-400">Recent invoices for your subscription and add-on purchases.</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs uppercase tracking-widest text-surface-500">Page {invoicePage}{invoices?.meta.totalPages ? ` of ${invoices.meta.totalPages}` : ''}</span>
                <Button variant="outline" size="sm" disabled={invoicePage <= 1} onClick={() => setInvoicePage((prev) => Math.max(prev - 1, 1))}>
                  Prev
                </Button>
                <Button variant="outline" size="sm" disabled={invoices?.meta?.hasNext === false} onClick={() => setInvoicePage((prev) => prev + 1)}>
                  Next
                </Button>
              </div>
            </div>
            <DataTable columns={invoiceColumns} data={invoices?.items ?? []} isLoading={loadingInvoices} keyFn={(r) => r.id} />
          </TabPanel>

          <TabPanel value="addons" className="py-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
              <div>
                <p className="text-sm text-surface-400">Purchased add-ons are listed here for easy tracking.</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs uppercase tracking-widest text-surface-500">Page {addonPage}{addons?.meta.totalPages ? ` of ${addons.meta.totalPages}` : ''}</span>
                <Button variant="outline" size="sm" disabled={addonPage <= 1} onClick={() => setAddonPage((prev) => Math.max(prev - 1, 1))}>
                  Prev
                </Button>
                <Button variant="outline" size="sm" disabled={addons?.meta?.hasNext === false} onClick={() => setAddonPage((prev) => prev + 1)}>
                  Next
                </Button>
              </div>
            </div>
            <DataTable columns={addonColumns} data={addons?.items ?? []} isLoading={loadingAddons} keyFn={(r) => r.id} />
          </TabPanel>

          <TabPanel value="ai-usage" className="py-4">
            <div className="flex flex-wrap gap-4 mb-6 p-4 bg-[#0F1923]/30 rounded-lg border border-white/5 items-end">
              <div className="flex items-center gap-2 text-surface-400 mb-7 mr-2">
                <Filter size={16} />
                <span className="text-xs font-medium uppercase tracking-wider">Filters</span>
              </div>
              <Select
                label="AI Model"
                value={modelFilter}
                onChange={(e) => {
                  setModelFilter(e.target.value);
                  setAiPage(1);
                }}
                options={AI_MODELS}
                className="w-48"
              />
              <Select
                label="Task Type"
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setAiPage(1);
                }}
                options={TASK_TYPES}
                className="w-48"
              />
              <div className="flex-1" />
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportAiLogs}
                className="h-10 mt-1"
              >
                <Download size={16} className="mr-2" /> Export CSV
              </Button>
            </div>
            <DataTable columns={aiColumns} data={aiLogs?.items ?? []} isLoading={loadingAi} keyFn={(r) => r.id} />
          </TabPanel>
        </Tabs>
      </Card>
    </div>
  );
}