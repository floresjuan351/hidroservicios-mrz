import { X } from 'lucide-react';
import { useState } from 'react';
import { siteConfig } from '../config/siteConfig';
import { BrandMark } from './Navbar';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
}

export function Footer({ onNavigateSection }: FooterProps) {
  const [privacyOpen, setPrivacyOpen] = useState(false);

  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-800">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5 mb-3">
              <BrandMark className="w-6 h-6 shrink-0" />
              <span className="font-display text-lg font-bold text-white">
                {siteConfig.brand.name}
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md mb-4">
              {siteConfig.brand.tagline} · {siteConfig.brand.experienceYears}.
            </p>
            <p className="text-xs text-sky-300 font-medium">
              {siteConfig.footer.cfdiNotice}
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold text-white mb-3">Navegación</h3>
            <ul className="space-y-2 text-sm">
              {siteConfig.navigation.map((item) => (
                <li key={item.sectionId}>
                  <button
                    type="button"
                    onClick={() => onNavigateSection(item.sectionId)}
                    className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-white mb-3">Respaldo Formal</h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              {siteConfig.footer.contractNotice}
            </p>
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="text-xs font-medium text-slate-300 underline underline-offset-4 hover:text-white transition-colors cursor-pointer"
            >
              {siteConfig.footer.privacyTitle}
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>{siteConfig.footer.copyright}</p>
          <p>{siteConfig.contact.email}</p>
        </div>
      </div>

      {/* Privacy Notice Modal */}
      {privacyOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-modal-title"
          className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4"
          onClick={() => setPrivacyOpen(false)}
        >
          <div
            className="bg-white text-slate-800 rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-3 mb-4 border-b border-slate-100">
              <h3
                id="privacy-modal-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                {siteConfig.footer.privacyTitle}
              </h3>
              <button
                type="button"
                onClick={() => setPrivacyOpen(false)}
                aria-label="Cerrar aviso de privacidad"
                className="w-9 h-9 rounded-lg text-slate-500 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              {siteConfig.footer.privacyBody}
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPrivacyOpen(false)}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
