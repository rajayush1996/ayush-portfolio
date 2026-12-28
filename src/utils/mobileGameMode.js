/* Mobile fullscreen + landscape orientation lock helpers (graceful fallback on iOS Safari) */

export const isTouchOrMobile = () => {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(pointer: coarse)").matches ||
    navigator.maxTouchPoints > 0 ||
    window.innerWidth < 1024
  );
};

export const isPortraitPhone = () => {
  if (typeof window === "undefined") return false;
  return window.innerHeight > window.innerWidth && window.innerWidth < 900;
};

/* Must be called inside a user gesture (click/tap) */
export const enterGameFullscreen = async (el) => {
  try {
    if (el?.requestFullscreen && !document.fullscreenElement) {
      await el.requestFullscreen({ navigationUI: "hide" });
    } else if (el?.webkitRequestFullscreen && !document.webkitFullscreenElement) {
      await el.webkitRequestFullscreen();
    }
  } catch {
    /* iOS Safari or blocked fullscreen — continue gracefully */
  }

  try {
    if (screen?.orientation?.lock) {
      await screen.orientation.lock("landscape");
    }
  } catch {
    /* iOS Safari does not support orientation.lock — rotate prompt handles it */
  }
};

export const exitGameFullscreen = async () => {
  try {
    if (screen?.orientation?.unlock) {
      screen.orientation.unlock();
    }
  } catch {
    /* ignore */
  }

  try {
    if (document.fullscreenElement && document.exitFullscreen) {
      await document.exitFullscreen();
    } else if (document.webkitFullscreenElement && document.webkitExitFullscreen) {
      await document.webkitExitFullscreen();
    }
  } catch {
    /* ignore */
  }
};

export const isCurrentlyFullscreen = () =>
  Boolean(document.fullscreenElement || document.webkitFullscreenElement);
