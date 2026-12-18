import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type AppRoute = '/' | '/services' | '/intake' | '/book' | '/contact';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute, serviceId?: string) => void;
}

const NAV_ITEMS: { label: string; route: AppRoute }[] = [
  { label: 'Home', route: '/' },
  { label: 'Services', route: '/services' },
  { label: 'Intake', route: '/intake' },
  { label: 'Contact', route: '/contact' },
];

export function Navbar({ currentRoute, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (route: AppRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F5ECC7] border-b border-[#740000]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Official Holnes Brand Logo */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('/');
          }}
          className="shrink-0 flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#740000]"
          aria-label="Holnes Home"
        >
          <img
            src="/assets/holnes/holnes-logo.png"
            alt="Holnes — Heal. Harmonise. Holistic."
            className="h-9 sm:h-11 w-auto object-contain"
          />
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.route);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#740000] ${
                  isActive
                    ? 'text-[#740000] border-[#740000]'
                    : 'text-[#2E2624] border-transparent hover:text-[#740000] hover:border-[#740000]/40'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (routes to /book 30-min Clarity Call) + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('/book')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-white bg-[#740000] hover:bg-[#5A0000] rounded transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#740000]"
          >
            Book a Session
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded text-[#740000] hover:bg-[#740000]/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#740000]"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden bg-[#FAF6E8] border-t border-[#740000]/15 px-6 py-4 space-y-2"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.route);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`block py-2.5 px-3 rounded text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#740000] text-white'
                    : 'text-[#2E2624] hover:bg-[#F5ECC7]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
          <button
            type="button"
            onClick={() => handleLinkClick('/book')}
            className="w-full mt-2 py-3 px-4 text-xs font-semibold tracking-wider uppercase text-white bg-[#740000] hover:bg-[#5A0000] rounded transition-colors cursor-pointer"
          >
            Book a Session
          </button>
        </nav>
      )}
    </header>
  );
}
