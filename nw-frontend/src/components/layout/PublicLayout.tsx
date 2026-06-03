import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'Support', to: '/support' },
  { label: 'Contact', to: '/contact' },
];

export function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-surface-50 text-surface-900">
      <header className="sticky top-0 z-40 border-b border-surface-200 bg-white/95 backdrop-blur-xl shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center justify-between gap-4">
            <Link to="/" className="inline-flex items-center gap-3 text-left">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-600 text-white font-bold shadow-sm">N</span>
              <span className="flex flex-col gap-1">
                <span className="text-lg font-semibold tracking-tight text-surface-950">NetaWin</span>
                <span className="text-xs text-surface-500">Campaign growth & public portal</span>
              </span>
            </Link>
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-full border border-surface-200 bg-white p-2 text-surface-600 md:hidden"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle navigation menu"
            >
              <span className="text-xl font-bold">☰</span>
            </button>
          </div>

          <nav className="hidden items-center gap-6 text-sm font-medium text-surface-600 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `transition-colors duration-150 ${isActive ? 'text-surface-950' : 'hover:text-surface-950'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/contact"
              className="rounded-full border border-surface-200 bg-white px-5 py-2 text-sm font-semibold text-surface-900 transition hover:bg-surface-100"
            >
              Contact us
            </Link>
            <Link
              to="/register"
              className="rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-primary-700"
            >
              Start my campaign
            </Link>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-surface-200 bg-white md:hidden">
            <div className="space-y-1 px-4 py-4 text-sm font-medium text-surface-700">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-2xl px-3 py-3 transition hover:bg-surface-100 hover:text-surface-950"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="block rounded-2xl bg-primary-600 px-3 py-3 text-sm font-semibold text-white transition hover:bg-primary-700"
              >
                Start my campaign
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="bg-surface-50">
        <Outlet />
      </main>

      <footer className="border-t border-surface-200 bg-white py-10">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-5">
          <div>
            <div className="inline-flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-600 text-white font-bold shadow-sm">N</span>
              <div>
                <p className="text-sm font-semibold text-surface-950">NetaWin</p>
                <p className="text-xs uppercase tracking-[0.28em] text-surface-500">Campaign growth portal</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-surface-500">
              Secure campaign onboarding, public candidate pages, and field operations in one place.
            </p>
          </div>

          <div>
            <p className="font-semibold text-surface-950">Services</p>
            <div className="mt-4 space-y-2 text-sm text-surface-600">
              <Link to="/services" className="block hover:text-surface-900">Overview</Link>
              <Link to="/services/small-organization" className="block hover:text-surface-900">Small organization support</Link>
              <Link to="/services/local-election" className="block hover:text-surface-900">Local election support</Link>
              <Link to="/services/high-level-election" className="block hover:text-surface-900">High-level election support</Link>
              <Link to="/services/school-college" className="block hover:text-surface-900">School & college outreach</Link>
            </div>
          </div>

          <div>
            <p className="font-semibold text-surface-950">Process</p>
            <div className="mt-4 space-y-2 text-sm text-surface-600">
              <Link to="/register" className="block hover:text-surface-900">Registration process</Link>
              <Link to="/support" className="block hover:text-surface-900">Support process</Link>
              <Link to="/support" className="block hover:text-surface-900">Campaign onboarding</Link>
              <Link to="/consent/self-service" className="block hover:text-surface-900">Consent self-service</Link>
            </div>
          </div>

          <div>
            <p className="font-semibold text-surface-950">Support</p>
            <div className="mt-4 space-y-2 text-sm text-surface-600">
              <Link to="/support" className="block hover:text-surface-900">Support</Link>
              <Link to="/contact" className="block hover:text-surface-900">Contact</Link>
              <Link to="/faq" className="block hover:text-surface-900">FAQ</Link>
              <Link to="/consent/self-service" className="block hover:text-surface-900">Consent self-service</Link>
            </div>
          </div>

          <div>
            <p className="font-semibold text-surface-950">Legal</p>
            <div className="mt-4 space-y-2 text-sm text-surface-600">
              <Link to="/legal/terms" className="block hover:text-surface-900">Terms of use</Link>
              <Link to="/legal/privacy" className="block hover:text-surface-900">Privacy policy</Link>
              <Link to="/legal/dpdp" className="block hover:text-surface-900">DPDP policy</Link>
              <Link to="/legal/cookie-policy" className="block hover:text-surface-900">Cookie policy</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
