import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Camera, Upload, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import { tenancyService, type UpdateTenantProfileDto } from '@/services/tenancy.service';
import { mediaService } from '@/services/media.service';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { keys } from '@/lib/queryKeys';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(200),
  bio: z.string().max(2000).optional().or(z.literal('')),
  websiteUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
  primaryColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Must be a hex color (#RRGGBB)')
    .optional()
    .or(z.literal('')),
  secondaryColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Must be a hex color (#RRGGBB)')
    .optional()
    .or(z.literal('')),
});
type ProfileForm = z.infer<typeof profileSchema>;

export default function SettingsOverviewPage() {
  const qc = useQueryClient();
  const [photoUploading, setPhotoUploading] = useState(false);
  const photoRef = useRef<HTMLInputElement>(null);

  const { data: profile, isLoading } = useQuery({
    queryKey: keys.settings.profile(),
    queryFn: () => tenancyService.getProfile(),
    staleTime: 5 * 60 * 1000,
  });

  const { mutate: saveProfile, isPending: saving } = useMutation({
    mutationFn: (data: UpdateTenantProfileDto) => tenancyService.updateProfile(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.settings.profile() });
      toast.success('Profile saved');
    },
    onError: () => toast.error('Failed to save profile'),
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    values: {
      name: profile?.name ?? '',
      bio: profile?.bio ?? '',
      websiteUrl: profile?.websiteUrl ?? '',
      primaryColor: profile?.primaryColor ?? '#1E40AF',
      secondaryColor: profile?.secondaryColor ?? '#6B7280',
    },
  });

  const primaryColor = watch('primaryColor');
  const secondaryColor = watch('secondaryColor');

  function onSubmit(data: ProfileForm) {
    saveProfile({
      name: data.name,
      bio: data.bio || undefined,
      websiteUrl: data.websiteUrl || undefined,
      primaryColor: data.primaryColor || undefined,
      secondaryColor: data.secondaryColor || undefined,
    });
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoUploading(true);
    try {
      const media = await mediaService.uploadFile(file);
      saveProfile({ photoUrl: media.url });
    } catch {
      toast.error('Failed to upload photo');
    } finally {
      setPhotoUploading(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="animate-spin text-primary-400" size={28} />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Profile Settings"
        subtitle="Manage your candidate profile and brand."
        breadcrumbs={[{ label: 'Settings', to: '/dashboard/settings' }, { label: 'Profile' }]}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Photo */}
        <Card className="bg-[#1E2A3A] border-white/5">
          <CardHeader>
            <h3 className="font-semibold text-white">Candidate Photo</h3>
          </CardHeader>
          <CardBody>
            <div className="flex items-center gap-6">
              <div className="relative">
                {profile?.photoUrl ? (
                  <img
                    src={profile.photoUrl}
                    alt="Profile"
                    className="h-20 w-20 rounded-full object-cover border-2 border-white/10"
                  />
                ) : (
                  <div className="h-20 w-20 rounded-full bg-primary-500/20 flex items-center justify-center border-2 border-white/10">
                    <Camera size={28} className="text-primary-400" />
                  </div>
                )}
                {photoUploading && (
                  <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center">
                    <Loader2 className="animate-spin text-white" size={20} />
                  </div>
                )}
              </div>
              <div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => photoRef.current?.click()}
                  disabled={photoUploading}
                >
                  <Upload size={14} /> Upload Photo
                </Button>
                <p className="text-xs text-surface-400 mt-1">JPG or PNG, max 5 MB</p>
                <input
                  ref={photoRef}
                  type="file"
                  accept="image/jpeg,image/png"
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Basic Info */}
        <Card className="bg-[#1E2A3A] border-white/5">
          <CardHeader>
            <h3 className="font-semibold text-white">Basic Information</h3>
          </CardHeader>
          <CardBody className="space-y-4">
            {errors.root && <Alert variant="error" title={(errors.root as any).message} />}
            <Input
              label="Candidate / Party Name"
              required
              error={errors.name?.message}
              {...register('name')}
            />
            <div>
              <label className="block text-sm font-medium text-surface-300 mb-1">Bio</label>
              <textarea
                rows={4}
                placeholder="Write a brief bio..."
                className="w-full rounded-brand bg-[#0F1923] border border-white/10 text-white placeholder-surface-500 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 resize-none"
                {...register('bio')}
              />
              {errors.bio && <p className="text-xs text-error mt-1">{errors.bio.message}</p>}
            </div>
            <Input
              label="Website URL"
              type="url"
              placeholder="https://yourwebsite.com"
              error={errors.websiteUrl?.message}
              {...register('websiteUrl')}
            />
          </CardBody>
        </Card>

        {/* Brand Kit */}
        <Card className="bg-[#1E2A3A] border-white/5">
          <CardHeader>
            <h3 className="font-semibold text-white">Brand Kit</h3>
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1">
                  Primary Color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={primaryColor || '#1E40AF'}
                    onChange={(e) => setValue('primaryColor', e.target.value, { shouldDirty: true })}
                    className="h-10 w-12 cursor-pointer rounded border border-white/10 bg-transparent"
                  />
                  <Input
                    placeholder="#1E40AF"
                    error={errors.primaryColor?.message}
                    {...register('primaryColor')}
                    className="flex-1"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1">
                  Secondary Color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={secondaryColor || '#6B7280'}
                    onChange={(e) => setValue('secondaryColor', e.target.value, { shouldDirty: true })}
                    className="h-10 w-12 cursor-pointer rounded border border-white/10 bg-transparent"
                  />
                  <Input
                    placeholder="#6B7280"
                    error={errors.secondaryColor?.message}
                    {...register('secondaryColor')}
                    className="flex-1"
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4 p-3 rounded-brand bg-[#0F1923]/50 border border-white/5">
              <div
                className="h-8 w-8 rounded"
                style={{ backgroundColor: primaryColor || '#1E40AF' }}
              />
              <div
                className="h-8 w-8 rounded"
                style={{ backgroundColor: secondaryColor || '#6B7280' }}
              />
              <span className="text-xs text-surface-400">Color preview</span>
            </div>
          </CardBody>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" loading={saving} disabled={!isDirty}>
            Save Profile
          </Button>
        </div>
      </form>
    </div>
  );
}
