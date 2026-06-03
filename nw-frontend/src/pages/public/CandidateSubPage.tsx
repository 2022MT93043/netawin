import { useParams } from 'react-router-dom';
import { PublicPage } from './PublicPage';

interface CandidateSubPageProps {
  title: string;
  description: string;
}

export default function CandidateSubPage({ title, description }: CandidateSubPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const friendlyName = slug?.replace(/-/g, ' ').replace(/\b\w/g, (match) => match.toUpperCase()) || 'Candidate';

  return (
    <PublicPage
      title={`${title} — ${friendlyName}`}
      description={`${description} for ${friendlyName}.`}
      ctaLabel="Back to mini-site"
      ctaTo={`/candidate/${slug}`}
    >
      <div className="mt-6 space-y-6 rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
        <p className="text-sm leading-7 text-surface-600">
          This public page is part of the candidate mini-site and can host live media, event updates, volunteer signups, consent workflows, and grievance reporting.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl bg-white p-5">
            <p className="font-semibold text-surface-900">What visitors can do</p>
            <ul className="mt-4 space-y-3 text-sm text-surface-600">
              <li>Download press materials</li>
              <li>See scheduled public events</li>
              <li>Submit volunteer interest</li>
            </ul>
          </div>
          <div className="rounded-3xl bg-white p-5">
            <p className="font-semibold text-surface-900">Why this matters</p>
            <p className="mt-4 text-sm leading-7 text-surface-600">
              Candidates can engage supporters, maintain campaign transparency, and provide public feedback through a consistent mini-site experience.
            </p>
          </div>
        </div>
      </div>
    </PublicPage>
  );
}
