export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  applications: string[];
  propertyTypeValue: string;
}

export interface GuaranteeItem {
  id: string;
  metric: string;
  title: string;
  description: string;
}

export interface GitHubRepoConfig {
  owner: string;
  repo: string;
  branch: string;
  token: string;
  slideshowPath: string;
  proyectosPath: string;
}

export const GITHUB_CONFIG_STORAGE_KEY = 'hidroservicios_mrz_github_config_v1';
export const ADMIN_SESSION_STORAGE_KEY = 'hidroservicios_mrz_admin_session_v1';

export const siteConfig = {
  brand: {
    name: 'HidroServicios MRZ',
    shortName: 'MRZ',
    tagline: 'Ingeniería en Sistemas de Riego Urbano',
    experienceYears: '+30 años de experiencia',
  },

  contact: {
    phoneDisplay: '+52 (614) 370-8651',
    phoneHref: 'tel:+526143708651',
    whatsappNumber: '526143708651',
    whatsappDefaultMessage:
      'Hola HidroServicios MRZ, me gustaría solicitar un presupuesto para un sistema de riego urbano.',
    email: 'contacto@hidroserviciosmrz.com',
    coverageArea: 'Atención a zonas residenciales, comerciales e industriales urbanas',
    schedule: 'Lunes a Viernes 8:00 – 18:00 hrs · Sábados 9:00 – 14:00 hrs',
  },

  navigation: [
    { label: 'Inicio', sectionId: 'inicio' },
    { label: 'Servicios', sectionId: 'servicios' },
    { label: 'Garantías', sectionId: 'garantias' },
    { label: 'Proyectos', sectionId: 'proyectos' },
    { label: 'Contacto', sectionId: 'contacto' },
  ],

  hero: {
    kicker: 'Ingeniería Hidráulica Urbana · +30 Años de Trayectoria',
    title: 'SOLUCIONES DE RIEGO URBANO: DESDE HOGARES HASTA JARDINES CORPORATIVOS',
    subtitle:
      'Diseño, instalación y mantenimiento de sistemas de riego residencial, comercial e industrial. Facturación electrónica y trabajos bajo contrato.',
    primaryCta: 'Solicitar Presupuesto',
    secondaryCta: 'Ver Proyectos',
    trustSummary: 'Facturación CFDI · Contratos formales · Cobertura urbana integral',
  },

  servicesSection: {
    eyebrow: 'Servicios Especializados',
    title: 'Ingeniería hidráulica diseñada exclusivamente para entornos urbanos',
    description:
      'Proyectamos y ejecutamos sistemas de riego automático con cálculo hidráulico preciso, optimización de presión y automatización programable para conservar áreas verdes urbanas con consumo eficiente de agua.',
    items: [
      {
        id: 'residencial-eventos',
        number: '01',
        title: 'Residencial y Eventos',
        subtitle: 'Jardines privados, fraccionamientos y terrazas',
        description:
          'Sistemas de riego automatizado silenciosos y discretos para casas habitación, residencias, áreas comunes de fraccionamientos y salones de eventos.',
        applications: [
          'Aspersores emergentes y microaspersión de precisión',
          'Programadores automáticos Wi-Fi con sensor de lluvia',
          'Proyectos residenciales desde $5,000 – $6,000 MXN',
        ],
        propertyTypeValue: 'Residencial',
      },
      {
        id: 'empresas-maquiladoras',
        number: '02',
        title: 'Empresas y Maquiladoras',
        subtitle: 'Corporativos, plazas comerciales y naves industriales',
        description:
          'Ingeniería hidráulica de alta capacidad para edificios de oficinas, corporativos, parques urbanos, plazas comerciales y áreas verdes perimetrales de plantas maquiladoras.',
        applications: [
          'Estaciones de bombeo y trenes de válvulas electromecánicas',
          'Proyectos de alto valor bajo contrato formal y fianza',
          'Supervisión técnica, planos as-built y facturación CFDI',
        ],
        propertyTypeValue: 'Empresa o Maquiladora',
      },
      {
        id: 'mantenimiento-servicio',
        number: '03',
        title: 'Mantenimiento y Servicio',
        subtitle: 'Diagnóstico hidráulico y pólizas preventivas',
        description:
          'Diagnóstico hidráulico integral, localización y reparación de fugas subterráneas, calibración de presiones de operación, reemplazo de electroválvulas y pólizas de mantenimiento preventivo y correctivo.',
        applications: [
          'Puesta a punto de controladores y solenoides',
          'Limpieza, nivelación y sustitución de boquillas',
          'Pólizas mensuales para corporativos y fraccionamientos',
        ],
        propertyTypeValue: 'Mantenimiento',
      },
    ] as ServiceItem[],
  },

  guaranteesSection: {
    eyebrow: 'Respaldo Técnico y Administrativo',
    title: 'Nuestras Garantías',
    description:
      'Cada instalación y servicio de mantenimiento se ejecuta con rigor de ingeniería civil e hidráulica, respaldo fiscal completo y total transparencia contractual.',
    items: [
      {
        id: 'cfdi',
        metric: 'CFDI',
        title: 'Facturación Electrónica (CFDI)',
        description:
          'Emisión formal de comprobantes fiscales digitales para empresas, maquiladoras, administradores de condominios y particulares.',
      },
      {
        id: 'presupuestos',
        metric: '$5,000 MXN',
        title: 'Presupuestos desde $5,000 MXN',
        description:
          'Atendemos con el mismo estándar técnico desde ajustes residenciales de $5,000 – $6,000 MXN hasta renovaciones completas de jardines.',
      },
      {
        id: 'alto-valor',
        metric: 'Contratos',
        title: 'Proyectos Corporativos e Industriales de Alto Valor',
        description:
          'Capacidad técnica, financiera y operativa para ejecutar obras hidráulicas multimillonarias bajo contrato formal y cronograma garantizado.',
      },
      {
        id: 'experiencia',
        metric: '+30 Años',
        title: 'Ingeniería con +30 años de experiencia comprobada',
        description:
          'Más de tres décadas resolviendo retos hidráulicos urbanos en zonas residenciales, parques públicos, plazas comerciales y parques industriales.',
      },
    ] as GuaranteeItem[],
  },

  projectsSection: {
    eyebrow: 'Portafolio de Obra Urbana',
    title: 'Proyectos y Mantenimientos Recientes',
    description:
      'Registro fotográfico real de instalaciones hidráulicas, estaciones de bombeo, automatización residencial y áreas verdes corporativas.',
    emptyMessage:
      'Próximamente: galería fotográfica de nuestras obras y mantenimientos urbanos recientes',
    emptySubtext:
      'Estamos integrando el archivo visual de nuestros sistemas de riego residencial, comercial e industrial en operación.',
  },

  contactSection: {
    eyebrow: 'Cotización y Visita Técnica',
    title: 'Solicitar Presupuesto',
    description:
      'Compártenos los detalles de tu jardín residencial, salón de eventos o complejo corporativo. Un ingeniero especialista evaluará tus requerimientos hidráulicos.',
    propertyTypes: [
      'Residencial',
      'Salón de Eventos',
      'Empresa o Maquiladora',
      'Mantenimiento',
    ],
  },

  footer: {
    cfdiNotice:
      'Facturación electrónica (CFDI) disponible en todos nuestros proyectos residenciales, comerciales e industriales.',
    contractNotice: 'Trabajos garantizados bajo contrato formal de ingeniería.',
    copyright: `© ${new Date().getFullYear()} HidroServicios MRZ. Todos los derechos reservados.`,
    privacyTitle: 'Aviso de Privacidad',
    privacyBody:
      'HidroServicios MRZ utiliza los datos de contacto proporcionados exclusivamente para elaborar cotizaciones técnicas, coordinar visitas de levantamiento hidráulico y emitir facturación electrónica (CFDI) cuando el cliente lo solicite. No compartimos, vendemos ni cedemos información personal o corporativa a terceros.',
  },

  admin: {
    credentials: {
      username: 'mario',
      password: 'password999',
    },
    defaultGitHubConfig: {
      owner: '',
      repo: '',
      branch: 'main',
      token: '',
      slideshowPath: 'src/assets/slideshow',
      proyectosPath: 'src/assets/proyectos',
    } as GitHubRepoConfig,
  },
};

export function getSavedGitHubConfig(): GitHubRepoConfig {
  const defaults = siteConfig.admin.defaultGitHubConfig;
  if (typeof window === 'undefined') {
    return defaults;
  }
  try {
    const raw = window.localStorage.getItem(GITHUB_CONFIG_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<GitHubRepoConfig>;
    return {
      owner: (parsed.owner ?? defaults.owner).trim(),
      repo: (parsed.repo ?? defaults.repo).trim(),
      branch: (parsed.branch ?? defaults.branch).trim() || 'main',
      token: (parsed.token ?? defaults.token).trim(),
      slideshowPath: (parsed.slideshowPath ?? defaults.slideshowPath).trim() || 'src/assets/slideshow',
      proyectosPath: (parsed.proyectosPath ?? defaults.proyectosPath).trim() || 'src/assets/proyectos',
    };
  } catch {
    return defaults;
  }
}

export function saveGitHubConfig(config: GitHubRepoConfig): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(GITHUB_CONFIG_STORAGE_KEY, JSON.stringify(config));
}

export function buildWhatsAppUrl(customMessage?: string): string {
  const text = encodeURIComponent(
    customMessage ?? siteConfig.contact.whatsappDefaultMessage
  );
  return `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${text}`;
}
