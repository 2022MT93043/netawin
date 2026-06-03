import { PublicPage } from '../PublicPage';
import CandidateSeo from './CandidateSeo';
import { useParams } from 'react-router-dom';

export default function CandidateQRCodePage() {
  const { slug } = useParams<{ slug: string }>();
  const name = slug?.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()) || 'Candidate';
  const url = `${window.location.origin}/candidate/${slug}`;
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(url)}`;

  return (
    <PublicPage title={`QR — ${name}`} description={`QR link to ${name}'s mini-site.`} ctaTo={`/candidate/${slug}`}>
      <CandidateSeo name={name} description={`QR landing for ${name}.`} url={window.location.href} />

      <div className="space-y-6 rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Mini-site QR code</p>
          <h2 className="mt-4 text-2xl font-semibold text-surface-950">Share this campaign page instantly.</h2>
          <p className="mt-3 text-sm leading-7 text-surface-600">Scan the QR code to open the official public mini-site, or share the URL directly with supporters.</p>
        </div>

        <div className="flex flex-col items-center gap-4 rounded-[1.75rem] bg-white p-6 shadow-sm">
          <img src={qrSrc} alt={`QR code for ${name}'s campaign mini-site`} className="h-56 w-56" />
          <a className="break-all text-sm font-semibold text-primary-600" href={url}>{url}</a>
        </div>
      </div>
    </PublicPage>
  );
}
