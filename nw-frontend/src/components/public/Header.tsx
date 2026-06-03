import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export const Header: React.FC = () => {
  const [open, setOpen] = useState(false);

  return (
    <header className="bg-white shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-3">
            <Link to="/" className="inline-flex items-center gap-3 text-left">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-600 text-white font-bold shadow-sm">N</span>
              <span>
                <span className="block text-lg font-semibold text-slate-900">NetaWin</span>
                <span className="block text-xs text-slate-500">Campaign growth portal</span>
              </span>
            </Link>
          </div>

          <nav className="hidden md:flex space-x-6 items-center">
            <Link to="/" className="text-slate-700 hover:text-slate-900">Home</Link>
            <Link to="/about" className="text-slate-700 hover:text-slate-900">About</Link>

            <div className="group relative">
              <button className="text-slate-700 hover:text-slate-900">Services</button>
              <div className="absolute left-0 mt-2 min-w-[260px] bg-white border rounded shadow-md opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-opacity">
                <Link to="/services" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Overview</Link>
                <Link to="/services/small-organization" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Small organization support</Link>
                <Link to="/services/local-election" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Gram Panchayat / MLA</Link>
                <Link to="/services/high-level-election" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">MP / statewide campaigns</Link>
                <Link to="/services/school-college" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">School & college outreach</Link>
              </div>
            </div>

            <div className="group relative">
              <button className="text-slate-700 hover:text-slate-900">Compliance</button>
              <div className="absolute left-0 mt-2 w-56 bg-white border rounded shadow-md opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-opacity">
                <Link to="/compliance/dpdp" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Compliance & DPDP</Link>
                <Link to="/compliance/kyc" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">KYC & payment process</Link>
              </div>
            </div>

            <Link to="/pricing" className="text-slate-700 hover:text-slate-900">Pricing</Link>
            <Link to="/support" className="text-slate-700 hover:text-slate-900">Support</Link>
            <Link to="/contact" className="text-slate-700 hover:text-slate-900">Contact</Link>
            <Link to="/auth/login" className="text-slate-700 hover:text-slate-900">Login</Link>
            <Link to="/auth/register" className="rounded-full bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700">Register</Link>
          </nav>

          <div className="md:hidden">
            <button onClick={() => setOpen(!open)} aria-label="Toggle menu" className="p-2 rounded-md text-slate-700 hover:bg-slate-100">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {open ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-white border-t">
          <div className="px-2 pt-2 pb-3 space-y-1">
            <Link to="/" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700">Home</Link>
            <Link to="/about" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700">About</Link>
            <Link to="/services" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700">Services</Link>
            <Link to="/services/small-organization" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700">Small org support</Link>
            <Link to="/services/local-election" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700">Gram Panchayat / MLA</Link>
            <Link to="/services/high-level-election" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700">MP / statewide</Link>
            <Link to="/services/school-college" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700">School & college</Link>
            <Link to="/compliance/dpdp" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700">Compliance & DPDP</Link>
            <Link to="/compliance/kyc" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700">KYC & payment</Link>
            <Link to="/pricing" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700">Pricing</Link>
            <Link to="/support" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700">Support</Link>
            <Link to="/contact" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700">Contact</Link>
            <Link to="/auth/login" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700">Login</Link>
            <Link to="/auth/register" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700">Register</Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
