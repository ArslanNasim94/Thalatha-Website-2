"use client";

/**
 * Shell
 * ─────
 * Wraps the page content and toggles the `data-booting` attribute when the
 * loader broadcasts `boot:complete`. Sections can read this attribute (or
 * the `boot:complete` event) to time their arrival.
 */

import { useEffect, useRef } from "react";

export function Shell({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const onBoot = () => {
      node.dataset.booting = "false";
    };
    window.addEventListener("boot:complete", onBoot);
    return () => window.removeEventListener("boot:complete", onBoot);
  }, []);

  return (
    <div ref={ref} className="shell" data-booting="true">
      {children}
    </div>
  );
}
