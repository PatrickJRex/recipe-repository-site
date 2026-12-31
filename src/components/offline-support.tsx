"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Registers the service worker and has it keep each page that gets opened. */
export function OfflineSupport() {
  const pathname = usePathname();

  useEffect(() => {
    // Browsers only offer service workers over HTTPS or on localhost.
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker
      .register("/sw.js")
      .then(() => navigator.serviceWorker.ready)
      .then(({ active }) => {
        const assets = performance
          .getEntriesByType("resource")
          .map(({ name }) => name)
          .filter((name) =>
            name.startsWith(`${window.location.origin}/_next/static/`),
          );
        active?.postMessage({ type: "save-page", path: pathname, assets });
      })
      .catch((error) => console.error("Offline copies are off.", error));
  }, [pathname]);

  return null;
}
