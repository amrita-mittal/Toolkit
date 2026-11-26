import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { CinematicCanvas } from './components/CinematicCanvas';
import { CinematicGallery } from './components/CinematicGallery';
import { DailyToolkit } from './components/DailyToolkit';
import { Header } from './components/Header';
import { LoginFlowVisualizer } from './components/LoginFlowVisualizer';
import { SourceExplorer } from './components/SourceExplorer';
import { COMPARISON_ROWS, HERO_IMAGE_PATH } from './data/cppProjectData';

const HERO_HIGHLIGHTS = [
  {
    value: 'Password Tool',
    label: 'Generate & Check Strength',
    context: 'Create uncrackable passwords daily',
  },
  {
    value: 'Local Vault',
    label: 'Save & Verify Accounts',
    context: 'Stored privately in your browser',
  },
  {
    value: 'C++ Export',
    label: 'Download Custom Config',
    context: 'Ready-to-compile C++17 headers',
  },
  {
    value: 'Audit Log',
    label: 'Track Every Login Event',
    context: 'Searchable history & CSV backup',
  },
];

export default function App() {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <div className="min-h-screen bg-[#060709] text-[#F4F5F7]">
      <Header />

      <main>
        {/* Full-Bleed Cinematic Hero Section */}
        <section id="overview" className="relative overflow-hidden py-16 sm:py-22 lg:py-26">
          {!heroImgFailed && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <img
                src={HERO_IMAGE_PATH}
                alt=""
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full scale-105 object-cover opacity-40 brightness-110"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#060709]/80 via-[#060709]/55 to-[#060709]" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#060709] via-[#060709]/75 to-transparent" />
            </div>
          )}

          <CinematicCanvas />

          <div className="relative z-10 mx-auto max-w-[1200px] px-6">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col justify-center lg:col-span-7"
              >
                <p className="text-xs font-medium tracking-wide text-amber-400">
                  Daily Security Utility <span aria-hidden="true" className="mx-1.5 text-neutral-600">·</span>{' '}
                  Local Password Vault <span aria-hidden="true" className="mx-1.5 text-neutral-600">·</span>{' '}
                  C++ Authentication Engine
                </p>

                <h1
                  className="mt-4 font-display font-semibold tracking-tight text-[#F4F5F7] [text-wrap:balance]"
                  style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)', lineHeight: 1.08 }}
                >
                  Development of a Secure User Authentication and Login Module Using C++
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-300">
                  Built for everyday practical use—not just a static presentation. Generate strong
                  passwords, manage salted logins in a private local vault, track login history, and
                  download ready-to-compile C++ authentication headers.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <a
                    href="#toolkit"
                    className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-3 text-sm font-semibold text-neutral-950 transition-colors duration-150 hover:bg-amber-400 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                  >
                    Open Daily Toolkit
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <a
                    href="#how-it-works"
                    className="text-sm font-medium text-neutral-200 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-amber-400 whitespace-nowrap shrink-0"
                  >
                    See How It Works
                  </a>
                </div>
              </motion.div>

              {/* Open viewport spacer so the CinematicCanvas animation remains unobstructed */}
              <div aria-hidden="true" className="hidden min-h-[340px] lg:block lg:col-span-5" />
            </div>

            {/* Full-Width 4-Column Daily Capabilities Strip */}
            <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/[0.1] bg-white/[0.08] sm:grid-cols-2 lg:grid-cols-4">
              {HERO_HIGHLIGHTS.map((item) => (
                <a
                  key={item.label}
                  href="#toolkit"
                  className="bg-[#0B0D12]/95 p-6 backdrop-blur-sm transition-colors hover:bg-[#111520]"
                >
                  <p className="font-display text-xl font-semibold text-amber-400">{item.value}</p>
                  <p className="mt-1.5 text-sm font-semibold text-[#F4F5F7]">{item.label}</p>
                  <p className="mt-1 text-xs text-neutral-400">{item.context}</p>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Subtle Marquee Section Divider */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-y border-white/[0.06] bg-[#090B10] py-3"
        >
          <div className="animate-marquee text-xs font-medium tracking-wide text-neutral-500">
            <span className="px-6">
              Daily Password Generator · Local Salted Account Vault · Exportable C++17 Config
              Headers · Searchable Login Audit Log · Instant Strength Checkup ·
            </span>
            <span className="px-6">
              Daily Password Generator · Local Salted Account Vault · Exportable C++17 Config
              Headers · Searchable Login Audit Log · Instant Strength Checkup ·
            </span>
          </div>
        </div>

        {/* Core Practical Workspace: Daily Security Toolkit */}
        <DailyToolkit />

        {/* Visual 4-Step Story Walkthrough */}
        <LoginFlowVisualizer />

        {/* Cinematic Visual Security Gallery */}
        <CinematicGallery />

        {/* Clean C++ Source Code Explorer */}
        <SourceExplorer />

        {/* Plain-English Comparison Table */}
        <section id="comparison" className="border-t border-white/[0.08] py-20 lg:py-24">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="mb-10 max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-amber-400">
                05. Why It Matters
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F4F5F7] sm:text-4xl [text-wrap:balance]">
                Basic Login vs. Our Secure C++ Module
              </h2>
              <p className="mt-3 text-base leading-relaxed text-neutral-400">
                Here is a side-by-side look at why typical beginner login programs are risky—and
                how this C++ project fixes every single weak spot.
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0D12]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-white/[0.08] bg-[#11141C] text-xs font-medium text-neutral-400">
                      <th className="px-6 py-4">Security Area</th>
                      <th className="px-6 py-4">Basic Login Program</th>
                      <th className="px-6 py-4 text-amber-400">Our C++ Module</th>
                      <th className="px-6 py-4">Real-World Benefit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] text-sm">
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.topic} className="transition-colors hover:bg-white/[0.02]">
                        <td className="px-6 py-5 font-medium text-[#F4F5F7]">{row.topic}</td>
                        <td className="px-6 py-5 text-neutral-400">{row.basicLogin}</td>
                        <td className="px-6 py-5 text-neutral-100">
                          <span className="inline-flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                            <span>{row.ourModule}</span>
                          </span>
                        </td>
                        <td className="px-6 py-5 text-neutral-300">{row.benefit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-white/[0.08] bg-[#060709] py-12">
        <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-6 px-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-base font-semibold text-[#F4F5F7]">SecureAuth++</p>
            <p className="mt-1 text-xs text-neutral-500">
              Development of a Secure User Authentication and Login Module Using C++
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-neutral-400">
            <a href="#overview" className="transition-colors hover:text-white">
              Home
            </a>
            <a href="#toolkit" className="transition-colors hover:text-white">
              Daily Toolkit
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-white">
              How It Works
            </a>
            <a href="#architecture" className="transition-colors hover:text-white">
              Visuals
            </a>
            <a href="#source-code" className="transition-colors hover:text-white">
              C++ Source
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
