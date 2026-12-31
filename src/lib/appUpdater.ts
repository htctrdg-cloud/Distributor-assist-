import { registerSW } from 'virtual:pwa-register';

declare const __APP_VERSION__: string;

const RELOAD_GUARD_KEY = 'mosaed_update_reloaded_for';
const UPDATE_CHECK_INTERVAL_MS = 5 * 60 * 1000;

let isReloading = false;
let initialized = false;
let activeRegistration: ServiceWorkerRegistration | null = null;
let updateSWFn: ((reloadPage?: boolean) => Promise<void>) | null = null;

export function getCurrentAppVersion(): string {
  try {
    return typeof __APP_VERSION__ === 'string' && __APP_VERSION__ ? __APP_VERSION__ : 'dev';
  } catch {
    return 'dev';
  }
}

function notifyUpdateUI(message: string) {
  window.dispatchEvent(new CustomEvent('mosaed-app-updating', { detail: { message } }));
}

export async function purgeBrowserCachesOnly(): Promise<void> {
  if (!('caches' in window)) return;
  try {
    const keys = await window.caches.keys();
    await Promise.all(keys.map((key) => window.caches.delete(key)));
  } catch {
    // Ignore storage access errors
  }
}

export async function unregisterAllServiceWorkers(): Promise<void> {
  if (!('serviceWorker' in navigator)) return;
  try {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(regs.map((reg) => reg.unregister()));
  } catch {
    // Ignore errors
  }
}

async function applyUpdateAndReload(targetVersion: string, unregisterStale = false): Promise<void> {
  if (isReloading) return;

  try {
    const alreadyReloadedFor = sessionStorage.getItem(RELOAD_GUARD_KEY);
    if (alreadyReloadedFor === targetVersion) return;
    sessionStorage.setItem(RELOAD_GUARD_KEY, targetVersion);
  } catch {
    // Continue even if sessionStorage is restricted
  }

  isReloading = true;
  notifyUpdateUI('تم العثور على تحديث جديد — جارٍ تنظيف الذاكرة المؤقتة وتحديث التطبيق...');

  await purgeBrowserCachesOnly();

  if (unregisterStale) {
    await unregisterAllServiceWorkers();
  } else if (activeRegistration?.waiting) {
    activeRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
  }

  window.setTimeout(() => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('__v', Date.now().toString(36));
      window.location.replace(url.toString());
    } catch {
      window.location.reload();
    }
  }, 450);
}

// Clean up any temporary cache-bust query parameter after reload
function cleanupReloadParamFromUrl(): void {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has('__v')) {
      url.searchParams.delete('__v');
      window.history.replaceState({}, '', url.toString());
    }
  } catch {
    // Ignore history errors
  }
}

export async function checkRemoteAppVersion(): Promise<{
  updated: boolean;
  remoteVersion?: string;
}> {
  if (typeof navigator === 'undefined' || !navigator.onLine) {
    return { updated: false };
  }
  try {
    const resp = await fetch(`/version.json?t=${Date.now()}`, {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
      },
    });
    if (!resp.ok) return { updated: false };
    const ct = (resp.headers.get('content-type') || '').toLowerCase();
    if (!ct.includes('application/json')) return { updated: false };
    const data = (await resp.json()) as { version?: string };
    const remoteVersion = String(data.version || '').trim();
    const localVersion = getCurrentAppVersion();
    if (!remoteVersion || remoteVersion === localVersion) {
      return { updated: false, remoteVersion };
    }
    // Version mismatch detected: purge all stale caches + unregister old SW + reload fresh build!
    await applyUpdateAndReload(remoteVersion, true);
    return { updated: true, remoteVersion };
  } catch {
    return { updated: false };
  }
}

export async function checkAllUpdates(): Promise<void> {
  if (!navigator.onLine) return;
  try {
    await activeRegistration?.update();
  } catch {
    // Ignore SW update check failure and still check version.json
  }
  await checkRemoteAppVersion();
}

export async function purgeAndCheckAppUpdateForRefresh(): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.onLine) return false;
  await purgeBrowserCachesOnly();
  try {
    await activeRegistration?.update();
  } catch {
    // Ignore SW update check failure and continue with version.json check
  }
  const result = await checkRemoteAppVersion();
  return result.updated;
}

export async function forceClearCacheAndUpdate(): Promise<'updating' | 'up_to_date' | 'offline'> {
  if (!navigator.onLine) return 'offline';
  try {
    sessionStorage.removeItem(RELOAD_GUARD_KEY);
  } catch {
    // Ignore
  }
  await purgeBrowserCachesOnly();
  try {
    await activeRegistration?.update();
  } catch {
    // Ignore
  }
  const result = await checkRemoteAppVersion();
  if (result.updated) return 'updating';
  // Force a fresh shell reload with cleared caches to guarantee latest build on stubborn devices
  await unregisterAllServiceWorkers();
  notifyUpdateUI('تم تنظيف الذاكرة المؤقتة — جارٍ إعادة تحميل أحدث نسخة...');
  window.setTimeout(() => {
    window.location.reload();
  }, 350);
  return 'updating';
}

export function initAppAutoUpdater(): void {
  if (typeof window === 'undefined' || initialized) return;
  initialized = true;

  cleanupReloadParamFromUrl();

  // If a stale cached HTML tries to import a deleted chunk hash after a new deploy, self-heal immediately!
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    void applyUpdateAndReload(`preload-${Date.now()}`, true);
  });

  if ('serviceWorker' in navigator) {
    const hadController = Boolean(navigator.serviceWorker.controller);

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || isReloading) return;
      void applyUpdateAndReload(`sw-${Date.now()}`, false);
    });

    updateSWFn = registerSW({
      immediate: true,
      onRegisteredSW(_swUrl, registration) {
        activeRegistration = registration || null;
        if (registration) {
          void registration.update().catch(() => undefined);
          window.setInterval(() => {
            if (document.visibilityState === 'visible' && navigator.onLine) {
              void checkAllUpdates();
            }
          }, UPDATE_CHECK_INTERVAL_MS);
        }
      },
      onNeedRefresh() {
        if (updateSWFn) {
          notifyUpdateUI('تم العثور على تحديث جديد — جارٍ تفعيله تلقائياً...');
          void purgeBrowserCachesOnly().then(() => updateSWFn?.(true));
        } else {
          void applyUpdateAndReload(`need-refresh-${Date.now()}`, false);
        }
      },
      onRegisterError() {
        // Still rely on version.json polling even if SW registration fails on restricted browsers
      },
    });
  }

  // Immediately verify version on boot (clears any old stuck cache from prior installs)
  window.setTimeout(() => {
    void checkRemoteAppVersion();
  }, 800);

  // Re-check whenever user resumes the installed PWA or reconnects to the internet
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && navigator.onLine) {
      void checkAllUpdates();
    }
  });
  window.addEventListener('focus', () => {
    if (navigator.onLine) void checkAllUpdates();
  });
  window.addEventListener('online', () => {
    void checkAllUpdates();
  });
}
