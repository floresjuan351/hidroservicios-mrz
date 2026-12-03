import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { buildWhatsAppUrl, siteConfig } from '../config/siteConfig';

interface ContactSectionProps {
  preselectedPropertyType?: string;
}

export function ContactSection({ preselectedPropertyType }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [propertyType, setPropertyType] = useState(
    siteConfig.contactSection.propertyTypes[0]
  );
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedChannel, setSubmittedChannel] = useState<'whatsapp' | 'email' | null>(
    null
  );

  useEffect(() => {
    if (
      preselectedPropertyType &&
      siteConfig.contactSection.propertyTypes.includes(preselectedPropertyType)
    ) {
      setPropertyType(preselectedPropertyType);
    }
  }, [preselectedPropertyType]);

  const validateForm = (): boolean => {
    if (name.trim().length < 2) {
      setErrorMsg('Por favor ingresa tu nombre o razón social.');
      return false;
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 8) {
      setErrorMsg('Por favor ingresa un número de teléfono o WhatsApp válido.');
      return false;
    }
    setErrorMsg('');
    return true;
  };

  const composeInquiryBody = (): string => {
    return [
      `Solicitud de presupuesto - ${siteConfig.brand.name}`,
      `Nombre: ${name.trim()}`,
      `Teléfono / WhatsApp: ${phone.trim()}`,
      `Tipo de propiedad: ${propertyType}`,
      `Mensaje: ${message.trim() || 'Solicito información y visita técnica.'}`,
    ].join('\n');
  };

  const handleWhatsAppSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!validateForm()) return;

    const url = buildWhatsAppUrl(composeInquiryBody());
    setSubmittedChannel('whatsapp');
    window.location.href = url;
  };

  const handleEmailSubmit = () => {
    if (!validateForm()) return;

    const subject = encodeURIComponent(
      `Solicitud de presupuesto (${propertyType}) - ${name.trim()}`
    );
    const body = encodeURIComponent(composeInquiryBody());
    setSubmittedChannel('email');
    window.location.href = `mailto:${siteConfig.contact.email}?subject=${subject}&body=${body}`;
  };

  return (
    <section
      id="contacto"
      className="py-20 lg:py-24 bg-[#F8FAFC] border-t border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Direct Engineering Contact Info */}
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-[#0284C7] mb-2">
              {siteConfig.contactSection.eyebrow}
            </p>
            <h2
              style={{ textWrap: 'balance' }}
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 mb-4"
            >
              {siteConfig.contactSection.title}
            </h2>
            <p className="text-base text-slate-600 leading-relaxed mb-8">
              {siteConfig.contactSection.description}
            </p>

            <div className="space-y-4 bg-white border border-slate-200 rounded-xl p-6">
              <a
                href={siteConfig.contact.phoneHref}
                className="flex items-start gap-3.5 text-slate-700 hover:text-[#0284C7] transition-colors"
              >
                <Phone className="w-5 h-5 text-[#0284C7] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="block text-xs font-medium text-slate-500">
                    Teléfono directo
                  </span>
                  <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {siteConfig.contact.phoneDisplay}
                  </span>
                </div>
              </a>

              <a
                href={buildWhatsAppUrl()}
                className="flex items-start gap-3.5 text-slate-700 hover:text-[#16A34A] transition-colors pt-3 border-t border-slate-100"
              >
                <MessageCircle
                  className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <span className="block text-xs font-medium text-slate-500">
                    WhatsApp de atención rápida
                  </span>
                  <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {siteConfig.contact.phoneDisplay}
                  </span>
                </div>
              </a>

              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="flex items-start gap-3.5 text-slate-700 hover:text-[#0284C7] transition-colors pt-3 border-t border-slate-100"
              >
                <Mail className="w-5 h-5 text-[#0284C7] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="block text-xs font-medium text-slate-500">
                    Correo electrónico
                  </span>
                  <span className="text-sm font-semibold text-slate-900 break-all">
                    {siteConfig.contact.email}
                  </span>
                </div>
              </a>

              <div className="flex items-start gap-3.5 pt-3 border-t border-slate-100">
                <MapPin className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="block text-xs font-medium text-slate-500">
                    Cobertura
                  </span>
                  <span className="text-sm text-slate-700">
                    {siteConfig.contact.coverageArea}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-3 border-t border-slate-100">
                <Clock className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="block text-xs font-medium text-slate-500">
                    Horario de atención
                  </span>
                  <span className="text-sm text-slate-700">
                    {siteConfig.contact.schedule}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Lead Capture Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleWhatsAppSubmit}
              noValidate
              className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-semibold text-slate-800 mb-1.5"
                  >
                    Nombre o Empresa
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Arq. Carlos Méndez"
                    className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-sky-500/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-sm font-semibold text-slate-800 mb-1.5"
                  >
                    Teléfono / WhatsApp
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Ej. 656 123 4567"
                    className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-sky-500/20"
                  />
                </div>
              </div>

              <div className="mb-5">
                <label
                  htmlFor="contact-property-type"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Tipo de propiedad
                </label>
                <select
                  id="contact-property-type"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-sky-500/20"
                >
                  {siteConfig.contactSection.propertyTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-6">
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Mensaje breve
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Indícanos superficie aproximada de área verde, ubicación urbana o si requieres mantenimiento o póliza."
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-sky-500/20 resize-y"
                />
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="mb-4 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
                >
                  {errorMsg}
                </p>
              )}

              {submittedChannel && (
                <div
                  role="status"
                  className="mb-4 flex items-center gap-2.5 text-sm font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                  <span>
                    {submittedChannel === 'whatsapp'
                      ? 'Abriendo conversación en WhatsApp con tu solicitud...'
                      : 'Abriendo tu cliente de correo con la solicitud preparada...'}
                  </span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Enviar por WhatsApp</span>
                </button>

                <button
                  type="button"
                  onClick={handleEmailSubmit}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-slate-800 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                >
                  <Mail className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                  <span>Enviar por Correo</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
