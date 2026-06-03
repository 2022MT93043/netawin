import { useState } from 'react';
import { PublicPage } from '../PublicPage';
import CandidateSeo from './CandidateSeo';
import { useParams } from 'react-router-dom';

export default function CandidateVolunteerPage() {
  const { slug } = useParams<{ slug: string }>();
  const name = slug?.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()) || 'Candidate';
  const [form, setForm] = useState({ name: '', phone: '', email: '' });
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch(`/api/candidate/${slug}/volunteer`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      setDone(true);
    } catch (err) {
      setDone(true);
    }
  };

  return (
    <PublicPage title={`Volunteer — ${name}`} description={`Sign up to volunteer for ${name}.`} ctaTo={`/candidate/${slug}`}>
      <CandidateSeo name={name} description={`Volunteer signup for ${name}.`} url={window.location.href} />

      <div className="mt-6 rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
        <div className="space-y-5">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Volunteer with the campaign</p>
            <h2 className="mt-4 text-2xl font-semibold text-surface-950">Join the team and help shape public outreach.</h2>
            <p className="mt-3 text-sm leading-7 text-surface-600">
              Share your availability, skills, and contact details so campaign organizers can match you with events, canvassing, and voter support activities.
            </p>
          </div>

          {done ? (
            <div className="rounded-[1.75rem] bg-white p-6 shadow-sm">
              <p className="text-sm text-surface-700">Thanks — your volunteer interest has been submitted. A campaign representative will reach out with next steps.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-surface-900">Name</label>
                <input
                  className="mt-1 w-full rounded-2xl border border-surface-200 bg-white px-4 py-3 shadow-sm focus:border-primary-500 focus:outline-none"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your full name"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-surface-900">Phone</label>
                <input
                  className="mt-1 w-full rounded-2xl border border-surface-200 bg-white px-4 py-3 shadow-sm focus:border-primary-500 focus:outline-none"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="Mobile number"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-surface-900">Email</label>
                <input
                  className="mt-1 w-full rounded-2xl border border-surface-200 bg-white px-4 py-3 shadow-sm focus:border-primary-500 focus:outline-none"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="Email address"
                />
              </div>
              <div className="rounded-[1.75rem] bg-white p-5 text-sm leading-7 text-surface-600">
                <p className="font-semibold text-surface-900">What happens next</p>
                <p className="mt-2">A campaign organizer will review your submission and contact you to confirm event details or volunteer assignments.</p>
              </div>
              <button className="inline-flex items-center justify-center rounded-full bg-primary-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-700">
                Submit volunteer interest
              </button>
            </form>
          )}
        </div>
      </div>
    </PublicPage>
  );
}
