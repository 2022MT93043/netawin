import { ReactNode } from 'react';
import { PublicPage } from './PublicPage';

export interface StaticSection {
  title?: string;
  content: ReactNode;
}

interface StaticPublicPageProps {
  title: string;
  description?: string;
  sections: StaticSection[];
  ctaLabel?: string;
  ctaTo?: string;
}

export default function StaticPublicPage({ title, description, sections, ctaLabel, ctaTo }: StaticPublicPageProps) {
  return (
    <PublicPage title={title} description={description} ctaLabel={ctaLabel} ctaTo={ctaTo}>
      <div className="space-y-10">
        {sections.map((section, index) => (
          <section key={index} className="rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
            {section.title ? <h2 className="text-xl font-semibold text-surface-950">{section.title}</h2> : null}
            <div className="mt-4 space-y-4 text-sm leading-7 text-surface-600">{section.content}</div>
          </section>
        ))}
      </div>
    </PublicPage>
  );
}
