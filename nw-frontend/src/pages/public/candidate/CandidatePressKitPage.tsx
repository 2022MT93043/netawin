import { PublicPage } from '../PublicPage';
import CandidateSeo from './CandidateSeo';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiClient, extractData } from '@/services/api';
import { Spinner } from '@/components/ui';

interface CandidatePressKitData {
  name: string;
  manifesto?: string | null;
  pressReleases: Array<{
    id: string;
    title: string;
    body?: string | null;
    mediaUrls: string[];
    publishedAt?: string | null;
  }>;
  documents: Array<{
    id: string;
    name: string;
    type: string;
    url: string;
    mimeType?: string | null;
    uploadedAt: string;
  }>;
}

export default function CandidatePressKitPage() {
  const { slug } = useParams<{ slug: string }>();
  const name = slug?.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()) || 'Candidate';

  const { data, isLoading, error } = useQuery<CandidatePressKitData>({
    queryKey: ['candidate-press-kit', slug],
    queryFn: async () => {
      const response = await apiClient.get(`/candidate/public/${slug}/press-kit`);
      return extractData<CandidatePressKitData>(response);
    },
    enabled: Boolean(slug),
  });

  return (
    <PublicPage
      title={`Press Kit — ${name}`}
      description={`Download official press materials, manifesto, and press releases for ${name}.`}
      ctaLabel="Back to mini-site"
      ctaTo={`/candidate/${slug}`}
    >
      <CandidateSeo name={name} description={`Press materials for ${name}.`} url={window.location.href} />

      {isLoading ? (
        <div className="rounded-[2rem] bg-surface-50 p-10 text-center">
          <Spinner className="mx-auto" />
          <p className="mt-4 text-sm text-surface-600">Loading press kit...</p>
        </div>
      ) : error ? (
        <div className="rounded-[2rem] border border-red-200 bg-red-50 p-8 text-sm text-red-700">
          Unable to load press materials right now. Please try again later.
        </div>
      ) : (
        <div className="space-y-10">
          <section className="rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-surface-950">Candidate manifesto</h2>
            <p className="mt-4 text-sm leading-7 text-surface-600">
              {data?.manifesto || `Read the campaign manifesto for ${name} to understand priorities, policies, and public commitments.`}
            </p>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-[2rem] border border-surface-200 bg-white p-8 shadow-sm">
              <h2 className="text-xl font-semibold text-surface-950">Featured documents</h2>
              <p className="mt-3 text-sm text-surface-600">Download official campaign collateral, presentations, and media one-pagers.</p>
              <div className="mt-6 space-y-4">
                {data?.documents?.length ? (
                  data.documents.map((doc) => (
                    <a
                      key={doc.id}
                      href={doc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="block rounded-3xl border border-surface-200 bg-surface-50 px-5 py-4 transition hover:border-primary-500 hover:bg-white"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="font-semibold text-surface-900">{doc.name}</p>
                          <p className="text-sm text-surface-600">{doc.type} • {doc.mimeType || 'Document'}</p>
                        </div>
                        <span className="text-sm font-semibold text-primary-600">Download</span>
                      </div>
                    </a>
                  ))
                ) : (
                  <p className="text-sm text-surface-600">No public press documents available yet.</p>
                )}
              </div>
            </div>

            <div className="rounded-[2rem] border border-surface-200 bg-white p-8 shadow-sm">
              <h2 className="text-xl font-semibold text-surface-950">Press releases</h2>
              <p className="mt-3 text-sm text-surface-600">See the latest public statements and announcements from the campaign.</p>
              <div className="mt-6 space-y-4">
                {data?.pressReleases?.length ? (
                  data.pressReleases.map((release) => (
                    <article key={release.id} className="rounded-3xl border border-surface-200 p-5">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <h3 className="text-base font-semibold text-surface-900">{release.title}</h3>
                          {release.publishedAt ? (
                            <p className="text-sm text-surface-500">{new Date(release.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                          ) : null}
                        </div>
                        <a
                          href={`#release-${release.id}`}
                          className="text-sm font-semibold text-primary-600"
                        >
                          View details
                        </a>
                      </div>
                      <p className="mt-4 text-sm leading-7 text-surface-600">{release.body || 'Details available in the campaign press release.'}</p>
                      {release.mediaUrls?.length ? (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {release.mediaUrls.map((mediaUrl, index) => (
                            <a
                              key={index}
                              href={mediaUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-full border border-surface-200 bg-surface-100 px-3 py-1 text-xs font-semibold text-surface-700 hover:border-primary-500"
                            >
                              Asset {index + 1}
                            </a>
                          ))}
                        </div>
                      ) : null}
                    </article>
                  ))
                ) : (
                  <p className="text-sm text-surface-600">No press releases have been published yet.</p>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-surface-950">Media contact & brand guidelines</h2>
            <p className="mt-3 text-sm text-surface-600">Share this page with journalists and media partners for official campaign materials.</p>
            <p className="mt-4 text-sm text-surface-700">For additional requests, use the candidate mini-site contact links or campaign website.</p>
          </section>
        </div>
      )}
    </PublicPage>
  );
}
