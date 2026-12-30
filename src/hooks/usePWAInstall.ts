import { useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __deferredPWAPrompt?: BeforeInstallPromptEvent | null;
    __pwaJustInstalled?: boolean;
  }
}

const INSTALLED_STORAGE_KEY = 'mosaed_v1_pwa_installed';

interface PWAState {
  deferredPrompt: BeforeInstallPromptEvent | null;
  isStandalone: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  isSafariIOS: boolean;
  showSuccessModal: boolean;
  showIOSGuide: boolean;
  bannerDismissed: boolean;
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function detectIOS(): { isIOS: boolean; isSafariIOS: boolean } {
  if (typeof window === 'undefined') return { isIOS: false, isSafariIOS: false };
  const ua = window.navigator.userAgent.toLowerCase();
  const isIPadOS = window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1;
  const isIOS = /iphone|ipad|ipod/.test(ua) || isIPadOS;
  const isOtherBrowserOnIOS = /crios|fxios|edgios|opios/.test(ua);
  return { isIOS, isSafariIOS: isIOS && !isOtherBrowserOnIOS };
}

function readInstalledFlag(): boolean {
  try {
    return localStorage.getItem(INSTALLED_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeInstalledFlag(value: boolean) {
  try {
    if (value) {
      localStorage.setItem(INSTALLED_STORAGE_KEY, '1');
    } else {
      localStorage.removeItem(INSTALLED_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

const iosInfo = detectIOS();
const initialStandalone = detectStandalone();

let state: PWAState = {
  deferredPrompt: typeof window !== 'undefined' ? window.__deferredPWAPrompt ?? null : null,
  isStandalone: initialStandalone,
  isInstalled: initialStandalone || readInstalledFlag(),
  isIOS: iosInfo.isIOS,
  isSafariIOS: iosInfo.isSafariIOS,
  showSuccessModal: typeof window !== 'undefined' ? Boolean(window.__pwaJustInstalled) : false,
  showIOSGuide: false,
  bannerDismissed: false,
};

let successAlreadyShownInSession = false;
let initialized = false;
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

function setState(patch: Partial<PWAState>) {
  state = { ...state, ...patch };
  notify();
}

function markInstalledWithModal() {
  writeInstalledFlag(true);
  if (typeof window !== 'undefined') {
    window.__deferredPWAPrompt = null;
    window.__pwaJustInstalled = false;
  }
  const shouldShowModal = !successAlreadyShownInSession;
  successAlreadyShownInSession = true;
  setState({
    deferredPrompt: null,
    isInstalled: true,
    showIOSGuide: false,
    showSuccessModal: shouldShowModal ? true : state.showSuccessModal,
  });
}

function initGlobalListeners() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  if (window.__deferredPWAPrompt && !state.deferredPrompt) {
    writeInstalledFlag(false);
    setState({
      deferredPrompt: window.__deferredPWAPrompt,
      isInstalled: state.isStandalone,
    });
  }

  if (window.__pwaJustInstalled) {
    markInstalledWithModal();
  }

  const handleBeforeInstallPrompt = (e: Event) => {
    e.preventDefault();
    const promptEvent = e as BeforeInstallPromptEvent;
    window.__deferredPWAPrompt = promptEvent;
    // If browser offers install again, the app is not currently installed
    writeInstalledFlag(false);
    successAlreadyShownInSession = false;
    setState({
      deferredPrompt: promptEvent,
      isInstalled: state.isStandalone,
    });
  };

  const handlePromptReady = () => {
    if (window.__deferredPWAPrompt) {
      writeInstalledFlag(false);
      successAlreadyShownInSession = false;
      setState({
        deferredPrompt: window.__deferredPWAPrompt,
        isInstalled: state.isStandalone,
      });
    }
  };

  const handleAppInstalled = () => {
    markInstalledWithModal();
  };

  const displayModeQuery = window.matchMedia('(display-mode: standalone)');
  const handleDisplayModeChange = (e: MediaQueryListEvent) => {
    if (e.matches) {
      writeInstalledFlag(true);
      setState({
        isStandalone: true,
        isInstalled: true,
        deferredPrompt: null,
      });
    }
  };

  window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  window.addEventListener('pwa-prompt-ready', handlePromptReady);
  window.addEventListener('appinstalled', handleAppInstalled);
  window.addEventListener('pwa-app-installed', handleAppInstalled);
  if (typeof displayModeQuery.addEventListener === 'function') {
    displayModeQuery.addEventListener('change', handleDisplayModeChange);
  }
}

export async function triggerDirectPWAInstall(): Promise<boolean> {
  const promptEvent = state.deferredPrompt ?? (typeof window !== 'undefined' ? window.__deferredPWAPrompt ?? null : null);
  if (promptEvent) {
    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      if (outcome === 'accepted') {
        markInstalledWithModal();
        return true;
      }
      // Browser consumes prompt on dismiss/accept only once per event
      if (typeof window !== 'undefined') {
        window.__deferredPWAPrompt = null;
      }
      setState({ deferredPrompt: null });
      return false;
    } catch {
      return false;
    }
  }
  if (state.isIOS) {
    setState({ showIOSGuide: true });
  }
  return false;
}

export function openIOSInstallGuide() {
  setState({ showIOSGuide: true });
}

export function closeIOSInstallGuide() {
  setState({ showIOSGuide: false });
}

export function dismissInstallBanner() {
  setState({ bannerDismissed: true });
}

export function dismissInstallSuccessModal() {
  setState({ showSuccessModal: false });
}

export function usePWAInstall() {
  const [, setTick] = useState(0);

  useEffect(() => {
    initGlobalListeners();
    const onChange = () => setTick((n) => n + 1);
    listeners.add(onChange);
    // Sync immediately in case an event fired before subscribe
    onChange();
    return () => {
      listeners.delete(onChange);
    };
  }, []);

  return {
    isInstallable: Boolean(state.deferredPrompt),
    isStandalone: state.isStandalone,
    isInstalled: state.isInstalled,
    isIOS: state.isIOS,
    isSafariIOS: state.isSafariIOS,
    showSuccessModal: state.showSuccessModal,
    showIOSGuide: state.showIOSGuide,
    bannerDismissed: state.bannerDismissed,
    install: triggerDirectPWAInstall,
    openIOSGuide: openIOSInstallGuide,
    closeIOSGuide: closeIOSInstallGuide,
    dismissBanner: dismissInstallBanner,
    dismissSuccessModal: dismissInstallSuccessModal,
  };
}
