import { ArrowDown, ArrowRight, KeyRound, Lock, Pause, Play, ShieldCheck, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { FLOW_STAGES } from '../data/cppProjectData';

export function LoginFlowVisualizer() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % FLOW_STAGES.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [isAutoPlaying]);

  const stage = FLOW_STAGES[activeIndex];

  return (
    <section id="how-it-works" className="border-t border-white/[0.08] py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-amber-400">
              02. Visual Walkthrough
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F4F5F7] sm:text-4xl [text-wrap:balance]">
              How Every Login Stays Safe in 4 Simple Steps
            </h2>
            <p className="mt-3 text-base leading-relaxed text-neutral-400">
              No guesswork or heavy jargon. Watch how our C++ module turns a simple password into a
              tamper-proof lock in a fraction of a second.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAutoPlaying((prev) => !prev)}
            className="inline-flex items-center gap-2 self-start rounded-lg border border-white/12 bg-[#11141C] px-4 py-2 text-sm font-medium text-neutral-200 transition-colors hover:border-amber-500/40 hover:text-white whitespace-nowrap shrink-0"
          >
            {isAutoPlaying ? (
              <>
                <Pause className="h-4 w-4 text-amber-400" />
                Pause Story
              </>
            ) : (
              <>
                <Play className="h-4 w-4 text-amber-400" />
                Auto-Play Story
              </>
            )}
          </button>
        </div>

        {/* Interactive Stage Selector Bar */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {FLOW_STAGES.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setIsAutoPlaying(false);
                  setActiveIndex(idx);
                }}
                className={`group relative overflow-hidden rounded-xl border p-4 text-left transition-all duration-200 ${
                  active
                    ? 'border-amber-400/70 bg-[#171C28] shadow-lg shadow-amber-500/10'
                    : 'border-white/[0.08] bg-[#0B0D12] hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-display text-sm font-semibold tabular-nums ${
                      active ? 'text-amber-400' : 'text-neutral-500'
                    }`}
                  >
                    Step {item.stepNumber}
                  </span>
                </div>
                <p className="mt-1.5 font-display text-base font-semibold text-[#F4F5F7]">
                  {item.shortLabel}
                </p>
                {active && (
                  <motion.div
                    layoutId="active-stage-bar"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-amber-400"
                    transition={{ duration: 0.25 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Cinematic Animated Stage Canvas */}
        <div className="mt-6 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0B0D12]">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left: Visual Interactive Pipeline Graphic */}
            <div className="relative flex min-h-[320px] flex-col items-center justify-center overflow-hidden border-b border-white/[0.08] bg-gradient-to-br from-[#131926] via-[#0B0E15] to-[#060709] p-8 lg:col-span-6 lg:border-b-0 lg:border-r">
              {/* Vivid radial spotlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-72 w-72 rounded-full bg-amber-500/20 blur-3xl transition-transform duration-700"
                style={{
                  transform: `translate(${(activeIndex - 1.5) * 35}px, 0px)`,
                }}
              />

              <motion.div
                key={stage.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 w-full max-w-md"
              >
                <div className="flex flex-col items-center gap-3">
                  <div className="w-full rounded-xl border border-white/15 bg-black/65 p-4 shadow-lg backdrop-blur-sm">
                    <div className="flex items-center justify-between text-xs text-neutral-300">
                      <span>Incoming Data</span>
                      <KeyRound className="h-4 w-4 text-amber-400" />
                    </div>
                    <p className="mt-1.5 font-mono text-sm font-medium text-white">
                      {stage.sampleInput}
                    </p>
                  </div>

                  <div className="flex flex-col items-center gap-1 text-amber-400">
                    <ArrowDown className="h-4 w-4" />
                    <span className="rounded-lg border border-amber-400/45 bg-amber-500/15 px-3.5 py-1.5 text-xs font-semibold text-amber-300 shadow-sm shadow-amber-500/15">
                      C++ {stage.shortLabel} Engine
                    </span>
                    <ArrowDown className="h-4 w-4" />
                  </div>

                  <div className="w-full rounded-xl border border-amber-400/45 bg-amber-500/12 p-4 shadow-lg shadow-amber-500/10">
                    <div className="flex items-center justify-between text-xs font-medium text-amber-300">
                      <span>Protected Result</span>
                      {activeIndex === 3 ? (
                        <Lock className="h-4 w-4 text-amber-400" />
                      ) : activeIndex === 1 ? (
                        <Sparkles className="h-4 w-4 text-amber-400" />
                      ) : (
                        <ShieldCheck className="h-4 w-4 text-emerald-400" />
                      )}
                    </div>
                    <p className="mt-1.5 font-mono text-sm font-medium text-white">
                      {stage.sampleOutput}
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Right: Clear Plain-English Narrative */}
            <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-6">
              <motion.div
                key={`${stage.id}-text`}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="text-xs font-medium text-amber-400">
                  Step {stage.stepNumber} of 04
                </p>
                <h3 className="mt-2 font-display text-2xl font-semibold text-[#F4F5F7] sm:text-3xl">
                  {stage.title}
                </h3>
                <p className="mt-4 text-base leading-relaxed text-neutral-300">
                  {stage.plainExplanation}
                </p>

                <div className="mt-6 rounded-xl border border-white/[0.08] bg-[#11141C] p-4">
                  <p className="text-xs font-medium text-neutral-400">Think of it like this</p>
                  <p className="mt-1 text-sm leading-relaxed text-neutral-200">{stage.analogy}</p>
                </div>
              </motion.div>

              <div className="mt-8 flex items-center justify-between border-t border-white/[0.08] pt-5">
                <span className="text-xs text-neutral-500">
                  Click any step above or test it live
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsAutoPlaying(false);
                    setActiveIndex((prev) => (prev + 1) % FLOW_STAGES.length);
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-400 transition-colors hover:text-amber-300"
                >
                  Next Step
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
