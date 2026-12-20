"use client";

import { MotionConfig } from "motion/react";

/** Respectă setarea „reduce motion” a sistemului pentru toate animațiile. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
