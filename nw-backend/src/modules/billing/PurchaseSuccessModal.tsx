import React from 'react';
import { CheckCircle, Download, Zap } from 'lucide-react';
import { Modal, Button } from '@/components/ui';
import { useAiCreditStatus } from '@/hooks/useBilling';

interface PurchaseSuccessModalProps {
  open: boolean;
  onClose: () => void;
  invoiceId?: string;
  type: string;
}

export function PurchaseSuccessModal({ open, onClose, invoiceId, type }: PurchaseSuccessModalProps) {
  const { data: credits, isLoading } = useAiCreditStatus();

  const handleDownload = () => {
    if (!invoiceId) return;
    const apiBase = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';
    const a = document.createElement('a');
    a.href = `${apiBase}/billing/invoices/${invoiceId}/download`;
    a.download = `invoice-${invoiceId}.pdf`;
    a.click();
  };

  return (
    <Modal open={open} onClose={onClose} title="Payment Successful" size="sm" className="bg-[#1E2A3A]">
      <div className="text-center py-4 space-y-6">
        <div className="flex justify-center">
          <div className="bg-success/10 p-4 rounded-full">
            <CheckCircle className="w-12 h-12 text-success" />
          </div>
        </div>

        <div>
          <h3 className="text-lg font-bold text-white">Credits Activated!</h3>
          <p className="text-surface-400 text-sm mt-1">
            Your {type.replace(/_/g, ' ')} has been added to your account.
          </p>
        </div>

        <div className="bg-[#0F1923]/50 rounded-lg p-4 border border-white/5">
          <p className="text-xs text-surface-500 uppercase font-semibold mb-1 tracking-wider">New Total Balance</p>
          <div className="flex items-center justify-center gap-2 text-primary-400 font-bold text-2xl">
            <Zap size={20} className="fill-current" />
            {isLoading ? '...' : credits?.totalAvailable?.toLocaleString()}
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-2">
          {invoiceId && (
            <Button variant="outline" onClick={handleDownload} className="w-full">
              <Download size={16} className="mr-2" /> Download Invoice
            </Button>
          )}
          <Button onClick={onClose} className="w-full bg-primary-500 hover:bg-primary-600">
            Great, thanks!
          </Button>
        </div>
      </div>
    </Modal>
  );
}