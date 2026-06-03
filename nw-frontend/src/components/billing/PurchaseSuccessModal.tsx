import { Check } from 'lucide-react';
import { Modal, Button } from '@/components/ui';

interface PurchaseSuccessModalProps {
  open: boolean;
  onClose: () => void;
  invoiceId?: string;
  type: string;
}

export function PurchaseSuccessModal({
  open,
  onClose,
  invoiceId,
  type,
}: PurchaseSuccessModalProps) {
  const getCreditsText = () => {
    switch (type) {
      case 'AI_TEXT_PACK':
        return '500 AI Text Credits';
      default:
        return 'Credits';
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Payment Successful"
      size="sm"
    >
      <div className="flex flex-col items-center text-center py-8">
        <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mb-4">
          <Check className="w-8 h-8 text-success" />
        </div>
        <h3 className="text-lg font-semibold mb-2">Purchase Complete</h3>
        <p className="text-sm text-surface-400 mb-6">
          You've successfully purchased {getCreditsText()}!
        </p>
        {invoiceId && (
          <p className="text-xs text-surface-500 mb-6">
            Invoice ID: <span className="font-mono">{invoiceId}</span>
          </p>
        )}
        <Button onClick={onClose} className="w-full">
          Continue
        </Button>
      </div>
    </Modal>
  );
}
