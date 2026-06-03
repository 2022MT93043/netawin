import { PublicPage } from '../PublicPage';
import CandidateSeo from './CandidateSeo';
import { useParams } from 'react-router-dom';

export default function CandidateGalleryPage() {
  const { slug } = useParams<{ slug: string }>();
  const name = slug?.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()) || 'Candidate';

  const images = Array.from({ length: 6 }).map((_, i) => `https://picsum.photos/seed/${slug}-${i}/600/400`);

  return (
    <PublicPage title={`Media — ${name}`} description={`Photos and videos for ${name}.`} ctaTo={`/candidate/${slug}`}>
      <CandidateSeo name={name} description={`Media gallery for ${name}.`} url={window.location.href} />

      <div className="space-y-8">
        <section className="rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
          <h2 className="text-2xl font-semibold text-surface-950">Campaign media gallery</h2>
          <p className="mt-3 text-sm leading-7 text-surface-600">Official photos and visual assets from campaign events, rallies, and voter outreach activities.</p>
        </section>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((src) => (
            <div key={src} className="overflow-hidden rounded-[2rem] bg-white shadow-sm">
              <img src={src} alt={`Campaign media for ${name}`} className="aspect-[3/2] h-full w-full object-cover" />
            </div>
          ))}
        </div>
      </div>
    </PublicPage>
  );
}
