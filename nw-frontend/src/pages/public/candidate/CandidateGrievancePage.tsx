import { useState } from 'react';
import { PublicPage } from '../PublicPage';
import CandidateSeo from './CandidateSeo';
import { useParams } from 'react-router-dom';
import { apiClient } from '@/services/api';

export default function CandidateGrievancePage() {
  const { slug } = useParams<{ slug: string }>();
  const name = slug?.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()) || 'Candidate';
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      await apiClient.post(`/candidate/public/${slug}/grievance`, form);
      setSubmitted(true);
    } catch (err) {
      setError('Unable to submit your grievance. Please try again later.');
    }
  };

  return (
    <PublicPage title={`Grievance — ${name}`} description={`Submit a public grievance or feedback for ${name}.`} ctaTo={`/candidate/${slug}`}>
      <CandidateSeo name={name} description={`Submit grievance for ${name}.`} url={window.location.href} />

      <div className="mt-6 space-y-6 rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Public grievance</p>
          <h2 className="mt-4 text-2xl font-semibold text-surface-950">Share feedback or report an issue with the campaign.</h2>
          <p className="mt-3 text-sm leading-7 text-surface-600">
            Use this form to send a comment, concern, or issue to the campaign team. We take public accountability seriously and route your message to the right campaign contact.
          </p>
        </div>

        {submitted ? (
          <div className="rounded-[1.75rem] bg-white p-6 shadow-sm">
            <p className="text-sm text-surface-700">Thank you — your message was submitted successfully. The campaign will review it promptly.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-surface-900">Name</label>
              <input
                className="mt-2 w-full rounded-2xl border border-surface-200 bg-white px-4 py-3 shadow-sm focus:border-primary-500 focus:outline-none"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your full name"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-surface-900">Email</label>
              <input
                type="email"
                className="mt-2 w-full rounded-2xl border border-surface-200 bg-white px-4 py-3 shadow-sm focus:border-primary-500 focus:outline-none"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Email address"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-surface-900">Message</label>
              <textarea
                className="mt-2 h-36 w-full rounded-2xl border border-surface-200 bg-white px-4 py-3 shadow-sm focus:border-primary-500 focus:outline-none"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Describe your concern or suggestion"
              />
            </div>
            <div className="rounded-[1.75rem] bg-white p-5 text-sm leading-7 text-surface-600">
              <p className="font-semibold text-surface-900">What to include</p>
              <p className="mt-2">Share the issue clearly, include relevant dates or event names, and explain what outcome you expect.</p>
            </div>
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            <button className="inline-flex items-center justify-center rounded-full bg-primary-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-700">
              Submit grievance
            </button>
          </form>
        )}
      </div>
    </PublicPage>
  );
}
