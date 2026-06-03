import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-50 border-t mt-12">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:justify-between gap-8">
          <div>
            <Link to="/" className="text-lg font-semibold text-slate-900">NetaWin</Link>
            <p className="mt-2 text-sm text-slate-600 max-w-md">Campaign management tools, voter outreach, and compliance support for modern election teams.</p>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            <div>
              <h4 className="text-sm font-semibold text-slate-800">Services</h4>
              <ul className="mt-4 space-y-2 text-sm text-slate-600">
                <li><Link to="/services" className="hover:underline">Services</Link></li>
                <li><Link to="/services/small-organization" className="hover:underline">Small org support</Link></li>
                <li><Link to="/services/local-election" className="hover:underline">Local election support</Link></li>
                <li><Link to="/services/high-level-election" className="hover:underline">MP / statewide</Link></li>
                <li><Link to="/services/school-college" className="hover:underline">School & college</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-800">Process</h4>
              <ul className="mt-4 space-y-2 text-sm text-slate-600">
                <li><Link to="/compliance/kyc" className="hover:underline">KYC & payment</Link></li>
                <li><Link to="/compliance/dpdp" className="hover:underline">Compliance & DPDP</Link></li>
                <li><Link to="/consent/self-service" className="hover:underline">Consent self-service</Link></li>
                <li><Link to="/faq" className="hover:underline">FAQ</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-800">Support</h4>
              <ul className="mt-4 space-y-2 text-sm text-slate-600">
                <li><Link to="/support" className="hover:underline">Support</Link></li>
                <li><Link to="/contact" className="hover:underline">Contact</Link></li>
                <li><Link to="/auth/register" className="hover:underline">Register</Link></li>
                <li><Link to="/auth/login" className="hover:underline">Login</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-800">Legal</h4>
              <ul className="mt-4 space-y-2 text-sm text-slate-600">
                <li><Link to="/legal/terms" className="hover:underline">Terms</Link></li>
                <li><Link to="/legal/privacy" className="hover:underline">Privacy</Link></li>
                <li><Link to="/legal/cookie-policy" className="hover:underline">Cookie Policy</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t pt-6 text-sm text-slate-500 flex flex-col sm:flex-row sm:justify-between">
          <div>© {new Date().getFullYear()} NetaWin. All rights reserved.</div>
          <div className="mt-4 sm:mt-0">Built for safer, voter-ready campaigns.</div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
