import Autoplay from 'embla-carousel-autoplay';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, Droplets } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { siteConfig } from '../config/siteConfig';
import { slideshowImages } from '../utils/mediaLoader';

interface HeroSlideshowProps {
  onRequestQuote: () => void;
  onViewProjects: () => void;
}

export function HeroSlideshow({
  onRequestQuote,
  onViewProjects,
}: HeroSlideshowProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, duration: 28 },
    [Autoplay({ delay: 5500, stopOnInteraction: false, stopOnMouseEnter: true })]
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const scrollPrev = useCallback(() => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback(
    (index: number) => {
      emblaApi?.scrollTo(index);
    },
    [emblaApi]
  );

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    };
    onSelect();
    emblaApi.on('select', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi]);

  const hasSlides = slideshowImages.length > 0;

  return (
    <section
      id="inicio"
      className="relative pt-16 bg-slate-950 text-white overflow-hidden"
    >
      <div className="relative min-h-[540px] sm:min-h-[580px] lg:min-h-[650px] flex items-end md:items-center">
        {/* Background Slideshow Layer */}
        <div
          ref={emblaRef}
          className="absolute inset-0 overflow-hidden"
          aria-roledescription="carrusel"
          aria-label="Galería principal de sistemas de riego urbano"
        >
          <div className="flex h-full">
            {hasSlides ? (
              slideshowImages.map((slide) => (
                <div
                  key={slide.id}
                  className="relative flex-[0_0_100%] min-w-0 h-full bg-slate-900"
                >
                  {!failedImages[slide.id] ? (
                    <img
                      src={slide.src}
                      alt={slide.alt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [slide.id]: true }))
                      }
                      className="w-full h-full object-cover object-center select-none"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-slate-900 via-sky-950 to-emerald-950 flex items-center justify-center">
                      <Droplets className="w-16 h-16 text-sky-400/40" />
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="relative flex-[0_0_100%] min-w-0 h-full bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900" />
            )}
          </div>
        </div>

        {/* Mobile Contrast Scrim: bottom-only gradient so upper photo stays clear */}
        <div
          aria-hidden="true"
          className="md:hidden absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 via-45% to-transparent pointer-events-none"
        />

        {/* Desktop Contrast Scrims (md: intact) */}
        <div
          aria-hidden="true"
          className="hidden md:block absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/72 to-slate-950/45 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="hidden md:block absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/30 pointer-events-none"
        />

        {/* Foreground Fixed Content */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 pt-24 pb-13 sm:px-6 md:py-20 lg:px-8 lg:py-24">
          <div className="max-w-3xl">
            <p className="hidden md:block text-xs sm:text-sm font-medium tracking-wide text-sky-300 mb-4">
              {siteConfig.hero.kicker}
            </p>

            <h1
              style={{ textWrap: 'balance' }}
              className="font-display font-bold tracking-tight text-white text-[clamp(1.85rem,8.4vw,2.25rem)] leading-[1.06] mb-5 md:text-[clamp(1.75rem,3.6vw,3.15rem)] md:leading-[1.12]"
            >
              <span className="block md:hidden">
                SOLUCIONES DE
                <br />
                RIEGO
                <br />
                PARA SU JARDÍN
              </span>
              <span className="hidden md:inline">{siteConfig.hero.title}</span>
            </h1>

            <p className="hidden md:block text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl mb-8">
              {siteConfig.hero.subtitle}
            </p>

            <div className="grid grid-cols-2 gap-3 md:flex md:flex-wrap md:items-center md:gap-3.5">
              <button
                type="button"
                onClick={onRequestQuote}
                className="inline-flex items-center justify-center px-2.5 py-3 sm:px-4 md:px-6 md:py-3.5 text-[13px] sm:text-sm md:text-base font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                {siteConfig.hero.primaryCta}
              </button>

              <button
                type="button"
                onClick={onViewProjects}
                className="inline-flex items-center justify-center px-2.5 py-3 sm:px-4 md:px-6 md:py-3.5 text-[13px] sm:text-sm md:text-base font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
              >
                {siteConfig.hero.secondaryCta}
              </button>
            </div>

            <p className="hidden md:block mt-8 text-xs sm:text-sm text-slate-300/90 border-t border-white/15 pt-4 max-w-xl">
              {siteConfig.hero.trustSummary}
            </p>
          </div>
        </div>

        {/* Discrete Carousel Controls */}
        {slideshowImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={scrollPrev}
              aria-label="Diapositiva anterior"
              className="hidden sm:inline-flex items-center justify-center absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-lg bg-slate-950/55 hover:bg-slate-950/80 text-white border border-white/15 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={scrollNext}
              aria-label="Siguiente diapositiva"
              className="hidden sm:inline-flex items-center justify-center absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-lg bg-slate-950/55 hover:bg-slate-950/80 text-white border border-white/15 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="absolute bottom-5 inset-x-0 z-20 flex items-center justify-center gap-2 px-4">
              {slideshowImages.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => scrollTo(idx)}
                  aria-label={`Ir a la imagen ${idx + 1} de ${slideshowImages.length}`}
                  className={`h-1.5 rounded-sm transition-all duration-200 cursor-pointer ${
                    idx === selectedIndex
                      ? 'w-8 bg-white'
                      : 'w-4 bg-white/40 hover:bg-white/65'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
