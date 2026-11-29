import React, { useEffect, useState, useCallback, useRef } from 'react';
import { AudioLines, Menu, X, Mic } from 'lucide-react';
import { Home, Directory, Guide, Assistant } from './product';
import { SERVICES } from './data/servicesData';

export function Brand() {
  return (
    <span className="brand">
      <span className="brand-icon"><AudioLines size={23} /></span>
      haqcheck<span className="brand-period">.</span>
    </span>
  );
}

export default function App() {
  const [menu, setMenu] = useState(false);

  // Reactive URL location state for client-side routing
  const [currentUrl, setCurrentUrl] = useState(() => ({
    pathname: window.location.pathname.replace(/\/$/, '') || '/',
    search: window.location.search,
    hash: window.location.hash
  }));

  const path = currentUrl.pathname;
  const hash = currentUrl.hash;
  const searchParams = new URLSearchParams(currentUrl.search);
  const id = searchParams.get('service');
  const service = SERVICES.find(s => s.id === id) || SERVICES[0];
  const known = ['/', '/services', '/guidance', '/assistant'].includes(path);

  // Active section spy for Landing Page (distinguishing Home vs How it works)
  const [activeSection, setActiveSection] = useState<'top' | 'how-it-works'>('top');
  const isScrollingToRef = useRef(false);

  useEffect(() => {
    if (path !== '/') return;

    let ticking = false;
    const handleScroll = () => {
      if (isScrollingToRef.current) return;
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const el = document.getElementById('how-it-works');
          if (el) {
            const rect = el.getBoundingClientRect();
            if (rect.top <= 250 && rect.bottom >= 150) {
              setActiveSection('how-it-works');
            } else {
              setActiveSection('top');
            }
          } else {
            setActiveSection('top');
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [path]);

  // Sync state on browser back/forward buttons (popstate)
  useEffect(() => {
    const handlePopState = () => {
      setCurrentUrl({
        pathname: window.location.pathname.replace(/\/$/, '') || '/',
        search: window.location.search,
        hash: window.location.hash
      });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Programmatic client-side navigation
  const navigate = useCallback((to: string) => {
    setMenu(false);

    const url = new URL(to, window.location.origin);
    const newPath = url.pathname.replace(/\/$/, '') || '/';
    const newSearch = url.search;
    const newHash = url.hash;

    // Smooth navigation for #how-it-works
    if (newHash === '#how-it-works') {
      setActiveSection('how-it-works');
      isScrollingToRef.current = true;

      window.history.pushState(null, '', to);
      setCurrentUrl({
        pathname: newPath,
        search: newSearch,
        hash: newHash
      });

      const el = document.getElementById('how-it-works');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
      setTimeout(() => {
        isScrollingToRef.current = false;
      }, 700);
      return;
    }

    // Navigating to Home root
    if (newPath === '/' && !newHash) {
      setActiveSection('top');
      isScrollingToRef.current = true;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.history.pushState(null, '', to);
      setCurrentUrl({
        pathname: newPath,
        search: newSearch,
        hash: newHash
      });
      setTimeout(() => {
        isScrollingToRef.current = false;
      }, 700);
      return;
    }

    window.history.pushState(null, '', to);
    setCurrentUrl({
      pathname: newPath,
      search: newSearch,
      hash: newHash
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Intercept local <a> clicks for seamless client-side SPA navigation
  const handleGlobalClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = (e.target as HTMLElement).closest('a');
    if (!target) return;

    const href = target.getAttribute('href');
    if (!href) return;

    // External links, downloads, protocols
    if (
      target.target === '_blank' ||
      target.hasAttribute('download') ||
      href.startsWith('http://') ||
      href.startsWith('https://') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:')
    ) {
      return;
    }

    if (href === '#content') return;

    e.preventDefault();
    navigate(href);
  };

  // Title and hash handling on route change
  useEffect(() => {
    const titles: Record<string, string> = {
      '/': 'Your rights. Your next step.',
      '/services': 'Find a service',
      '/guidance': service.title,
      '/assistant': 'Ask HaqCheck'
    };
    document.title = `${titles[path] || 'Page not found'} · HaqCheck`;

    if (currentUrl.hash === '#how-it-works') {
      setTimeout(() => {
        document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
      }, 50);
    }
  }, [path, service.title, currentUrl.hash]);

  // Close mobile menu on Escape key
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenu(false);
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);

  return (
    <div className="site" onClick={handleGlobalClick}>
      <header className="header">
        <div className="wrap header-row">
          <a href="#content" className="skip">Skip to content</a>
          <a href="/" aria-label="HaqCheck home"><Brand /></a>
          <nav className="desktop-nav" aria-label="Main navigation">
            <a
              href="/"
              aria-current={path === '/' && activeSection === 'top' ? 'page' : undefined}
            >
              Home
            </a>
            <a
              href="/services"
              aria-current={path === '/services' || path === '/guidance' ? 'page' : undefined}
            >
              Services
            </a>
            <a
              href="/#how-it-works"
              aria-current={path === '/' && activeSection === 'how-it-works' ? 'page' : undefined}
            >
              How it works
            </a>
          </nav>
          <div className="header-actions">
            <a className="button primary header-cta" href="/assistant">
              <Mic size={17} />Ask HaqCheck
            </a>
            <button
              className="menu-button"
              aria-label={menu ? 'Close menu' : 'Open menu'}
              aria-expanded={menu}
              aria-controls="mobile-nav"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {menu && (
          <nav id="mobile-nav" className="mobile-nav-drawer" aria-label="Mobile navigation">
            <div className="wrap mobile-nav-content">
              <a
                href="/"
                className={path === '/' && activeSection === 'top' ? 'active' : ''}
                onClick={() => setMenu(false)}
              >
                Home
              </a>
              <a
                href="/services"
                className={path === '/services' || path === '/guidance' ? 'active' : ''}
                onClick={() => setMenu(false)}
              >
                Services
              </a>
              <a
                href="/#how-it-works"
                className={path === '/' && activeSection === 'how-it-works' ? 'active' : ''}
                onClick={() => setMenu(false)}
              >
                How it works
              </a>
              <a
                href="/assistant"
                className={'mobile-nav-cta ' + (path === '/assistant' ? 'active' : '')}
                onClick={() => setMenu(false)}
              >
                <Mic size={17} /> Ask HaqCheck
              </a>
            </div>
          </nav>
        )}
      </header>

      <main id="content" tabIndex={-1}>
        {path === '/' && <Home />}
        {path === '/services' && <Directory />}
        {path === '/guidance' && <div className="wrap page"><Guide key={service.id} service={service} /></div>}
        {path === '/assistant' && <Assistant key={service.id} service={service} />}
        {!known && (
          <div className="wrap page empty">
            <h1>That page isn’t here.</h1>
            <p>Find your next step in the service directory.</p>
            <a className="button primary" href="/services">Explore services</a>
          </div>
        )}
      </main>

      <footer>
        <div className="wrap footer-top">
          <div>
            <a href="/"><Brand /></a>
            <p>A little clarity. A confident next step.</p>
          </div>
          <nav aria-label="Footer navigation">
            <a href="/services">Explore services</a>
            <a href="/#how-it-works">How it works</a>
            <a href="/assistant">Voice assistant</a>
          </nav>
        </div>
        <div className="wrap footer-bottom">
          <span>Independent civic guidance. Not a government website.</span>
          <span>Made for everyday questions.</span>
        </div>
      </footer>
    </div>
  );
}
