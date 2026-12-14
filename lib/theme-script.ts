import { STORAGE_KEYS } from "./storage-keys";

/**
 * Inline pre-hydration script so the stored (or system) theme is applied to
 * <html data-theme> before first paint — no light flash for dark-theme users.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var k=${JSON.stringify(
  STORAGE_KEYS.theme,
)};var s=localStorage.getItem(k);var t=s==="dark"||s==="light"?s:(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="light";}})();`;
