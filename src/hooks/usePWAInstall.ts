import { useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __deferredPWAPrompt?: BeforeInstallPromptEvent | null;
  }
}

const INSTALLED_STORAGE_KEY = 'mosaed_v2_pwa_installed';
const INSTALL_TIMEOUT_MS = 30000;

interface PWAState {
  deferredPrompt: BeforeInstallPromptEvent | null;
  isStandalone: boolean;
  isInstalled: boolean;
  isInstalling: boolean;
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
  isInstalling: false,
  isIOS: iosInfo.isIOS,
  isSafariIOS: iosInfo.isSafariIOS,
  // Never open the success modal before a verified real `appinstalled` event fires
  showSuccessModal: false,
  showIOSGuide: false,
  bannerDismissed: false,
};

let installRequestedInSession = false;
let hasUserInteracted = false;
let successShownInSession = false;
let installingTimer: number | null = null;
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

function clearInstallingTimer() {
  if (installingTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(installingTimer);
    installingTimer = null;
  }
}

function startInstallingTimeout() {
  clearInstallingTimer();
  if (typeof window === 'undefined') return;
  installingTimer = window.setTimeout(() => {
    installingTimer = null;
    // If browser never fired `appinstalled`, stop spinner WITHOUT showing a fake success modal
    if (state.isInstalling && !state.isInstalled) {
      installRequestedInSession = false;
      setState({ isInstalling: false });
    }
  }, INSTALL_TIMEOUT_MS);
}

function confirmRealInstallation() {
  clearInstallingTimer();
  writeInstalledFlag(true);
  if (typeof window !== 'undefined') {
    window.__deferredPWAPrompt = null;
  }

  // Show the confirmation modal only once after a real install triggered by user interaction
  const shouldShowModal =
    !successShownInSession &&
    !state.isStandalone &&
    (installRequestedInSession || hasUserInteracted);

  if (shouldShowModal) {
    successShownInSession = true;
  }
  installRequestedInSession = false;

  setState({
    deferredPrompt: null,
    isInstalling: false,
    isInstalled: true,
    showIOSGuide: false,
    showSuccessModal: shouldShowModal ? true : state.showSuccessModal,
  });
}

function initGlobalListeners() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const markInteracted = () => {
    hasUserInteracted = true;
  };
  window.addEventListener('pointerdown', markInteracted, { once: true, passive: true });
  window.addEventListener('keydown', markInteracted, { once: true, passive: true });

  // Clean up legacy key from earlier version that could prematurely flag install state
  try {
    localStorage.removeItem('mosaed_v1_pwa_installed');
  } catch {
    // ignore
  }

  if (window.__deferredPWAPrompt && !state.deferredPrompt) {
    writeInstalledFlag(false);
    setState({
      deferredPrompt: window.__deferredPWAPrompt,
      isInstalled: state.isStandalone,
      isInstalling: false,
      showSuccessModal: false,
    });
  }

  const handleBeforeInstallPrompt = (e: Event) => {
    e.preventDefault();
    const promptEvent = e as BeforeInstallPromptEvent;
    window.__deferredPWAPrompt = promptEvent;
    clearInstallingTimer();
    // If browser offers install again, the app is NOT currently installed
    writeInstalledFlag(false);
    installRequestedInSession = false;
    successShownInSession = false;
    setState({
      deferredPrompt: promptEvent,
      isInstalled: state.isStandalone,
      isInstalling: false,
      showSuccessModal: false,
    });
  };

  const handlePromptReady = () => {
    if (window.__deferredPWAPrompt) {
      clearInstallingTimer();
      writeInstalledFlag(false);
      installRequestedInSession = false;
      successShownInSession = false;
      setState({
        deferredPrompt: window.__deferredPWAPrompt,
        isInstalled: state.isStandalone,
        isInstalling: false,
        showSuccessModal: false,
      });
    }
  };

  const handleAppInstalled = () => {
    confirmRealInstallation();
  };

  const displayModeQuery = window.matchMedia('(display-mode: standalone)');
  const handleDisplayModeChange = (e: MediaQueryListEvent) => {
    if (e.matches) {
      clearInstallingTimer();
      writeInstalledFlag(true);
      setState({
        isStandalone: true,
        isInstalled: true,
        isInstalling: false,
        deferredPrompt: null,
        showSuccessModal: false,
      });
    }
  };

  window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  window.addEventListener('pwa-prompt-ready', handlePromptReady);
  window.addEventListener('appinstalled', handleAppInstalled);
  if (typeof displayModeQuery.addEventListener === 'function') {
    displayModeQuery.addEventListener('change', handleDisplayModeChange);
  }
}

export async function triggerDirectPWAInstall(): Promise<boolean> {
  hasUserInteracted = true;
  if (state.isInstalling || state.isInstalled || state.isStandalone) return false;

  const promptEvent =
    state.deferredPrompt ??
    (typeof window !== 'undefined' ? window.__deferredPWAPrompt ?? null : null);

  if (promptEvent) {
    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      if (typeof window !== 'undefined') {
        window.__deferredPWAPrompt = null;
      }

      if (outcome === 'accepted') {
        // If the real `appinstalled` event already fired first, preserve the confirmed state
        if (state.isInstalled) return true;
        // User confirmed in browser dialog, but actual WebAPK/shortcut installation takes time.
        // Wait for the browser's genuine `appinstalled` event before showing success!
        installRequestedInSession = true;
        setState({
          deferredPrompt: null,
          isInstalling: true,
          showSuccessModal: false,
        });
        startInstallingTimeout();
        return true;
      }

      // User dismissed or cancelled the dialog
      installRequestedInSession = false;
      setState({
        deferredPrompt: null,
        isInstalling: false,
        showSuccessModal: false,
      });
      return false;
    } catch {
      installRequestedInSession = false;
      setState({ isInstalling: false, showSuccessModal: false });
      return false;
    }
  }

  if (state.isIOS) {
    setState({ showIOSGuide: true });
  }
  return false;
}

export function openIOSInstallGuide() {
  hasUserInteracted = true;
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

// Register global listeners right away so no browser events are missed
if (typeof window !== 'undefined') {
  initGlobalListeners();
}

export function usePWAInstall() {
  const [, setTick] = useState(0);

  useEffect(() => {
    initGlobalListeners();
    const onChange = () => setTick((n) => n + 1);
    listeners.add(onChange);
    onChange();
    return () => {
      listeners.delete(onChange);
    };
  }, []);

  return {
    isInstallable: Boolean(state.deferredPrompt),
    isStandalone: state.isStandalone,
    isInstalled: state.isInstalled,
    isInstalling: state.isInstalling,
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
