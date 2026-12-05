"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type RevealAnimation =
  | "NONE"
  | "FADE"
  | "FADE_UP"
  | "SLIDE"
  | "CLIP_REVEAL"
  | "SCALE"
  | "PARALLAX";

// Classes applied while the element is still hidden (armed but not intersected).
const HIDDEN: Record<RevealAnimation, string> = {
  NONE: "",
  FADE: "opacity-0",
  FADE_UP: "opacity-0 translate-y-8",
  SLIDE: "opacity-0 translate-x-10",
  CLIP_REVEAL: "opacity-0 [clip-path:inset(0_0_18%_0)]",
  SCALE: "opacity-0 scale-[0.96]",
  PARALLAX: "opacity-0 translate-y-16",
};

const DURATION: Record<RevealAnimation, string> = {
  NONE: "",
  FADE: "duration-[var(--duration-slow)]",
  FADE_UP: "duration-[var(--duration-slow)]",
  SLIDE: "duration-[var(--duration-slow)]",
  CLIP_REVEAL: "duration-[900ms]",
  SCALE: "duration-[var(--duration-slow)]",
  PARALLAX: "duration-[1100ms]",
};

/**
 * Scroll-reveal wrapper. Content renders fully visible on the server and before
 * hydration; the enter animation (per `animation`) is armed only after mount and
 * only when motion is allowed. Never permanently hides content.
 */
export function RevealSection({
  children,
  className = "",
  animation = "FADE_UP",
}: {
  children: ReactNode;
  className?: string;
  animation?: RevealAnimation;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || animation === "NONE") return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce || typeof IntersectionObserver === "undefined") return;

    setArmed(true);
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            obs.disconnect();
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [animation]);

  const hidden = armed && !visible;

  return (
    <div
      ref={ref}
      className={`transition-all ease-[var(--ease-premium)] ${DURATION[animation]} ${
        hidden ? HIDDEN[animation] : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
