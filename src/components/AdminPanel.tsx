import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FolderLock,
  ImagePlus,
  Images,
  Loader2,
  LogOut,
  RefreshCw,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ADMIN_SESSION_STORAGE_KEY,
  getSavedGitHubConfig,
  saveGitHubConfig,
  siteConfig,
  type GitHubRepoConfig,
} from '../config/siteConfig';
import {
  compressImageForUpload,
  deleteSlideshowImage,
  isGitHubConfigComplete,
  listRepoFolderImages,
  uploadImageToRepoFolder,
  type CompressedImageResult,
  type GitHubImageFile,
} from '../utils/githubApi';
import { slideshowImages } from '../utils/mediaLoader';
import { BrandMark } from './Navbar';

interface AdminPanelProps {
  onExitAdmin: () => void;
}

type AdminTab = 'slideshow' | 'proyectos';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function AdminPanel({ onExitAdmin }: AdminPanelProps) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY) === 'active';
  });

  // Login form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Repo configuration state
  const [repoConfig, setRepoConfig] = useState<GitHubRepoConfig>(() =>
    getSavedGitHubConfig()
  );
  const [configOpen, setConfigOpen] = useState(false);
  const [configDraft, setConfigDraft] = useState<GitHubRepoConfig>(() =>
    getSavedGitHubConfig()
  );
  const [configSavedNotice, setConfigSavedNotice] = useState('');

  // Tabs & Data
  const [activeTab, setActiveTab] = useState<AdminTab>('slideshow');
  const [slideFiles, setSlideFiles] = useState<GitHubImageFile[]>([]);
  const [projectFiles, setProjectFiles] = useState<GitHubImageFile[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState('');

  // Upload state
  const [optimizeImages, setOptimizeImages] = useState(true);
  const [pendingUpload, setPendingUpload] = useState<{
    file: File;
    target: AdminTab;
    prepared: CompressedImageResult;
  } | null>(null);
  const [preparingUpload, setPreparingUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Slideshow-only delete confirmation state
  const [confirmDeletePath, setConfirmDeletePath] = useState<string | null>(null);
  const [deletingPath, setDeletingPath] = useState<string | null>(null);

  const slideshowFileInputRef = useRef<HTMLInputElement>(null);
  const proyectosFileInputRef = useRef<HTMLInputElement>(null);

  const repoReady = isGitHubConfigComplete(repoConfig);

  const fetchTabFiles = useCallback(
    async (tab: AdminTab, config: GitHubRepoConfig) => {
      if (!isGitHubConfigComplete(config)) {
        setListError('');
        return;
      }

      setLoadingList(true);
      setListError('');
      try {
        const folderPath =
          tab === 'slideshow' ? config.slideshowPath : config.proyectosPath;
        const files = await listRepoFolderImages(config, folderPath);
        if (tab === 'slideshow') {
          setSlideFiles(files);
        } else {
          setProjectFiles(files);
        }
      } catch (err) {
        setListError(
          err instanceof Error
            ? err.message
            : 'No se pudo consultar el repositorio de GitHub.'
        );
      } finally {
        setLoadingList(false);
      }
    },
    []
  );

  useEffect(() => {
    if (isAuthenticated && repoReady) {
      void fetchTabFiles(activeTab, repoConfig);
    }
  }, [isAuthenticated, repoReady, activeTab, repoConfig, fetchTabFiles]);

  const handleLogin = (event: FormEvent) => {
    event.preventDefault();
    const validUser = siteConfig.admin.credentials.username;
    const validPass = siteConfig.admin.credentials.password;

    if (username.trim() === validUser && password === validPass) {
      window.sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, 'active');
      setIsAuthenticated(true);
      setLoginError('');
      setPassword('');
    } else {
      setLoginError('Usuario o contraseña incorrectos.');
    }
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    setIsAuthenticated(false);
    setPendingUpload(null);
    setActionFeedback(null);
    setConfirmDeletePath(null);
  };

  const handleOpenConfig = () => {
    setConfigDraft(repoConfig);
    setConfigSavedNotice('');
    setConfigOpen(true);
  };

  const handleSaveConfig = (event: FormEvent) => {
    event.preventDefault();
    const cleaned: GitHubRepoConfig = {
      owner: configDraft.owner.trim(),
      repo: configDraft.repo.trim(),
      branch: configDraft.branch.trim() || 'main',
      token: configDraft.token.trim(),
      slideshowPath: configDraft.slideshowPath.trim() || 'src/assets/slideshow',
      proyectosPath: configDraft.proyectosPath.trim() || 'src/assets/proyectos',
    };
    saveGitHubConfig(cleaned);
    setRepoConfig(cleaned);
    setConfigSavedNotice('Configuración guardada en este navegador.');
    setTimeout(() => {
      setConfigOpen(false);
    }, 650);
  };

  const handleSelectFile = async (file: File | undefined, target: AdminTab) => {
    if (!file) return;
    setActionFeedback(null);
    setPreparingUpload(true);
    try {
      const prepared = await compressImageForUpload(file, optimizeImages);
      setPendingUpload({ file, target, prepared });
    } catch (err) {
      setActionFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'No se pudo procesar la imagen seleccionada.',
      });
    } finally {
      setPreparingUpload(false);
    }
  };

  const handleConfirmUpload = async () => {
    if (!pendingUpload) return;
    if (!repoReady) {
      setActionFeedback({
        type: 'error',
        message: 'Configura primero el repositorio y Token de GitHub.',
      });
      setConfigOpen(true);
      return;
    }

    setUploading(true);
    setActionFeedback(null);

    try {
      const { file, target, prepared } = pendingUpload;
      const folderPath =
        target === 'slideshow'
          ? repoConfig.slideshowPath
          : repoConfig.proyectosPath;
      const commitMessage =
        target === 'slideshow'
          ? `chore(slideshow): subir imagen ${file.name}`
          : `chore(proyectos): subir foto de proyecto ${file.name}`;

      const uploaded = await uploadImageToRepoFolder(
        repoConfig,
        folderPath,
        file.name,
        prepared.base64,
        prepared.extension,
        commitMessage
      );

      setPendingUpload(null);
      setActionFeedback({
        type: 'success',
        message: `Imagen "${uploaded.name}" subida a GitHub. GitHub Pages se actualizará automáticamente en unos momentos.`,
      });
      await fetchTabFiles(target, repoConfig);
    } catch (err) {
      setActionFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Error al subir la imagen a GitHub.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteSlide = async (item: GitHubImageFile) => {
    if (!repoReady) return;
    setDeletingPath(item.path);
    setActionFeedback(null);
    try {
      await deleteSlideshowImage(
        repoConfig,
        item.path,
        item.sha,
        `chore(slideshow): eliminar imagen ${item.name}`
      );
      setConfirmDeletePath(null);
      setActionFeedback({
        type: 'success',
        message: `Imagen "${item.name}" eliminada del slideshow en GitHub.`,
      });
      await fetchTabFiles('slideshow', repoConfig);
    } catch (err) {
      setActionFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'No se pudo eliminar la imagen del slideshow.',
      });
    } finally {
      setDeletingPath(null);
    }
  };

  // Login Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center px-4 py-12">
        <div className="max-w-md w-full mx-auto bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <BrandMark className="w-7 h-7" />
              <div>
                <h1 className="font-display text-lg font-bold text-slate-900">
                  {siteConfig.brand.name}
                </h1>
                <p className="text-xs text-slate-500">Acceso Administrativo</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#0284C7] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Volver al sitio</span>
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-user"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Usuario
              </label>
              <input
                id="admin-user"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ingresa tu usuario"
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-sky-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Contraseña
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-sky-500/20"
              />
            </div>

            {loginError && (
              <p
                role="alert"
                className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
              >
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors cursor-pointer"
            >
              Iniciar Sesión
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800">
      {/* Admin Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandMark className="w-6 h-6 shrink-0" />
            <div className="min-w-0">
              <span className="block font-display text-sm sm:text-base font-bold text-slate-900 truncate">
                Panel {siteConfig.brand.name}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={handleOpenConfig}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Settings className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
              <span>Configurar Repo</span>
            </button>

            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:text-slate-900 border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Sitio público</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Cerrar sesión"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Repo Connection Alert if unconfigured */}
        {!repoReady && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle
                className="w-5 h-5 text-amber-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-sm font-bold text-amber-950">
                  Conecta tu repositorio de GitHub para publicar cambios
                </h2>
                <p className="text-xs sm:text-sm text-amber-900/90 mt-1">
                  Configura el propietario, nombre del repositorio, rama y tu Personal Access Token en{' '}
                  <strong>Configurar Repo</strong> para subir o administrar fotos directamente en GitHub Pages.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleOpenConfig}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Configurar Repo
            </button>
          </div>
        )}

        {/* Segmented Tab Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="inline-flex p-1 bg-slate-200/75 rounded-lg self-start">
            <button
              type="button"
              onClick={() => {
                setActiveTab('slideshow');
                setPendingUpload(null);
                setActionFeedback(null);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'slideshow'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Images className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
              <span>Gestión de Slideshow</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('proyectos');
                setPendingUpload(null);
                setActionFeedback(null);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'proyectos'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FolderLock className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
              <span>Gestión de Proyectos</span>
            </button>
          </div>

          {repoReady && (
            <button
              type="button"
              onClick={() => void fetchTabFiles(activeTab, repoConfig)}
              disabled={loadingList}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors self-start sm:self-auto cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-4 h-4 ${loadingList ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Actualizar lista</span>
            </button>
          )}
        </div>

        {/* Action Feedback Banner */}
        {actionFeedback && (
          <div
            role="status"
            className={`flex items-start gap-3 rounded-xl px-4 py-3.5 text-sm border ${
              actionFeedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            {actionFeedback.type === 'success' ? (
              <CheckCircle2
                className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5"
                aria-hidden="true"
              />
            ) : (
              <AlertCircle
                className="w-5 h-5 text-red-600 shrink-0 mt-0.5"
                aria-hidden="true"
              />
            )}
            <span>{actionFeedback.message}</span>
          </div>
        )}

        {/* TAB 1: SLIDESHOW (SUBIR Y BORRAR) */}
        {activeTab === 'slideshow' && (
          <section className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Imágenes del Slideshow Principal
                  </h2>
                  <p className="text-sm text-slate-500 mt-0.5">
                    Carpeta:{' '}
                    <code className="font-mono text-xs text-slate-700">
                      {repoConfig.slideshowPath}
                    </code>{' '}
                    · Puedes subir nuevas portadas o eliminar las anteriores.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={optimizeImages}
                      onChange={(e) => setOptimizeImages(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-[#0284C7] focus:ring-sky-500"
                    />
                    <span>Optimizar tamaño automáticamente</span>
                  </label>

                  <input
                    ref={slideshowFileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      void handleSelectFile(e.target.files?.[0], 'slideshow');
                      e.target.value = '';
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => slideshowFileInputRef.current?.click()}
                    disabled={preparingUpload || uploading}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
                  >
                    <ImagePlus className="w-4 h-4" aria-hidden="true" />
                    <span>Subir imagen al Slideshow</span>
                  </button>
                </div>
              </div>

              {/* Pending Upload Preview Card */}
              {pendingUpload && pendingUpload.target === 'slideshow' && (
                <div className="mt-5 p-4 bg-[#F8FAFC] border border-sky-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={pendingUpload.prepared.previewUrl}
                      alt="Vista previa de imagen a subir"
                      className="w-24 h-16 object-cover rounded-lg border border-slate-200 shrink-0"
                    />
                    <div className="text-xs sm:text-sm">
                      <p className="font-semibold text-slate-900">
                        {pendingUpload.file.name}
                      </p>
                      <p className="text-slate-600 font-mono text-xs tabular-nums mt-0.5">
                        Original: {formatBytes(pendingUpload.prepared.originalBytes)} →
                        Final: {formatBytes(pendingUpload.prepared.finalBytes)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => setPendingUpload(null)}
                      disabled={uploading}
                      className="flex-1 sm:flex-initial px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleConfirmUpload()}
                      disabled={uploading}
                      className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg cursor-pointer disabled:opacity-60"
                    >
                      {uploading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                      <span>{uploading ? 'Subiendo...' : 'Confirmar subida'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* List Error */}
              {listError && (
                <p className="mt-5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3.5">
                  {listError}
                </p>
              )}

              {/* Slideshow Images Grid */}
              <div className="mt-6">
                {!repoReady ? (
                  <div>
                    <p className="text-xs font-medium text-slate-500 mb-3">
                      Vista previa local actual (configura GitHub arriba para administrar archivos remotos):
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {slideshowImages.map((slide) => (
                        <div
                          key={slide.id}
                          className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50"
                        >
                          <div className="aspect-video bg-slate-200">
                            <img
                              src={slide.src}
                              alt={slide.alt}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="p-3 flex items-center justify-between gap-2">
                            <span className="text-xs font-mono text-slate-700 truncate">
                              {slide.filename}
                            </span>
                            <span className="text-xs text-slate-400">Local</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : loadingList ? (
                  <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-500">
                    <Loader2 className="w-5 h-5 animate-spin text-[#0284C7]" />
                    <span>Cargando imágenes desde GitHub...</span>
                  </div>
                ) : slideFiles.length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-500">
                    No hay imágenes en la carpeta de slideshow en el repositorio.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {slideFiles.map((item) => (
                      <div
                        key={item.sha}
                        className="border border-slate-200 rounded-xl overflow-hidden bg-white flex flex-col"
                      >
                        <div className="aspect-video bg-slate-100">
                          <img
                            src={item.download_url}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-3.5 flex items-center justify-between gap-3 border-t border-slate-100">
                          <div className="min-w-0">
                            <p className="text-xs font-mono font-medium text-slate-800 truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-slate-500 tabular-nums">
                              {formatBytes(item.size)}
                            </p>
                          </div>

                          {confirmDeletePath === item.path ? (
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => void handleDeleteSlide(item)}
                                disabled={deletingPath === item.path}
                                className="px-2.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md cursor-pointer disabled:opacity-60"
                              >
                                {deletingPath === item.path ? 'Borrando...' : 'Confirmar'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeletePath(null)}
                                className="px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer"
                              >
                                Cancelar
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeletePath(item.path)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors shrink-0 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Eliminar</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: PROYECTOS (SOLO SUBIR — PROHIBIDO BORRAR) */}
        {activeTab === 'proyectos' && (
          <section className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Galería Histórica de Proyectos
                  </h2>
                  <p className="text-sm text-slate-500 mt-0.5">
                    Carpeta:{' '}
                    <code className="font-mono text-xs text-slate-700">
                      {repoConfig.proyectosPath}
                    </code>{' '}
                    · Archivo de solo escritura para preservar obras históricas.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={optimizeImages}
                      onChange={(e) => setOptimizeImages(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-[#16A34A] focus:ring-emerald-500"
                    />
                    <span>Optimizar tamaño automáticamente</span>
                  </label>

                  <input
                    ref={proyectosFileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      void handleSelectFile(e.target.files?.[0], 'proyectos');
                      e.target.value = '';
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => proyectosFileInputRef.current?.click()}
                    disabled={preparingUpload || uploading}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
                  >
                    <ImagePlus className="w-4 h-4" aria-hidden="true" />
                    <span>Subir foto de proyecto</span>
                  </button>
                </div>
              </div>

              {/* Historical Protection Notice */}
              <div className="mt-4 flex items-center gap-2.5 text-xs sm:text-sm text-slate-600 bg-slate-50 border border-slate-200/80 rounded-lg px-3.5 py-2.5">
                <ShieldCheck
                  className="w-4 h-4 text-[#16A34A] shrink-0"
                  aria-hidden="true"
                />
                <span>
                  Protección activa: las fotografías de proyectos subidas quedan resguardadas de forma permanente y no pueden eliminarse desde este panel.
                </span>
              </div>

              {/* Pending Upload Preview Card */}
              {pendingUpload && pendingUpload.target === 'proyectos' && (
                <div className="mt-5 p-4 bg-[#F8FAFC] border border-emerald-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={pendingUpload.prepared.previewUrl}
                      alt="Vista previa de proyecto a subir"
                      className="w-24 h-16 object-cover rounded-lg border border-slate-200 shrink-0"
                    />
                    <div className="text-xs sm:text-sm">
                      <p className="font-semibold text-slate-900">
                        {pendingUpload.file.name}
                      </p>
                      <p className="text-slate-600 font-mono text-xs tabular-nums mt-0.5">
                        Original: {formatBytes(pendingUpload.prepared.originalBytes)} →
                        Final: {formatBytes(pendingUpload.prepared.finalBytes)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => setPendingUpload(null)}
                      disabled={uploading}
                      className="flex-1 sm:flex-initial px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleConfirmUpload()}
                      disabled={uploading}
                      className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg cursor-pointer disabled:opacity-60"
                    >
                      {uploading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                      <span>{uploading ? 'Subiendo...' : 'Confirmar subida'}</span>
                    </button>
                  </div>
                </div>
              )}

              {listError && (
                <p className="mt-5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3.5">
                  {listError}
                </p>
              )}

              {/* Proyectos Read-Only Gallery Grid */}
              <div className="mt-6">
                {!repoReady ? (
                  <p className="py-10 text-center text-sm text-slate-500">
                    La carpeta de proyectos está vacía inicialmente. Configura tu repositorio de GitHub para ver y subir fotografías reales.
                  </p>
                ) : loadingList ? (
                  <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-500">
                    <Loader2 className="w-5 h-5 animate-spin text-[#16A34A]" />
                    <span>Cargando fotografías de proyectos desde GitHub...</span>
                  </div>
                ) : projectFiles.length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-500">
                    Aún no hay fotografías en la carpeta de proyectos. Usa el botón &ldquo;Subir foto de proyecto&rdquo; para agregar la primera.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {projectFiles.map((item) => (
                      <div
                        key={item.sha}
                        className="border border-slate-200 rounded-xl overflow-hidden bg-white"
                      >
                        <div className="aspect-[4/3] bg-slate-100">
                          <img
                            src={item.download_url}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                          <span className="text-xs font-mono font-medium text-slate-800 truncate">
                            {item.name}
                          </span>
                          <span className="text-xs text-slate-500 tabular-nums shrink-0">
                            {formatBytes(item.size)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* GitHub Repository Configuration Modal */}
      {configOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="repo-config-title"
          className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4"
          onClick={() => setConfigOpen(false)}
        >
          <div
            className="bg-white rounded-xl max-w-lg w-full p-6 border border-slate-200 shadow-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="repo-config-title"
              className="font-display text-lg font-bold text-slate-900 mb-1"
            >
              Configurar Repositorio de GitHub
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mb-5">
              Estos datos se guardan únicamente en el navegador actual (localStorage) para conectar directo con la API de GitHub.
            </p>

            <form onSubmit={handleSaveConfig} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="gh-owner"
                    className="block text-xs font-semibold text-slate-800 mb-1"
                  >
                    Usuario u Organización (owner)
                  </label>
                  <input
                    id="gh-owner"
                    type="text"
                    required
                    value={configDraft.owner}
                    onChange={(e) =>
                      setConfigDraft((prev) => ({ ...prev, owner: e.target.value }))
                    }
                    placeholder="ej. hidroservicios-mrz"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0284C7]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="gh-repo"
                    className="block text-xs font-semibold text-slate-800 mb-1"
                  >
                    Nombre del Repositorio (repo)
                  </label>
                  <input
                    id="gh-repo"
                    type="text"
                    required
                    value={configDraft.repo}
                    onChange={(e) =>
                      setConfigDraft((prev) => ({ ...prev, repo: e.target.value }))
                    }
                    placeholder="ej. landing-riego"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="gh-branch"
                  className="block text-xs font-semibold text-slate-800 mb-1"
                >
                  Rama principal (branch)
                </label>
                <input
                  id="gh-branch"
                  type="text"
                  required
                  value={configDraft.branch}
                  onChange={(e) =>
                    setConfigDraft((prev) => ({ ...prev, branch: e.target.value }))
                  }
                  placeholder="main"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div>
                <label
                  htmlFor="gh-token"
                  className="block text-xs font-semibold text-slate-800 mb-1"
                >
                  GitHub Personal Access Token (permiso Contents: Read &amp; Write)
                </label>
                <input
                  id="gh-token"
                  type="password"
                  required
                  value={configDraft.token}
                  onChange={(e) =>
                    setConfigDraft((prev) => ({ ...prev, token: e.target.value }))
                  }
                  placeholder="github_pat_..."
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              {configSavedNotice && (
                <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                  {configSavedNotice}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConfigOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg cursor-pointer"
                >
                  Guardar configuración
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
