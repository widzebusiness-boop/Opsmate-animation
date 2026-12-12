'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollState, setRawProgress } from '@/lib/scrollState';

const Canvas3D = dynamic(() => import('./Canvas3D'), { ssr: false });

function useMedia(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [query]);
  return matches;
}

function supportsWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (c.getContext('webgl2') || c.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export default function OpsMateScroll() {
  const section = useRef<HTMLDivElement>(null);
  const mv = useMotionValue(0);
  const proxyRef = useRef<{ v: number } | null>(null);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const mobile = useMedia('(max-width: 860px)');

  useEffect(() => {
    setWebgl(supportsWebGL());
  }, []);

  useEffect(() => {
    if (!section.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const proxy = { v: 0 };
    proxyRef.current = proxy;
    const tween = gsap.to(proxy, {
      v: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: section.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.55,
        invalidateOnRefresh: true,
        onUpdate: (self) => setRawProgress(self.progress),
      },
    });    const refresh = () => ScrollTrigger.refresh();
    if (process.env.NODE_ENV !== 'production') {
      (window as unknown as { __scrollState?: typeof scrollState }).__scrollState = scrollState;
    }
    window.addEventListener('load', refresh);
    const t = window.setTimeout(refresh, 400);
    return () => {
      window.removeEventListener('load', refresh);
      window.clearTimeout(t);
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.killTweensOf(proxyRef.current);
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      mv.set(scrollState.p);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mv]);

  /* ---- text panel transforms ---- */
  const beforeOpacity = useTransform(mv, [0.002, 0.05, 0.33, 0.42], [0, 1, 1, 0]);
  const beforeY = useTransform(mv, [0.002, 0.1, 0.42], [26, 0, -18]);
  const afterOpacity = useTransform(mv, [0.665, 0.75, 0.985, 1], [0, 1, 1, 1]);
  const afterY = useTransform(mv, [0.665, 0.8, 1], [30, 0, 0]);
  const choiceOpacity = useTransform(mv, [0.36, 0.42, 0.5, 0.56], [0, 1, 1, 0]);
  const choiceScale = useTransform(mv, [0.36, 0.5], [0.92, 1]);
  const finalOpacity = useTransform(mv, [0.86, 0.93, 1], [0, 1, 1]);
  const finalY = useTransform(mv, [0.86, 0.96], [24, 0]);
  const hintOpacity = useTransform(mv, [0, 0.02, 0.06], [1, 1, 0]);
  const railScale = useTransform(mv, [0, 1], [0, 1]);
  const glowOpacity = useTransform(mv, [0.5, 0.58, 0.72], [0, 0.85, 0]);

  const panelBase = 'pointer-events-none absolute z-20 max-w-[460px]';

  return (
    <div ref={section} className="relative h-[760vh] w-full bg-[#04050c]">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* background wash */}
        <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_25%_45%,rgba(76,29,149,0.35),transparent_60%),radial-gradient(ellipse_at_80%_70%,rgba(14,116,144,0.22),transparent_55%)]" />
        <motion.div
          className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_50%_50%,rgba(167,139,250,0.45),transparent_55%)]"
          style={{ opacity: glowOpacity }}
        />

        {/* 3D scene */}
        {webgl !== false && (
          <div className="absolute inset-0 z-10">
            <Canvas3D reduced={reduced} mobile={mobile} />
          </div>
        )}

        {!webgl && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-6 bg-gradient-to-b from-[#0a0620] via-[#080a1a] to-[#04050c] px-8 text-center">
            <p className="text-xs tracking-[0.4em] text-violet-300">BEFORE OPSMATE</p>
            <h2 className="text-3xl font-semibold text-white md:text-5xl">Everything depends on you.</h2>
            <p className="max-w-lg text-sm text-slate-400 md:text-base">
              Messages, leads, payments, stock and appointments — all waiting on one person.
            </p>
            <p className="text-xs tracking-[0.4em] text-cyan-300">WITH OPSMATE</p>
            <h2 className="text-3xl font-semibold text-white md:text-5xl">
              Your AI Business Manager keeps everything moving.
            </h2>
            <p className="max-w-lg text-sm text-slate-400 md:text-base">
              Operations organised, repetitive work automated and important opportunities never lost in
              the chaos.
            </p>
            <p className="mt-4 text-lg font-semibold text-violet-200">
              More Control. Less Stress. More Time to Grow.
            </p>
          </div>
        )}

        {/* mobile readability scrim */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[15] h-[58%] bg-gradient-to-t from-[#04050c] via-[#04050c]/85 to-transparent md:hidden" />

        {/* BEFORE OPSMATE copy */}
        {webgl !== false && (
          <>
            <motion.div
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[46%] bg-[linear-gradient(to_left,rgba(4,5,12,0.92),rgba(4,5,12,0.55)_45%,transparent)]"
          style={{ opacity: beforeOpacity }}
        />
        <motion.div
          className={`${panelBase} right-[5vw] top-1/2 -translate-y-1/2 text-right ${
            mobile ? 'left-5 right-5 bottom-[6vh] top-auto w-auto translate-y-0 text-center' : ''
          }`}
          style={{ opacity: beforeOpacity, y: beforeY }}
        >
          <p className="mb-4 text-[11px] font-semibold tracking-[0.45em] text-rose-300/90">
            BEFORE OPSMATE
          </p>
          <h2 className="text-4xl font-semibold leading-[1.05] text-white md:text-5xl">
            Everything depends on you.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-300/85 md:text-lg">
            Messages, leads, payments, stock and appointments — all waiting on one person.
          </p>
        </motion.div>

        {/* THE MOMENT OF CHOICE */}
        <motion.div
          className="pointer-events-none absolute inset-x-0 bottom-[12vh] z-20 flex flex-col items-center text-center"
          style={{ opacity: choiceOpacity, scale: choiceScale }}
        >
          <p className="text-[11px] font-semibold tracking-[0.45em] text-violet-300/90">
            THE MOMENT OF CHOICE
          </p>
          <p className="mt-3 max-w-md text-sm text-slate-200/80 md:text-base">
            One tap activates the OpsMate AI Business Manager.
          </p>
        </motion.div>

        {/* WITH OPSMATE copy */}
        <motion.div
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[42%] bg-[linear-gradient(to_right,rgba(4,5,12,0.94),rgba(4,5,12,0.6)_45%,transparent)]"
          style={{ opacity: afterOpacity }}
        />
        <motion.div
          className={`${panelBase} left-[5vw] top-1/2 -translate-y-1/2 ${
            mobile ? 'inset-x-5 bottom-[6vh] top-auto w-auto translate-y-0 text-center' : ''
          }`}
          style={{ opacity: afterOpacity, y: afterY }}
        >
          <p className="mb-4 text-[11px] font-semibold tracking-[0.45em] text-emerald-300/90">
            WITH OPSMATE
          </p>
          <h2 className="text-4xl font-semibold leading-[1.05] text-white md:text-[2.7rem]">
            Your AI Business Manager keeps everything moving.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-300/85 md:text-lg">
            Your business operations organised, repetitive work automated and important opportunities
            never lost in the chaos.
          </p>
          <motion.p
            className="mt-8 text-xl font-semibold text-violet-200 md:text-2xl"
            style={{ opacity: finalOpacity, y: finalY }}
          >
            More Control. Less Stress. More Time to Grow.
          </motion.p>
            </motion.div>
          </>
        )}

        {/* scroll hint */}
        <motion.div
          className="pointer-events-none absolute bottom-7 left-1/2 z-30 -translate-x-1/2 text-center"
          style={{ opacity: hintOpacity }}
        >
          <p className="text-[10px] tracking-[0.4em] text-slate-400/70">SCROLL TO BEGIN</p>
          <div className="mx-auto mt-3 h-10 w-px overflow-hidden bg-white/10">
            <div className="h-4 w-px animate-pulse bg-violet-300/80" />
          </div>
        </motion.div>

        {/* progress rail */}
        <div className="pointer-events-none absolute right-[2vw] top-1/2 z-30 hidden h-[38vh] w-px -translate-y-1/2 bg-white/10 md:block">
          <motion.div
            className="absolute left-0 top-0 h-full w-px origin-top bg-gradient-to-b from-violet-400 via-cyan-300 to-emerald-300"
            style={{ scaleY: railScale }}
          />
        </div>
      </div>
    </div>
  );
}
