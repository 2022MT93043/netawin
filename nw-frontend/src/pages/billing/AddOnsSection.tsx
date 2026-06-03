import React from 'react';
import { Package, Zap, Image } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatCurrency } from '@/utils/format';

interface AddOnCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  basePrice: number;
  onBuy: (type: string, qty: number) => void;
  type: string;
}

function AddOnCard({ title, description, icon, basePrice, onBuy, type }: AddOnCardProps) {
  const [qty, setQty] = React.useState(1);

  return (
    <Card className="bg-[#1E2A3A] border-white/5 hover:border-primary-500/30 transition-all">
      <CardBody className="p-6 flex flex-col">
        <div className="flex items-start justify-between mb-4">
          <div className="p-3 bg-primary-500/10 rounded-lg text-primary-400">
            {icon}
          </div>
        </div>
        
        <h3 className="font-bold text-white text-lg mb-1">{title}</h3>
        <p className="text-xs text-surface-400 mb-4 line-clamp-2">{description}</p>

        <div className="flex-1 mb-6">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-primary-400">{formatCurrency(basePrice * qty)}</span>
            <span className="text-xs text-surface-500">{qty > 1 ? `(${qty}x)` : ''}</span>
          </div>
          <p className="text-[10px] text-surface-600 mt-1 uppercase font-semibold">One-time purchase</p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={qty}
            onChange={(e) => setQty(Number(e.target.value))}
            className="flex-1 bg-[#0F1923] border border-white/10 text-white text-sm rounded px-3 py-2 focus:outline-none focus:border-primary-500 transition-colors"
          >
            {[1, 2, 5, 10, 25, 50].map((v) => (
              <option key={v} value={v}>
                {v}x
              </option>
            ))}
          </select>
          <Button
            variant="primary"
            size="sm"
            onClick={() => onBuy(type, qty)}
            className="px-4"
          >
            Buy Now
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}

interface AddOnsSectionProps {
  onBuy: (type: string, qty: number) => void;
}

export function AddOnsSection({ onBuy }: AddOnsSectionProps) {
  const addons = [
    {
      type: 'AI_TEXT_PACK',
      title: 'AI Content Credits',
      description: 'Generate more AI-powered content, SMS campaigns, and voter outreach messages',
      icon: <Zap size={24} />,
      basePrice: 999,
    },
    {
      type: 'SMS_PACK',
      title: 'SMS Credits',
      description: 'Send unlimited SMS messages to your voter base for campaigns and updates',
      icon: <Package size={24} />,
      basePrice: 299,
    },
    {
      type: 'AI_IMAGE_PACK',
      title: 'Image Generation',
      description: 'Create AI-generated images for social media posts and campaign materials',
      icon: <Image size={24} />,
      basePrice: 1999,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Add-Ons</h2>
        <p className="text-surface-400">Boost your campaign with additional credits and resources</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {addons.map((addon) => (
          <AddOnCard
            key={addon.type}
            title={addon.title}
            description={addon.description}
            icon={addon.icon}
            basePrice={addon.basePrice}
            type={addon.type}
            onBuy={onBuy}
          />
        ))}
      </div>

      <Card className="bg-accent-500/5 border-accent-500/10">
        <CardBody className="p-6">
          <p className="text-sm text-surface-300">
            <span className="font-bold text-accent-400">💡 Tip:</span> Add-ons expire 1 year from purchase. 
            Unused credits carry over until expiration. Purchase multiple packs to get better value.
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
