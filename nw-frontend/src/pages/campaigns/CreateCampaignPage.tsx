import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Stepper, type Step } from '@/components/ui/Stepper';
import { Input } from '@/components/ui/Input';
import { TextArea } from '@/components/ui/TextArea';
import { Button } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui';
import { Select } from '@/components/ui/Select';
import { campaignService } from '@/services/campaign.service';
import { useToast } from '@/hooks/useToast';

const campaignSchema = z.object({
  // Step 1: Basic Info
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),

  // Step 2: Target Audience
  region: z.string().min(1, 'Region is required'),
  audienceSegment: z.string().min(1, 'Please select an audience segment'),

  // Step 3: Scheduling
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional(),
});

type CampaignFormValues = z.infer<typeof campaignSchema>;

const STEPS: Step[] = [
  { id: 0, label: 'Basic Info', description: 'Campaign identity' },
  { id: 1, label: 'Target Audience', description: 'Reach the right voters' },
  { id: 2, label: 'Scheduling', description: 'Timing and duration' },
];

export default function CreateCampaignPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const navigate = useNavigate();
  const toast = useToast();

  const form = useForm<CampaignFormValues>({
    resolver: zodResolver(campaignSchema),
    mode: 'onChange',
    defaultValues: {
      title: '',
      description: '',
      region: '',
      audienceSegment: '',
      startDate: new Date().toISOString().split('T')[0],
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: CampaignFormValues) => campaignService.create(data),
    onSuccess: () => {
      toast.success('Campaign created successfully!');
      navigate('/campaigns');
    },
  });

  const nextStep = async () => {
    const fields = getFieldsForStep(currentStep);
    const isValid = await form.trigger(fields as any);
    if (isValid) {
      setCurrentStep((prev) => Math.min(prev + 1, STEPS.length - 1));
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const onSubmit = (data: CampaignFormValues) => {
    createMutation.mutate(data);
  };

  const getFieldsForStep = (step: number) => {
    switch (step) {
      case 0:
        return ['title', 'description'];
      case 1:
        return ['region', 'audienceSegment'];
      case 2:
        return ['startDate', 'endDate'];
      default:
        return [];
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 animate-fade-in">
      <div className="mb-8">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/campaigns')}
          className="mb-4 -ml-2 text-surface-400"
        >
          <ArrowLeft size={16} className="mr-2" />
          Back to Campaigns
        </Button>
        <h1 className="text-3xl font-bold text-white">Create New Campaign</h1>
        <p className="text-surface-400 mt-2">
          Follow the steps below to launch your outreach program.
        </p>
      </div>

      <Card className="bg-[#1E2A3A] border-white/5 overflow-visible">
        <CardBody className="p-0">
          <div className="grid grid-cols-1 md:grid-cols-4">
            {/* Sidebar Stepper */}
            <div className="p-6 border-b md:border-b-0 md:border-r border-white/5 bg-[#0F1923]/30 rounded-l-brand-lg">
              <Stepper steps={STEPS} current={currentStep} orientation="vertical" />
            </div>

            {/* Form Content */}
            <div className="md:col-span-3 p-8">
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {currentStep === 0 && (
                  <div className="space-y-4 animate-slide-in-right">
                    <h2 className="text-xl font-semibold text-white">Basic Information</h2>
                    <Input
                      label="Campaign Title"
                      placeholder="e.g., General Election 2024 - North Zone"
                      error={form.formState.errors.title?.message}
                      {...form.register('title')}
                    />
                    <TextArea
                      label="Description"
                      placeholder="Describe the main objectives and goals of this campaign..."
                      rows={5}
                      error={form.formState.errors.description?.message}
                      {...form.register('description')}
                    />
                  </div>
                )}

                {currentStep === 1 && (
                  <div className="space-y-4 animate-slide-in-right">
                    <h2 className="text-xl font-semibold text-white">Target Audience</h2>
                    <Input
                      label="Constituency / Region"
                      placeholder="Enter the targeted geographical area"
                      error={form.formState.errors.region?.message}
                      {...form.register('region')}
                    />
                    <Select
                      label="Audience Segment"
                      error={form.formState.errors.audienceSegment?.message}
                      {...form.register('audienceSegment')}
                      options={[
                        { value: '', label: 'Select a segment' },
                        { value: 'youth', label: 'Youth Voters (18-30)' },
                        { value: 'rural', label: 'Rural Communities' },
                        { value: 'urban', label: 'Urban Professionals' },
                        { value: 'senior', label: 'Senior Citizens' },
                      ]}
                    />
                  </div>
                )}

                {currentStep === 2 && (
                  <div className="space-y-4 animate-slide-in-right">
                    <h2 className="text-xl font-semibold text-white">Scheduling</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        type="date"
                        label="Start Date"
                        error={form.formState.errors.startDate?.message}
                        {...form.register('startDate')}
                      />
                      <Input
                        type="date"
                        label="End Date (Optional)"
                        error={form.formState.errors.endDate?.message}
                        {...form.register('endDate')}
                      />
                    </div>
                    <div className="p-4 bg-primary-500/10 border border-primary-500/20 rounded-lg">
                      <p className="text-sm text-primary-200">
                        Review your details before launching. You can pause or archive the campaign
                        at any time from the dashboard.
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-6 border-t border-white/5">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={prevStep}
                    disabled={currentStep === 0}
                  >
                    Previous
                  </Button>

                  {currentStep === STEPS.length - 1 ? (
                    <Button type="submit" loading={createMutation.isPending}>
                      <Check size={18} className="mr-2" />
                      Launch Campaign
                    </Button>
                  ) : (
                    <Button type="button" onClick={nextStep}>
                      Next Step
                      <ArrowRight size={18} className="ml-2" />
                    </Button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
