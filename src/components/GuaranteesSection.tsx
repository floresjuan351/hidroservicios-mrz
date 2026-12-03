import { Award, Building2, FileCheck2, Wallet } from 'lucide-react';
import type { ReactNode } from 'react';
import { siteConfig } from '../config/siteConfig';

const GUARANTEE_ICONS: Record<string, ReactNode> = {
  cfdi: <FileCheck2 className="w-5 h-5 text-[#0284C7]" aria-hidden="true" />,
  presupuestos: <Wallet className="w-5 h-5 text-[#16A34A]" aria-hidden="true" />,
  'alto-valor': <Building2 className="w-5 h-5 text-[#0284C7]" aria-hidden="true" />,
  experiencia: <Award className="w-5 h-5 text-[#16A34A]" aria-hidden="true" />,
};

export function GuaranteesSection() {
  return (
    <section
      id="garantias"
      className="py-20 lg:py-24 bg-[#F8FAFC] border-y border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 lg:mb-14">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#16A34A] mb-2">
              {siteConfig.guaranteesSection.eyebrow}
            </p>
            <h2
              style={{ textWrap: 'balance' }}
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900"
            >
              {siteConfig.guaranteesSection.title}
            </h2>
          </div>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
            {siteConfig.guaranteesSection.description}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {siteConfig.guaranteesSection.items.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center justify-center">
                    {GUARANTEE_ICONS[item.id]}
                  </div>
                  <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {item.metric}
                  </span>
                </div>

                <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 mb-2.5 leading-snug">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
