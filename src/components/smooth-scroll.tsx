"use client";

import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";

/** Scroll fin pe tot site-ul (Lenis). Scroll-ul rămâne nativ, deci useScroll din Motion merge normal. */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis root options={{ lerp: 0.1, smoothWheel: true }}>
      {children}
    </ReactLenis>
  );
}
