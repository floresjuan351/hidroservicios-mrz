/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { GuaranteesSection } from './components/GuaranteesSection';
import { HeroSlideshow } from './components/HeroSlideshow';
import { Navbar } from './components/Navbar';
import { ProjectsGallery } from './components/ProjectsGallery';
import { ServicesSection } from './components/ServicesSection';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton';

type AppRoute = 'home' | 'admin';

function resolveRouteFromHash(hash: string): AppRoute {
  const normalized = hash.replace(/^#/, '').toLowerCase();
  if (normalized === '/admin' || normalized.startsWith('/admin/')) {
    return 'admin';
  }
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? resolveRouteFromHash(window.location.hash) : 'home'
  );
  const [selectedPropertyType, setSelectedPropertyType] = useState<string | undefined>(
    undefined
  );

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(resolveRouteFromHash(window.location.hash));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigateSection = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectPropertyType = useCallback(
    (propertyType: string) => {
      setSelectedPropertyType(propertyType);
      handleNavigateSection('contacto');
    },
    [handleNavigateSection]
  );

  const handleExitAdmin = useCallback(() => {
    window.location.hash = '#/';
    setRoute('home');
  }, []);

  if (route === 'admin') {
    return <AdminPanel onExitAdmin={handleExitAdmin} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800">
      <Navbar onNavigateSection={handleNavigateSection} />

      <main className="flex-1">
        <HeroSlideshow
          onRequestQuote={() => handleNavigateSection('contacto')}
          onViewProjects={() => handleNavigateSection('proyectos')}
        />
        <ServicesSection onSelectPropertyType={handleSelectPropertyType} />
        <GuaranteesSection />
        <ProjectsGallery />
        <ContactSection preselectedPropertyType={selectedPropertyType} />
      </main>

      <Footer onNavigateSection={handleNavigateSection} />
      <WhatsAppFloatingButton />
    </div>
  );
}
