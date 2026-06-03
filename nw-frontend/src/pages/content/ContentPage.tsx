import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, FileText, Image, Video, FileAudio, File } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { SearchInput } from '@/components/common/SearchInput';
import { Card, CardBody } from '@/components/ui';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { useContentList } from '@/hooks/useContent';
import { formatDate } from '@/utils/format';
import type { Content, ContentType } from '@/types';

const TYPE_ICONS: Record<ContentType, typeof FileText> = {
  TEXT: FileText,
  IMAGE: Image,
  VIDEO: Video,
  AUDIO: FileAudio,
  DOCUMENT: File,
};

const LANGUAGES = [
  { value: '', label: 'All Languages' },
  { value: 'hi', label: 'हिंदी' },
  { value: 'en', label: 'English' },
  { value: 'ta', label: 'Tamil' },
  { value: 'te', label: 'Telugu' },
  { value: 'bn', label: 'Bengali' },
  { value: 'mr', label: 'Marathi' },
];

const CONTENT_TYPES: { value: string; label: string }[] = [
  { value: '', label: 'All Types' },
  { value: 'TEXT', label: 'Text' },
  { value: 'IMAGE', label: 'Image' },
  { value: 'VIDEO', label: 'Video' },
  { value: 'AUDIO', label: 'Audio' },
  { value: 'DOCUMENT', label: 'Document' },
];

function ContentRow({ content }: { content: Content }) {
  const Icon = TYPE_ICONS[content.type] ?? FileText;
  return (
    <div className="flex items-center gap-4 py-3 border-b border-surface-100 dark:border-surface-700 last:border-0">
      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-brand bg-primary-50 dark:bg-primary-900/30 text-primary-500">
        <Icon size={16} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-surface-800 dark:text-surface-100 truncate">
          {content.title ?? content.body?.slice(0, 60) ?? '—'}
        </p>
        <p className="text-xs text-surface-400">
          {formatDate(content.createdAt)} &middot; {content.language?.toUpperCase() ?? 'EN'}
          {content.aiGenerated && <span className="ml-1.5 text-accent-500 font-medium">AI</span>}
        </p>
      </div>
      <Badge variant="default">{content.type}</Badge>
    </div>
  );
}

export default function ContentPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [langFilter, setLangFilter] = useState('');
  const { data, isLoading } = useContentList();

  const items = (data?.items ?? []).filter((c) => {
    if (typeFilter && c.type !== typeFilter) return false;
    if (langFilter && c.language !== langFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return c.title?.toLowerCase().includes(q) || c.body?.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Content Library"
        subtitle="Create and manage campaign content"
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Content' }]}
        actions={
          <Link to="/content/create">
            <Button>
              <Plus size={16} /> New Content
            </Button>
          </Link>
        }
      />

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search content…"
          className="w-full sm:w-64"
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-10 rounded-brand border border-surface-300 bg-white px-3 text-sm text-surface-700 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-surface-800 dark:border-surface-600 dark:text-surface-100"
          aria-label="Filter by type"
        >
          {CONTENT_TYPES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value)}
          className="h-10 rounded-brand border border-surface-300 bg-white px-3 text-sm text-surface-700 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-surface-800 dark:border-surface-600 dark:text-surface-100"
          aria-label="Filter by language"
        >
          {LANGUAGES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <Card>
        <CardBody className="p-0 divide-y-0">
          {isLoading ? (
            <div className="px-6 py-4">
              <TableSkeleton rows={5} />
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={<FileText size={28} />}
              title="No content found"
              description={
                search || typeFilter || langFilter
                  ? 'Try adjusting your filters.'
                  : 'Create your first piece of content.'
              }
              action={
                !search && !typeFilter && !langFilter ? (
                  <Link to="/content/create">
                    <Button>
                      <Plus size={16} /> New Content
                    </Button>
                  </Link>
                ) : undefined
              }
            />
          ) : (
            <div className="px-6">
              {items.map((c) => (
                <ContentRow key={c.id} content={c} />
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
