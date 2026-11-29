"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Container } from "@/components/Container";
import { useScrollReady } from "./SmoothScroll";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const LINES: { text: string; hot?: boolean }[][] = [
  [
    { text: "Every" },
    { text: "number" },
    { text: "on" },
    { text: "a" },
    { text: "screen" },
    { text: "came" },
    { text: "from" },
    { text: "somewhere.", hot: true },
  ],
  [{ text: "I" }, { text: "like" }, { text: "knowing" }, { text: "where.", hot: true }],
];

/** A big statement whose words light up one by one as you scroll through it. */
export function Manifesto() {
  const root = useRef<HTMLElement>(null);
  const ready = useScrollReady();

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const words = gsap.utils.toArray<HTMLElement>(".manifesto__w", root.current);
        gsap.fromTo(
          words,
          { opacity: 0.14, yPercent: 30 },
          {
            opacity: 1,
            yPercent: 0,
            ease: "none",
            stagger: 0.12,
            scrollTrigger: { trigger: root.current, start: "top 75%", end: "bottom 55%", scrub: 0.6 },
          }
        );
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [ready], revertOnUpdate: true }
  );

  return (
    <section ref={root} className="relative bg-paper py-28 sm:py-40">
      <Container>
        <p className="flex items-center gap-4 font-mono text-[12px] font-semibold uppercase tracking-[0.24em] text-accent-strong">
          <span className="h-px w-10 bg-accent" />
          <span className="text-ink">What I care about</span>
        </p>
        <p className="mt-8 text-[clamp(2.4rem,7.4vw,6.4rem)] font-black uppercase leading-[0.95] tracking-tight text-ink">
          {LINES.map((line, i) => (
            <span key={i} className={`block ${i > 0 ? "mt-[0.35em]" : ""}`}>
              {line.map((w, j) => (
                <span key={j} className={`manifesto__w mr-[0.22em] inline-block ${w.hot ? "text-accent-strong" : ""}`}>
                  {w.text}
                </span>
              ))}
            </span>
          ))}
        </p>
        <p className="mt-10 max-w-xl text-[clamp(1rem,0.4vw+0.9rem,1.2rem)] leading-relaxed text-ink-muted">
          So I usually end up building both: the pipeline that makes the number, and the app that shows it.
        </p>
      </Container>
    </section>
  );
}
