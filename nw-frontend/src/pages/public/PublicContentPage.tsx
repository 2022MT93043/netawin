import { ReactNode } from 'react';
import { PublicPage } from './PublicPage';

interface PublicContentPageProps {
  title: string;
  description?: string;
  children?: ReactNode;
}

export default function PublicContentPage({ title, description, children }: PublicContentPageProps) {
  return (
    <PublicPage title={title} description={description} ctaLabel="Register now" ctaTo="/register">
      {children}
    </PublicPage>
  );
}
