"use client";

import { motion, useScroll, useTransform } from "framer-motion";

/**
 * Fixed top scroll indicator — width follows document scroll progress.
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();

  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <motion.div
      aria-hidden
      style={{
        scaleX,
        transformOrigin: "left center",
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: 2,
        zIndex: 200,
        background:
          "linear-gradient(90deg, #5B3FBF, #8B5CF6, #E8C97A)",
        pointerEvents: "none",
      }}
    />
  );
}
