import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal, Button, Input, Select } from '@/components/ui';
import { useInviteMember } from '@/hooks/useTeam';
import { useServerErrors } from '@/lib/formUtils';
import type { UserRole } from '@/types';

interface InviteMemberModalProps {
  onClose: () => void;
}

const ROLES: { value: UserRole; label: string }[] = [
  { value: 'CAMPAIGN_MANAGER', label: 'Campaign Manager' },
  { value: 'FIELD_AGENT', label: 'Field Agent' },
  { value: 'VIEWER', label: 'Viewer' },
];

const schema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Invalid email address'),
  role: z.nativeEnum(UserRole).refine(role => role !== UserRole.SUPER_ADMIN && role !== UserRole.CANDIDATE, {
    message: "Invalid role selected"
  }),
});

type FormValues = z.infer<typeof schema>;

export function InviteMemberModal({ onClose }: InviteMemberModalProps) {
  const { mutate: invite, isPending } = useInviteMember();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'FIELD_AGENT' },
  });

  const handleServerError = useServerErrors(setError);

  const onSubmit = (data: FormValues) => {
    invite(data, {
      onSuccess: onClose,
      onError: handleServerError,
    });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Invite New Team Member"
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="invite-member-form" loading={isPending}>Send Invitation</Button>
        </>
      }
    >
      <form id="invite-member-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Full Name"
          placeholder="John Doe"
          error={errors.fullName?.message}
          {...register('fullName')}
        />
        <Input
          label="Email Address"
          type="email"
          placeholder="john.doe@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Select
          label="Role"
          options={ROLES}
          error={errors.role?.message}
          {...register('role')}
        />
      </form>
    </Modal>
  );
}