/** Window event used by sidebar/mobile triggers to open the command palette. */
export const PALETTE_EVENT = "roadmap:open-palette";

export function openPalette(): void {
  try {
    window.dispatchEvent(new Event(PALETTE_EVENT));
  } catch {
    /* non-DOM environment */
  }
}
