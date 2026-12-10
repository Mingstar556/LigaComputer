"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export function SplashIntro() {
  const [done, setDone] = useState(false);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const logoRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setDone(true);
      return;
    }

    const overlay = overlayRef.current;
    const logo = logoRef.current;
    const text = textRef.current;
    if (!overlay || !logo || !text) return;

    const tl = gsap.timeline({
      onComplete: () => setDone(true),
    });

    tl.fromTo(
      logo,
      {
        opacity: 0,
        scale: 0.68,
        borderRadius: "9999px",
        filter: "blur(14px)",
      },
      {
        opacity: 1,
        scale: 1,
        borderRadius: "24px",
        filter: "blur(0px)",
        duration: 0.65,
        ease: "power3.out",
      },
    )
      .fromTo(
        text,
        {
          opacity: 0,
          y: 16,
          filter: "blur(8px)",
        },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.45,
          ease: "power3.out",
        },
        "-=0.15",
      )
      .to(
        overlay,
        {
          yPercent: 100,
          duration: 0.55,
          ease: "power3.inOut",
        },
        "+=0.2",
      );

    return () => {
      tl.kill();
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 px-6"
      style={{ backgroundColor: "var(--bg)", color: "var(--ink)" }}
    >
      <div
        ref={logoRef}
        className="w-24 h-24 sm:w-28 sm:h-28 p-1.5 overflow-hidden"
        style={{
          background: "var(--accent-bg)",
          boxShadow: "var(--shadow-float)",
          borderRadius: "24px",
        }}
      >
        <img
          src="/images/liga-logo.jpg"
          alt="Liga computer"
          className="w-full h-full object-cover rounded-[18px] bg-white"
        />
      </div>

      <div ref={textRef} className="text-center space-y-1">
        <div className="text-2xl sm:text-3xl font-black tracking-tight accent-gradient-text">
          Liga computer
        </div>
        <div
          className="text-xs font-semibold tracking-wide"
          style={{ color: "var(--ink-muted)" }}
        >
          Hardware · Workstations · Cambodia
        </div>
      </div>
    </div>
  );
}
