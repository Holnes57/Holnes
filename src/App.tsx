import { useEffect, useState } from 'react';
import { ContactPage } from './components/ContactPage';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { IntakePage } from './components/IntakePage';
import { Navbar, type AppRoute } from './components/Navbar';
import { ServicesPage } from './components/ServicesPage';

function parseRouteFromLocation(): { route: AppRoute; serviceId?: string } {
  const pathname = window.location.pathname.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const serviceId = params.get('service') || undefined;

  if (pathname === '/services' || pathname === '/services/') {
    return { route: '/services', serviceId };
  }
  if (pathname === '/intake' || pathname === '/intake/' || pathname === '/agreement') {
    return { route: '/intake', serviceId };
  }
  if (pathname === '/book' || pathname === '/book/' || pathname === '/book-appointment') {
    return { route: '/book', serviceId };
  }
  if (pathname === '/contact' || pathname === '/contact/') {
    return { route: '/contact', serviceId };
  }
  return { route: '/', serviceId };
}

export default function App() {
  const initial = parseRouteFromLocation();
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(initial.route);
  const [selectedServiceId, setSelectedServiceId] = useState<string | undefined>(
    initial.serviceId
  );

  useEffect(() => {
    const onPopState = () => {
      const next = parseRouteFromLocation();
      setCurrentRoute(next.route);
      setSelectedServiceId(next.serviceId);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleNavigate = (route: AppRoute, serviceId?: string) => {
    setCurrentRoute(route);
    setSelectedServiceId(serviceId);
    const url = serviceId ? `${route}?service=${encodeURIComponent(serviceId)}` : route;
    window.history.pushState({}, '', url);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFCFC] text-[#4A4240]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#740000] focus:text-white focus:rounded"
      >
        Skip to content
      </a>

      <Navbar currentRoute={currentRoute} onNavigate={handleNavigate} />

      <main id="main-content" className="flex-1">
        {currentRoute === '/' && <HomePage onNavigate={handleNavigate} />}
        {currentRoute === '/services' && <ServicesPage onNavigate={handleNavigate} />}
        {currentRoute === '/intake' && <IntakePage initialServiceId={selectedServiceId} />}
        {currentRoute === '/book' && (
          <ContactPage initialTab="booking" onNavigate={handleNavigate} />
        )}
        {currentRoute === '/contact' && (
          <ContactPage initialTab="enquiry" onNavigate={handleNavigate} />
        )}
      </main>

      {currentRoute !== '/' && <Footer onNavigate={handleNavigate} />}
    </div>
  );
}
