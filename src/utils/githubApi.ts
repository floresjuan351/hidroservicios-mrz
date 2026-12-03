import type { GitHubRepoConfig } from '../config/siteConfig';

export interface GitHubImageFile {
  name: string;
  path: string;
  sha: string;
  size: number;
  download_url: string;
  html_url: string;
}

interface GitHubContentItem {
  name: string;
  path: string;
  sha: string;
  size: number;
  type: 'file' | 'dir' | string;
  download_url: string | null;
  html_url: string;
}

export interface CompressedImageResult {
  base64: string;
  extension: string;
  mimeType: string;
  originalBytes: number;
  finalBytes: number;
  previewUrl: string;
}

const IMAGE_EXT_REGEX = /\.(jpg|jpeg|png|webp)$/i;

export function isGitHubConfigComplete(config: GitHubRepoConfig): boolean {
  return Boolean(
    config.owner.trim() &&
      config.repo.trim() &&
      config.branch.trim() &&
      config.token.trim()
  );
}

function buildHeaders(token: string): HeadersInit {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token.trim()}`,
    'X-GitHub-Api-Version': '2022-11-28',
  };
}

function encodeRepoPath(folderPath: string): string {
  return folderPath
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

function sanitizeFileSlug(filename: string): string {
  const withoutExt = filename.replace(/\.[^/.]+$/, '');
  const slug = withoutExt
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug || 'riego-urbano';
}

export async function compressImageForUpload(
  file: File,
  optimizeWithCanvas: boolean,
  maxDimension = 1600,
  quality = 0.84
): Promise<CompressedImageResult> {
  const originalBytes = file.size;

  if (!optimizeWithCanvas) {
    const dataUrl = await readFileAsDataUrl(file);
    const base64 = dataUrl.split(',')[1] ?? '';
    const extMatch = file.name.match(/\.([a-zA-Z0-9]+)$/);
    const ext = extMatch ? extMatch[1].toLowerCase() : 'jpg';
    const normalizedExt = ['jpg', 'jpeg', 'png', 'webp'].includes(ext) ? ext : 'jpg';
    return {
      base64,
      extension: normalizedExt,
      mimeType: file.type || 'image/jpeg',
      originalBytes,
      finalBytes: originalBytes,
      previewUrl: dataUrl,
    };
  }

  const image = await loadImageFromFile(file);
  const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
  const targetWidth = Math.max(1, Math.round(image.width * scale));
  const targetHeight = Math.max(1, Math.round(image.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No se pudo inicializar el lienzo de compresión.');
  }

  ctx.drawImage(image, 0, 0, targetWidth, targetHeight);

  const outputMime = file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
  const outputExt = outputMime === 'image/webp' ? 'webp' : 'jpg';
  const dataUrl = canvas.toDataURL(outputMime, quality);
  const base64 = dataUrl.split(',')[1] ?? '';
  const finalBytes = Math.round((base64.length * 3) / 4);

  return {
    base64,
    extension: outputExt,
    mimeType: outputMime,
    originalBytes,
    finalBytes,
    previewUrl: dataUrl,
  };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('No se pudo leer el archivo de imagen.'));
      }
    };
    reader.onerror = () => reject(new Error('Error al leer el archivo seleccionado.'));
    reader.readAsDataURL(file);
  });
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('El archivo seleccionado no es una imagen válida.'));
    };
    img.src = url;
  });
}

export async function listRepoFolderImages(
  config: GitHubRepoConfig,
  folderPath: string
): Promise<GitHubImageFile[]> {
  if (!isGitHubConfigComplete(config)) {
    throw new Error('Configura primero los datos del repositorio de GitHub.');
  }

  const encodedPath = encodeRepoPath(folderPath);
  const url = `https://api.github.com/repos/${encodeURIComponent(
    config.owner
  )}/${encodeURIComponent(config.repo)}/contents/${encodedPath}?ref=${encodeURIComponent(
    config.branch
  )}&_t=${Date.now()}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: buildHeaders(config.token),
  });

  if (response.status === 404) {
    return [];
  }

  if (!response.ok) {
    const errPayload = await safeParseJson(response);
    throw new Error(
      errPayload?.message
        ? `GitHub API (${response.status}): ${errPayload.message}`
        : `Error al consultar GitHub (${response.status}).`
    );
  }

  const data = (await response.json()) as GitHubContentItem[] | GitHubContentItem;
  if (!Array.isArray(data)) {
    return [];
  }

  return data
    .filter(
      (item) =>
        item.type === 'file' &&
        item.name !== '.gitkeep' &&
        IMAGE_EXT_REGEX.test(item.name) &&
        Boolean(item.download_url)
    )
    .map((item) => ({
      name: item.name,
      path: item.path,
      sha: item.sha,
      size: item.size,
      download_url: item.download_url ?? '',
      html_url: item.html_url,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'es', { numeric: true }));
}

export async function uploadImageToRepoFolder(
  config: GitHubRepoConfig,
  folderPath: string,
  originalFilename: string,
  base64Content: string,
  extension: string,
  commitMessage: string
): Promise<GitHubImageFile> {
  if (!isGitHubConfigComplete(config)) {
    throw new Error('Configura primero los datos del repositorio de GitHub.');
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const slug = sanitizeFileSlug(originalFilename);
  const finalFilename = `${timestamp}-${slug}.${extension}`;
  const cleanFolder = folderPath.replace(/^\/+|\/+$/g, '');
  const fullPath = `${cleanFolder}/${finalFilename}`;
  const encodedPath = encodeRepoPath(fullPath);

  const url = `https://api.github.com/repos/${encodeURIComponent(
    config.owner
  )}/${encodeURIComponent(config.repo)}/contents/${encodedPath}`;

  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      ...buildHeaders(config.token),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: commitMessage,
      content: base64Content,
      branch: config.branch,
    }),
  });

  if (!response.ok) {
    const errPayload = await safeParseJson(response);
    throw new Error(
      errPayload?.message
        ? `No se pudo subir la imagen (${response.status}): ${errPayload.message}`
        : `Error al subir imagen a GitHub (${response.status}).`
    );
  }

  const result = (await response.json()) as { content: GitHubContentItem };
  return {
    name: result.content.name,
    path: result.content.path,
    sha: result.content.sha,
    size: result.content.size,
    download_url: result.content.download_url ?? '',
    html_url: result.content.html_url,
  };
}

/**
 * Elimina un archivo EXCLUSIVAMENTE dentro de la carpeta slideshow.
 * Rechaza cualquier intento de operar fuera de slideshowPath para proteger proyectos históricos.
 */
export async function deleteSlideshowImage(
  config: GitHubRepoConfig,
  filePath: string,
  sha: string,
  commitMessage: string
): Promise<void> {
  if (!isGitHubConfigComplete(config)) {
    throw new Error('Configura primero los datos del repositorio de GitHub.');
  }

  const allowedPrefix = config.slideshowPath.replace(/^\/+|\/+$/g, '') + '/';
  const normalizedTarget = filePath.replace(/^\/+/, '');
  if (!normalizedTarget.startsWith(allowedPrefix)) {
    throw new Error('Operación denegada: solo se permite eliminar imágenes del slideshow.');
  }

  const encodedPath = encodeRepoPath(normalizedTarget);
  const url = `https://api.github.com/repos/${encodeURIComponent(
    config.owner
  )}/${encodeURIComponent(config.repo)}/contents/${encodedPath}`;

  const response = await fetch(url, {
    method: 'DELETE',
    headers: {
      ...buildHeaders(config.token),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: commitMessage,
      sha,
      branch: config.branch,
    }),
  });

  if (!response.ok) {
    const errPayload = await safeParseJson(response);
    throw new Error(
      errPayload?.message
        ? `No se pudo eliminar la imagen (${response.status}): ${errPayload.message}`
        : `Error al eliminar imagen en GitHub (${response.status}).`
    );
  }
}

async function safeParseJson(response: Response): Promise<{ message?: string } | null> {
  try {
    return (await response.json()) as { message?: string };
  } catch {
    return null;
  }
}
