import { HOLNES_CONTACT } from '../data/holnesData';
import type { AppRoute } from './Navbar';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#FAF6E8] border-t border-[#740000]/15 text-[#4A4240]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-10 border-b border-[#740000]/12">
          <div>
            <p className="font-serif text-2xl font-bold text-[#740000]">Holnes</p>
            <p className="mt-2 text-xs font-semibold tracking-widest text-[#241D1B]">
              {HOLNES_CONTACT.tagline}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#4A4240]">
              A sacred space where Healing births Harmony, and Harmony births Holistic Transformation.
            </p>
            <p className="mt-3 text-xs font-medium text-[#6E6A6A]">
              {HOLNES_CONTACT.umbrellaNotice}
            </p>
          </div>

          <div>
            <h3 className="font-serif text-base font-bold text-[#241D1B] mb-4">Navigation</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/');
                  }}
                  className="hover:text-[#740000] transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="/services"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/services');
                  }}
                  className="hover:text-[#740000] transition-colors"
                >
                  Services & Programmes
                </a>
              </li>
              <li>
                <a
                  href="/book"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/book');
                  }}
                  className="hover:text-[#740000] transition-colors"
                >
                  Book a 30-Min Clarity Call
                </a>
              </li>
              <li>
                <a
                  href="/intake"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/intake');
                  }}
                  className="hover:text-[#740000] transition-colors"
                >
                  Client Intake & Service Agreement
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/contact');
                  }}
                  className="hover:text-[#740000] transition-colors"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-base font-bold text-[#241D1B] mb-4">
              Contact & Ethics
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                Telephone:{' '}
                <a
                  href="tel:+447403892201"
                  className="font-medium text-[#241D1B] hover:text-[#740000] transition-colors"
                >
                  {HOLNES_CONTACT.telephone}
                </a>
              </li>
              <li>
                Email:{' '}
                <a
                  href={`mailto:${HOLNES_CONTACT.email}`}
                  className="font-medium text-[#241D1B] hover:text-[#740000] transition-colors"
                >
                  {HOLNES_CONTACT.email}
                </a>
              </li>
              <li>Social Media: {HOLNES_CONTACT.socialHandle}</li>
              <li className="pt-2 text-xs leading-relaxed text-[#6E6A6A]">
                Member of the Association of Neuro Linguistic Programming (ANLP) · Bound by its ethical framework & GDPR.
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6E6A6A]">
          <p>© {new Date().getFullYear()} {HOLNES_CONTACT.organisationTitle}. All rights reserved.</p>
          <p>Account Name: {HOLNES_CONTACT.payment.shortAccountName} · Sort Code: {HOLNES_CONTACT.payment.sortCode}</p>
        </div>
      </div>
    </footer>
  );
}
