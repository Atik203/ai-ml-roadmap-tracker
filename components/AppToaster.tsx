"use client";

import { Toaster } from "sonner";
import { useTheme } from "@/lib/view-prefs";

/**
 * Bottom-right toast host. Theme follows the app's light/dark tokens; the
 * toast API can be called from any client component.
 */
export default function AppToaster() {
  const { theme, mounted } = useTheme();
  return (
    <Toaster
      position="bottom-right"
      theme={mounted ? theme : "light"}
      richColors
      closeButton
      duration={4200}
      visibleToasts={3}
      containerAriaLabel="Notifications"
      toastOptions={{ className: "font-sans" }}
    />
  );
}
