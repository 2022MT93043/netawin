import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Button, Card, CardBody, Input, TextArea } from '@/components/ui';
import { usePressRelease, useCreatePressRelease, useUpdatePressRelease } from '@/hooks/usePress';
import { toast } from 'sonner';

export default function PressFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const { data: release, isLoading: isLoadingRelease } = usePressRelease(id);
  const createMutation = useCreatePressRelease();
  const updateMutation = useUpdatePressRelease();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [mediaUrls, setMediaUrls] = useState('');

  useEffect(() => {
    if (release) {
      setTitle(release.title || '');
      setBody(release.body || '');
      setMediaUrls((release.mediaUrls || []).join('\n'));
    }
  }, [release]);

  const handleSave = () => {
    if (!title.trim() || !body.trim()) {
      toast.error('Title and body are required.');
      return;
    }

    const payload = {
      title: title.trim(),
      body: body.trim(),
      mediaUrls: mediaUrls
        .split(/\r?\n/)
        .map((url) => url.trim())
        .filter(Boolean),
    };

    if (isEdit && id) {
      updateMutation.mutate(
        { id, data: payload },
        {
          onSuccess: () => {
            toast.success('Press release updated successfully.');
            navigate('/dashboard/press');
          },
        },
      );
      return;
    }

    createMutation.mutate(payload, {
      onSuccess: () => {
        toast.success('Press release created successfully.');
        navigate('/dashboard/press');
      },
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} className="mr-2" /> Back
        </Button>
      </div>

      <PageHeader
        title={isEdit ? 'Edit Press Release' : 'Create Press Release'}
        subtitle={isEdit ? 'Update your press announcement before publishing.' : 'Draft a new press release for the campaign.'}
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Press', to: '/dashboard/press' }, { label: isEdit ? 'Edit' : 'New' }]}
        actions={
          <Button onClick={handleSave} loading={createMutation.isPending || updateMutation.isPending}>
            <Save size={16} className="mr-2" /> Save Release
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr_0.8fr]">
        <Card className="bg-[#1E2A3A] border-white/5">
          <CardBody className="space-y-6">
            <Input label="Headline" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Enter the release title" />
            <TextArea
              label="Body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={12}
              placeholder="Write the press release copy here"
            />
            <TextArea
              label="Media URLs"
              value={mediaUrls}
              onChange={(e) => setMediaUrls(e.target.value)}
              rows={4}
              placeholder="Paste one URL per line for images or attachments"
            />
          </CardBody>
        </Card>
      </div>

      {isLoadingRelease && <p className="text-sm text-surface-500">Loading release data…</p>}
    </div>
  );
}
