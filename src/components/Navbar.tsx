import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { siteConfig } from '../config/siteConfig';

interface NavbarProps {
  onNavigateSection: (sectionId: string) => void;
}

export function BrandMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M16 3C16 3 7 12.6 7 19.2C7 24.17 11.03 28.2 16 28.2C20.97 28.2 25 24.17 25 19.2C25 12.6 16 3 16 3Z"
        fill="#0284C7"
      />
      <path
        d="M16.2 11.5C19.8 11.5 22.2 14.1 22.2 17.8C22.2 21.1 19.6 23.8 16.2 23.8C15.5 23.8 14.9 23.65 14.4 23.4C14.7 19.3 17.1 16.1 20.1 14.4C17.4 14.9 15.1 16.8 13.7 19.6C13.3 18.8 13.1 17.9 13.1 16.9C13.1 13.9 14.3 11.5 16.2 11.5Z"
        fill="#16A34A"
      />
      <path
        d="M12.2 19.8C12.2 17.6 13.2 15.6 14.6 14.2"
        stroke="#FFFFFF"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

export function Navbar({ onNavigateSection }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('inicio')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BrandMark className="w-7 h-7 shrink-0" />
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            {siteConfig.brand.name}
          </span>
        </button>

        {/* Zone 2: Navigation links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-6 lg:gap-8"
        >
          {siteConfig.navigation.map((item) => (
            <button
              key={item.sectionId}
              type="button"
              onClick={() => handleLinkClick(item.sectionId)}
              className="text-sm font-medium text-slate-600 hover:text-sky-700 transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-sky-600 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Primary CTA + Mobile Hamburger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('contacto')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            {siteConfig.hero.primaryCta}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-1 shadow-sm">
          {siteConfig.navigation.map((item) => (
            <button
              key={item.sectionId}
              type="button"
              onClick={() => handleLinkClick(item.sectionId)}
              className="w-full text-left px-3 py-3 text-base font-medium text-slate-700 hover:text-sky-700 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleLinkClick('contacto')}
              className="w-full py-3 px-4 text-center text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors cursor-pointer"
            >
              {siteConfig.hero.primaryCta}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
