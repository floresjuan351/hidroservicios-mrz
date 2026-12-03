import { ArrowRight, Check } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

interface ServicesSectionProps {
  onSelectPropertyType: (propertyType: string) => void;
}

export function ServicesSection({ onSelectPropertyType }: ServicesSectionProps) {
  return (
    <section id="servicios" className="py-20 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12 lg:mb-16">
          <p className="text-sm font-semibold text-[#0284C7] mb-2">
            {siteConfig.servicesSection.eyebrow}
          </p>
          <h2
            style={{ textWrap: 'balance' }}
            className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 mb-4"
          >
            {siteConfig.servicesSection.title}
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            {siteConfig.servicesSection.description}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {siteConfig.servicesSection.items.map((service) => (
            <article
              key={service.id}
              className="flex flex-col justify-between bg-white border border-slate-200 rounded-xl p-6 lg:p-8 hover:border-sky-300 transition-colors duration-200"
            >
              <div>
                <div className="flex items-baseline justify-between gap-4 pb-4 mb-5 border-b border-slate-100">
                  <span className="font-mono text-sm font-semibold text-[#0284C7] tabular-nums">
                    {service.number}
                  </span>
                  <span className="text-xs font-medium text-slate-500 text-right">
                    {service.subtitle}
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold text-slate-900 mb-3">
                  {service.title}
                </h3>

                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed mb-6">
                  {service.description}
                </p>

                <ul className="space-y-2.5 mb-8">
                  {service.applications.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-slate-700"
                    >
                      <Check
                        className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectPropertyType(service.propertyTypeValue)}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0284C7] hover:text-[#0369A1] transition-colors pt-4 border-t border-slate-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600"
              >
                <span>Cotizar {service.title.toLowerCase()}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
