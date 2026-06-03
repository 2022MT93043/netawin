import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Alert } from '@/components/ui/Alert';
import { useInviteMember } from '@/hooks/useTeam';
import { useServerErrors } from '@/lib/formUtils';
import type { UserRole } from '@/types';

const inviteSchema = z.object({
  fullName: z.string().min(2, 'Name required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
  role: z.enum(['CAMPAIGN_MANAGER', 'FIELD_AGENT', 'VIEWER'] as [UserRole, ...UserRole[]]),
});
type InviteForm = z.infer<typeof inviteSchema>;

const ROLE_OPTIONS = [
  { value: 'CAMPAIGN_MANAGER', label: 'Campaign Manager' },
  { value: 'FIELD_AGENT', label: 'Field Agent' },
  { value: 'VIEWER', label: 'Viewer (read-only)' },
];

export function InviteMemberModal({ onClose }: { onClose: () => void }) {
  const { mutate, isPending } = useInviteMember();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<InviteForm>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { role: 'FIELD_AGENT' },
  });
  const handleServerError = useServerErrors(setError);

  function onSubmit(data: InviteForm) {
    mutate(
      { fullName: data.fullName, email: data.email || undefined, role: data.role },
      { onSuccess: onClose, onError: handleServerError },
    );
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Invite Team Member"
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button form="invite-form" loading={isPending} type="submit">Send Invite</Button>
        </>
      }
    >
      <form id="invite-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {errors.root && <Alert variant="error" title={errors.root.message} />}
        <Input
          label="Full Name"
          required
          error={errors.fullName?.message}
          {...register('fullName')}
        />
        <Input
          label="Email Address"
          type="email"
          placeholder="colleague@party.org"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Phone (optional)"
          type="tel"
          placeholder="+91XXXXXXXXXX"
          error={errors.phone?.message}
          {...register('phone')}
        />
        <Select
          label="Role"
          required
          error={errors.role?.message}
          options={ROLE_OPTIONS}
          {...register('role')}
        />
      </form>
    </Modal>
  );
}
