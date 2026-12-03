import { Camera, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { siteConfig } from '../config/siteConfig';
import { proyectosImages } from '../utils/mediaLoader';

export function ProjectsGallery() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const total = proyectosImages.length;

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const showPrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || total === 0) return null;
      return (prev - 1 + total) % total;
    });
  }, [total]);

  const showNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || total === 0) return null;
      return (prev + 1) % total;
    });
  }, [total]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowLeft') showPrev();
      if (event.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  const activePhoto =
    lightboxIndex !== null && proyectosImages[lightboxIndex]
      ? proyectosImages[lightboxIndex]
      : null;

  return (
    <section id="proyectos" className="py-20 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <p className="text-sm font-semibold text-[#0284C7] mb-2">
            {siteConfig.projectsSection.eyebrow}
          </p>
          <h2
            style={{ textWrap: 'balance' }}
            className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 mb-4"
          >
            {siteConfig.projectsSection.title}
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            {siteConfig.projectsSection.description}
          </p>
        </div>

        {total === 0 ? (
          <div className="border border-dashed border-slate-300 bg-[#F8FAFC] rounded-xl px-6 py-14 sm:py-16 text-center">
            <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center mx-auto mb-5">
              <Camera className="w-6 h-6 text-[#0284C7]" aria-hidden="true" />
            </div>
            <p className="font-display text-lg sm:text-xl font-semibold text-slate-900 max-w-xl mx-auto mb-2">
              {siteConfig.projectsSection.emptyMessage}
            </p>
            <p className="text-sm text-slate-500 max-w-lg mx-auto">
              {siteConfig.projectsSection.emptySubtext}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {proyectosImages.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIndex(index)}
                aria-label={`Ampliar fotografía ${index + 1}: ${photo.alt}`}
                className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
              >
                {!failedImages[photo.id] ? (
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [photo.id]: true }))
                    }
                    className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-400 p-4">
                    <Camera className="w-8 h-8 mb-2" aria-hidden="true" />
                    <span className="text-xs text-center">{photo.filename}</span>
                  </div>
                )}

                <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/20 transition-colors duration-200 flex items-end justify-end p-3">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-slate-950/75 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <Expand className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Visor de fotografía de proyecto"
          className="fixed inset-0 z-50 bg-slate-950/92 flex items-center justify-center p-4 sm:p-8"
          onClick={closeLightbox}
        >
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Cerrar visor"
            className="absolute top-4 right-4 z-10 w-11 h-11 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {total > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrev();
                }}
                aria-label="Fotografía anterior"
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showNext();
                }}
                aria-label="Siguiente fotografía"
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div
            className="relative max-w-5xl w-full max-h-[85vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activePhoto.src}
              alt={activePhoto.alt}
              referrerPolicy="no-referrer"
              className="max-h-[78vh] w-auto max-w-full object-contain rounded-lg"
            />
            <div className="mt-3 text-xs sm:text-sm text-slate-300 font-mono tabular-nums">
              {lightboxIndex + 1} / {total}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
