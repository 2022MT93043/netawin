import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Send, Sparkles, Upload, X, Image } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Button, Card, CardBody, Input, Select, TextArea, Skeleton } from '@/components/ui';
import { useContent, useCreateContent, useUpdateContent, useSubmitContentForApproval } from '@/hooks/useContent';
import { AiGenerateModal } from '@/components/layout/AiGenerateModal';
import { mediaService } from '@/services/media.service';
import { toast } from 'sonner';

const LANGUAGE_OPTIONS = [
  { value: 'hi', label: 'Hindi' },
  { value: 'en', label: 'English' },
  { value: 'bn', label: 'Bengali' },
  { value: 'mr', label: 'Marathi' },
  { value: 'ta', label: 'Tamil' },
  { value: 'te', label: 'Telugu' },
  { value: 'gu', label: 'Gujarati' },
  { value: 'pa', label: 'Punjabi' },
];

const CHANNEL_OPTIONS = [
  { value: 'FACEBOOK', label: 'Facebook' },
  { value: 'INSTAGRAM', label: 'Instagram' },
  { value: 'WHATSAPP', label: 'WhatsApp' },
  { value: 'TWITTER', label: 'Twitter / X' },
  { value: 'TELEGRAM', label: 'Telegram' },
  { value: 'YOUTUBE', label: 'YouTube' },
  { value: 'KOO', label: 'Koo' },
  { value: 'SHARECHAT', label: 'ShareChat' },
  { value: 'SMS', label: 'SMS' },
];

const CONTENT_TEMPLATES = [
  {
    title: 'Voter Outreach Reminder',
    body: 'Dear supporter, please remember to share our latest campaign update with 5 friends today and encourage them to vote on election day.',
  },
  {
    title: 'Community Event Invite',
    body: 'Join us at the community meeting this weekend to discuss our vision for better local services and stronger voter engagement.',
  },
  {
    title: 'Policy Highlight',
    body: 'Our party is committed to improving road safety and public healthcare in every district. Share this message to spread the word.',
  },
];

export default function ContentCreatePage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [type, setType] = useState('TEXT');
  const [language, setLanguage] = useState('hi');
  const [channels, setChannels] = useState<string[]>([]);
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [showAiModal, setShowAiModal] = useState(false);

  const { data: content, isLoading: isFetching } = useContent(id || '');
  const createMutation = useCreateContent();
  const updateMutation = useUpdateContent();
  const submitMutation = useSubmitContentForApproval();

  useEffect(() => {
    if (content) {
      const c = content as any;
      setTitle(c.title || '');
      setBody(c.body || '');
      setType(c.type || 'TEXT');
      setLanguage(c.language || 'hi');
      setMediaUrls(c.mediaUrls || []);
      setChannels(c.metadata?.channels ?? []);
    }
  }, [content]);

  const toggleChannel = (value: string) => {
    setChannels((prev) =>
      prev.includes(value) ? prev.filter((c) => c !== value) : [...prev, value],
    );
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadProgress(0);
      const uploaded = await mediaService.uploadFile(file, setUploadProgress);
      setMediaUrls((prev) => [...prev, uploaded.url]);
      toast.success('Media uploaded');
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploadProgress(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const applyTemplate = (template: { title: string; body: string }) => {
    setTitle((prev) => prev || template.title);
    setBody(template.body);
  };

  const handleSave = async (shouldSubmit = false) => {
    if (!title || !body) {
      toast.error('Please fill in both title and content body');
      return;
    }

    const payload = { title, body, type, language, mediaUrls, metadata: { channels } };

    if (isEdit) {
      updateMutation.mutate(
        { id: id!, data: payload },
        {
          onSuccess: () => {
            if (shouldSubmit) {
              submitMutation.mutate(id!, {
                onSuccess: () => navigate('/dashboard/content'),
              });
            } else {
              toast.success('Changes saved successfully');
            }
          },
        },
      );
    } else {
      createMutation.mutate(
        { ...payload, status: 'DRAFT' },
        {
          onSuccess: (newContent: any) => {
            if (shouldSubmit) {
              submitMutation.mutate(newContent.id, {
                onSuccess: () => navigate('/dashboard/content'),
              });
            } else {
              toast.success('Draft saved successfully');
              navigate('/dashboard/content');
            }
          },
        },
      );
    }
  };

  if (isEdit && isFetching) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-1/4" />
        <div className="grid grid-cols-3 gap-6">
          <Skeleton className="col-span-2 h-96" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="text-surface-400">
          <ArrowLeft size={16} className="mr-2" /> Back
        </Button>
      </div>

      <PageHeader
        title={isEdit ? 'Edit Post' : 'Create New Post'}
        subtitle={
          isEdit
            ? 'Refine your draft before submitting for approval.'
            : 'Draft your message manually or use AI to generate high-impact content.'
        }
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowAiModal(true)}>
              <Sparkles size={16} className="mr-2 text-accent-400" />
              AI Generate
            </Button>
            <Button
              variant="secondary"
              onClick={() => handleSave(false)}
              loading={
                (createMutation.isPending || updateMutation.isPending) && !submitMutation.isPending
              }
            >
              <Save size={16} className="mr-2" /> Save Draft
            </Button>
            <Button
              onClick={() => handleSave(true)}
              loading={submitMutation.isPending || createMutation.isPending || updateMutation.isPending}
            >
              <Send size={16} className="mr-2" /> Submit for Approval
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-[#1E2A3A] border-white/5">
            <CardBody className="space-y-4">
              <Input
                label="Post Title"
                placeholder="Internal reference name..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <TextArea
                label="Content Body"
                placeholder="What would you like to say to your voters?"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={12}
              />
              <div className="flex justify-end">
                <span className="text-xs text-surface-500">{body.length} characters</span>
              </div>
            </CardBody>
          </Card>

          {/* Media upload zone */}
          <Card className="bg-[#1E2A3A] border-white/5">
            <CardBody className="space-y-3">
              <h3 className="font-semibold text-white text-sm">Media Attachments</h3>
              <div
                className="border-2 border-dashed border-white/10 rounded-lg p-6 flex flex-col items-center gap-3 cursor-pointer hover:border-primary-500/50 transition-colors"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files[0];
                  if (file && fileInputRef.current) {
                    const dt = new DataTransfer();
                    dt.items.add(file);
                    fileInputRef.current.files = dt.files;
                    handleFileChange({ target: fileInputRef.current } as any);
                  }
                }}
              >
                <Upload size={24} className="text-surface-500" />
                <p className="text-sm text-surface-400">
                  Drag & drop or <span className="text-primary-400 underline">browse</span>
                </p>
                <p className="text-xs text-surface-600">Images, videos, documents up to 50 MB</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
                className="hidden"
                onChange={handleFileChange}
              />
              {uploadProgress !== null && (
                <div className="w-full bg-surface-700 rounded-full h-1.5">
                  <div
                    className="bg-primary-500 h-1.5 rounded-full transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              )}
              {mediaUrls.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {mediaUrls.map((url, i) => (
                    <div key={i} className="relative group">
                      <div className="h-20 bg-[#0F1923] rounded-lg border border-white/5 flex items-center justify-center overflow-hidden">
                        {url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                          <img src={url} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <Image size={24} className="text-surface-500" />
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setMediaUrls((prev) => prev.filter((_, j) => j !== i))}
                        className="absolute -top-1.5 -right-1.5 bg-error-500 rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={10} className="text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-[#1E2A3A] border-white/5">
            <CardBody className="space-y-4">
              <h3 className="font-semibold text-white">Settings</h3>
              <Select
                label="Content Type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                options={[
                  { value: 'TEXT', label: 'Text Post' },
                  { value: 'IMAGE', label: 'Image with Caption' },
                  { value: 'VIDEO', label: 'Video Post' },
                  { value: 'AUDIO', label: 'Audio Clip' },
                  { value: 'DOCUMENT', label: 'Document' },
                  { value: 'CAROUSEL', label: 'Carousel' },
                  { value: 'POLL', label: 'Poll' },
                ]}
              />
              <Select
                label="Language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                options={LANGUAGE_OPTIONS}
              />
            </CardBody>
          </Card>

          <Card className="bg-[#1E2A3A] border-white/5">
            <CardBody className="space-y-3">
              <h3 className="font-semibold text-white text-sm">Target Channels</h3>
              <div className="flex flex-wrap gap-2">
                {CHANNEL_OPTIONS.map((ch) => (
                  <button
                    key={ch.value}
                    type="button"
                    onClick={() => toggleChannel(ch.value)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                      channels.includes(ch.value)
                        ? 'bg-primary-600 border-primary-500 text-white'
                        : 'bg-transparent border-white/10 text-surface-400 hover:border-white/30'
                    }`}
                  >
                    {ch.label}
                  </button>
                ))}
              </div>
              {channels.length === 0 && (
                <p className="text-xs text-surface-600">No channels selected — select at least one before publishing.</p>
              )}
            </CardBody>
          </Card>

          <Card className="bg-[#1E2A3A] border-white/5">
            <CardBody className="space-y-3">
              <h3 className="font-semibold text-white text-sm">Choose a Template</h3>
              <p className="text-xs text-surface-500">Click a content template to prefill the message body.</p>
              <div className="space-y-2">
                {CONTENT_TEMPLATES.map((template) => (
                  <button
                    key={template.title}
                    type="button"
                    onClick={() => applyTemplate(template)}
                    className="w-full rounded-xl border border-white/10 bg-[#0F1923] px-4 py-3 text-left transition hover:border-primary-500"
                  >
                    <p className="font-medium text-white">{template.title}</p>
                    <p className="text-xs text-surface-500 line-clamp-2">{template.body}</p>
                  </button>
                ))}
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      {showAiModal && (
        <AiGenerateModal
          onClose={() => setShowAiModal(false)}
          onSelect={(generatedText) => setBody(generatedText)}
        />
      )}
    </div>
  );
}
