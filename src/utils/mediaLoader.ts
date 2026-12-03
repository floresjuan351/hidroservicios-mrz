export interface MediaAsset {
  id: string;
  filename: string;
  src: string;
  alt: string;
}

const slideshowModules = import.meta.glob<string>(
  '/src/assets/slideshow/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  { eager: true, import: 'default' }
);

const proyectosModules = import.meta.glob<string>(
  '/src/assets/proyectos/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  { eager: true, import: 'default' }
);

const SLIDESHOW_ALT_DESCRIPTIONS: Record<string, string> = {
  '01-riego-residencial-urbano.jpg':
    'Sistema de riego automatizado con aspersores emergentes en jardín residencial urbano',
  '02-riego-corporativo-industrial.jpg':
    'Riego automático en áreas verdes de edificio corporativo e instalaciones industriales urbanas',
  '03-sistema-valvulas-bombeo.jpg':
    'Estación de bombeo hidráulico urbano, válvulas solenoides y controlador automatizado',
};

function formatAltFromFilename(filename: string, prefix: string): string {
  if (SLIDESHOW_ALT_DESCRIPTIONS[filename]) {
    return SLIDESHOW_ALT_DESCRIPTIONS[filename];
  }
  const cleanName = filename
    .replace(/\.[^/.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/^\d+\s*/, '')
    .trim();
  return cleanName ? `${prefix}: ${cleanName}` : prefix;
}

function normalizeModules(
  modules: Record<string, string>,
  fallbackPrefix: string
): MediaAsset[] {
  return Object.entries(modules)
    .map(([filePath, src]) => {
      const filename = filePath.split('/').pop() ?? filePath;
      return {
        id: filePath,
        filename,
        src,
        alt: formatAltFromFilename(filename, fallbackPrefix),
      };
    })
    .sort((a, b) => a.filename.localeCompare(b.filename, 'es', { numeric: true }));
}

export const slideshowImages: MediaAsset[] = normalizeModules(
  slideshowModules,
  'Riego urbano HidroServicios MRZ'
);

export const proyectosImages: MediaAsset[] = normalizeModules(
  proyectosModules,
  'Proyecto de riego urbano HidroServicios MRZ'
);
