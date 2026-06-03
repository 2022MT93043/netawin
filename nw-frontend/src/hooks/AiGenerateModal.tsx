import React, { useState } from 'react';
import { Sparkles, Wand2, Check, RefreshCw, ArrowLeft, Zap } from 'lucide-react';
import { Modal, Button, Input, Select, TextArea, Card, CardBody, Badge } from '@/components/ui';
import { useAiGenerate, useCreateContent, useDebounce, useAuth, usePurchaseAddon, useVerifyAddonPayment, useAiCreditStatus } from '@/hooks';
import { cn } from '@/utils/cn';
import { toast } from 'sonner';
import { PurchaseSuccessModal } from '../billing/PurchaseSuccessModal';

interface AiGenerateModalProps {
  onClose: () => void;
}

const TONE_OPTIONS = [
  { value: 'professional', label: 'Professional' },
  { value: 'inspiring', label: 'Inspiring/Visionary' },
  { value: 'assertive', label: 'Assertive/Aggressive' },
  { value: 'friendly', label: 'Friendly/Approachable' },
  { value: 'humorous', label: 'Humorous/Sarcastic' },
  { value: 'local', label: 'Rooted/Local Dialect' },
];

const LANGUAGE_OPTIONS = [
  { value: 'hi', label: 'Hindi' },
  { value: 'en', label: 'English' },
  { value: 'mr', label: 'Marathi' },
  { value: 'te', label: 'Telugu' },
  { value: 'ta', label: 'Tamil' },
  { value: 'bn', label: 'Bengali' },
];

type Step = 'input' | 'results';

export function AiGenerateModal({ onClose }: AiGenerateModalProps) {
  const [step, setStep] = useState<Step>('input');
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('professional');
  const [language, setLanguage] = useState('hi');
  const [results, setResults] = useState<string[]>([]);
  const [selectedResult, setSelectedResult] = useState<number | null>(null);
  const [aiMetadata, setAiMetadata] = useState<{ warnings: string[]; flagged: boolean } | null>(null);

  const [successData, setSuccessData] = useState<{ invoiceId?: string; type: string } | null>(null);

  const { user } = useAuth();
  const { data: credits, isLoading: isCreditsLoading } = useAiCreditStatus();
  const { mutate: generate, isPending: isGenerating } = useAiGenerate();
  const { mutate: createContent, isPending: isSaving } = useCreateContent();
  const { mutate: initPurchase, isPending: isInitializing } = usePurchaseAddon();
  const { mutate: verifyPayment, isPending: isVerifying } = useVerifyAddonPayment();

  const handleGenerate = () => {
    if (!topic.trim()) {
      toast.error('Please enter a topic or prompt');
      return;
    }

    generate(
      { topic, tone, language, count: 3 },
      {
        onSuccess: (data: any) => {
          setResults(data.options || []);
          setAiMetadata({ warnings: data.warnings || [], flagged: !!data.flagged });
          setStep('results');
        },
        onError: () => {
          toast.error('AI Generation failed. Please check your credits.');
        },
      }
    );
  };

  const handleSaveSelection = () => {
    if (selectedResult === null) return;

    createContent(
      {
        title: `AI Generated: ${topic.substring(0, 30)}...`,
        body: results[selectedResult],
        type: 'TEXT',
        aiGenerated: true,
        language,
        status: 'DRAFT',
        metadata: { aiGuardrails: aiMetadata },
      },
      {
        onSuccess: () => {
          onClose();
        },
      }
    );
  };

  const handleTopUp = () => {
    // Initialize the Razorpay Order via backend
    initPurchase({ type: 'AI_TEXT_PACK', quantity: 500 }, {
      onSuccess: (order) => {
        const options = {
          key: order.keyId,
          amount: order.amount,
          currency: order.currency,
          name: "NetaWin",
          description: "500 AI Text Credits Pack",
          order_id: order.orderId,
          prefill: {
            name: user?.fullName,
            email: user?.email,
          },
          handler: (response: any) => {
            // Verification flow after Razorpay success
            verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              type: order.type,
              quantity: order.quantity
            }, {
              onSuccess: (data: any) => {
                setSuccessData({ invoiceId: data.invoiceId, type: order.type });
              }
            });
          },
          modal: {
            ondismiss: () => toast.info('Top-up cancelled'),
          },
          theme: { color: "#2B5F8E" },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      }
    });
  };

  const remainingPercentage = credits && credits.totalCapacity > 0
    ? (credits.totalAvailable / credits.totalCapacity) * 100
    : 0;

  const isLowCredits = credits ? credits.totalAvailable < 10 : false;
  const isCriticalCredits = credits ? credits.totalAvailable < 5 : false;

  return (
    <Modal
      open
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <Sparkles className="text-accent-400 w-5 h-5" />
          <span>AI Content Architect</span>
        </div>
      }
      size={step === 'input' ? 'md' : 'xl'}
      className="bg-[#1E2A3A]"
      footer={
        <div className="flex justify-between w-full">
          {step === 'results' ? (
            <Button variant="ghost" onClick={() => setStep('input')} disabled={isSaving}>
              <ArrowLeft size={16} className="mr-2" /> Back
            </Button>
          ) : (
            <div />
          )}
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} disabled={isGenerating || isSaving}>
              Cancel
            </Button>
            {step === 'input' ? (
              <Button onClick={handleGenerate} loading={isGenerating}>
                <Wand2 size={16} className="mr-2" /> Generate Options
              </Button>
            ) : (
              <Button 
                onClick={handleSaveSelection} 
                disabled={selectedResult === null} 
                loading={isSaving}
              >
                <Check size={16} className="mr-2" /> Save as Draft
              </Button>
            )}
          </div>
        </div>
      }
    >
      {step === 'input' ? (
        <div className="space-y-4">
          {/* Credit Progress Bar */}
          {!isCreditsLoading && credits && (
            <div className="p-3 bg-[#0F1923]/50 rounded-lg border border-white/5 mb-2 animate-fade-in">
              <div className="flex justify-between items-center text-xs mb-2">
                <span className="text-surface-400 font-medium">Available AI Credits</span>
                <div className="flex items-center gap-2">
                  <button 
                    type="button"
                    onClick={handleTopUp}
                    disabled={isInitializing || isVerifying}
                    className="text-[10px] font-bold text-primary-400 hover:text-primary-300 uppercase tracking-wider flex items-center gap-1 disabled:opacity-50"
                  >
                    <Zap size={10} className="fill-current" />
                    Buy Pack
                  </button>
                  <span className={cn(
                    "font-bold",
                    isCriticalCredits ? "text-error" : isLowCredits ? "text-warning" : "text-primary-400"
                  )}>
                    {credits.totalAvailable} remaining
                  </span>
                </div>
              </div>
              <div className="h-1.5 w-full bg-surface-800 rounded-full overflow-hidden">
                <div 
                  className={cn(
                    "h-full transition-all duration-1000 ease-out",
                    isCriticalCredits ? "bg-error" : isLowCredits ? "bg-warning" : "bg-primary-500"
                  )}
                  style={{ width: `${remainingPercentage}%` }}
                />
              </div>
              {credits.addonRemaining > 0 && (
                <p className="text-[10px] text-surface-500 mt-2 italic">
                  Includes {credits.addonRemaining} add-on credits from your active packs.
                </p>
              )}
            </div>
          )}

          <TextArea
            label="What is this post about?"
            placeholder="e.g., Highlight our new education policy for rural youth or a birthday greeting for the party president..."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            rows={4}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Tone of Voice"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              options={TONE_OPTIONS}
            />
            <Select
              label="Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              options={LANGUAGE_OPTIONS}
            />
          </div>
          <p className="text-[10px] text-surface-500 italic">
            * Generates 3 unique variations. Uses 5 AI Credits.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-surface-400">Select the variation that fits your campaign best:</p>
            <Button variant="ghost" size="sm" onClick={handleGenerate} loading={isGenerating}>
              <RefreshCw size={14} className="mr-2" /> Regenerate
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {results.map((text, idx) => (
              <Card 
                key={idx} 
                onClick={() => setSelectedResult(idx)}
                className={cn(
                  "cursor-pointer transition-all border-2",
                  selectedResult === idx ? "border-primary-500 bg-primary-500/5" : "border-white/5 bg-[#0F1923]/30 hover:border-white/20"
                )}
              >
                <CardBody className="p-4 text-sm text-surface-200 leading-relaxed relative">
                  {selectedResult === idx && (
                    <Badge variant="success" className="absolute top-2 right-2">Selected</Badge>
                  )}
                  {text}
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      )}

      {successData && (
        <PurchaseSuccessModal
          open={!!successData}
          onClose={() => setSuccessData(null)}
          invoiceId={successData.invoiceId}
          type={successData.type}
        />
      )}
    </Modal>
  );
}