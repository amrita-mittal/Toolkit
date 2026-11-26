import { Maximize2, Shield, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { VISUAL_SHOWCASE_ITEMS, VisualShowcaseItem } from '../data/cppProjectData';

export function CinematicGallery() {
  const [selectedItem, setSelectedItem] = useState<VisualShowcaseItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!selectedItem) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedItem(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedItem]);

  return (
    <section id="architecture" className="border-t border-white/[0.08] py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-amber-400">
              03. Visual Security Gallery
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F4F5F7] sm:text-4xl [text-wrap:balance]">
              Four Layers Protecting Every User Account
            </h2>
            <p className="mt-3 text-base leading-relaxed text-neutral-400">
              Click any visual frame to inspect it full-screen and see how each defense layer works.
            </p>
          </div>
          <span className="text-xs text-neutral-400">Click any frame to enlarge</span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {VISUAL_SHOWCASE_ITEMS.map((item) => {
            const hasFailed = failedImages[item.id];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedItem(item)}
                className={`group relative overflow-hidden rounded-2xl border border-white/[0.14] bg-[#0B0D12] text-left shadow-xl shadow-black/50 transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-400/60 hover:shadow-amber-500/10 focus-visible:outline-2 focus-visible:outline-amber-400 ${item.aspectClass}`}
              >
                <div className="relative h-full min-h-[290px] w-full overflow-hidden">
                  {!hasFailed ? (
                    <img
                      src={item.imageSrc}
                      alt={item.alt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [item.id]: true,
                        }))
                      }
                      className="h-full w-full object-cover brightness-110 contrast-105 transition-transform duration-500 group-hover:scale-[1.05]"
                    />
                  ) : (
                    <div className="flex h-full min-h-[290px] w-full flex-col items-center justify-center bg-gradient-to-br from-[#131722] to-[#080A0F] p-6 text-center">
                      <Shield className="h-8 w-8 text-amber-500/70" />
                      <span className="mt-3 font-display text-sm font-medium text-neutral-300">
                        {item.title}
                      </span>
                    </div>
                  )}

                  {/* Lighter top/mid scrim so artwork stays crisp and luminous while bottom caption remains readable */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />

                  <div className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/25 bg-black/60 text-white backdrop-blur-sm transition-colors duration-200 group-hover:border-amber-400 group-hover:bg-amber-500 group-hover:text-neutral-950">
                    <Maximize2 className="h-4 w-4" />
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <p className="text-xs font-medium text-amber-400">{item.metadata}</p>
                    <h3 className="mt-1 font-display text-xl font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-neutral-200">{item.caption}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md sm:p-8"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-[#0B0D12]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close lightbox"
              onClick={() => setSelectedItem(null)}
              className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-black/75 text-white transition-colors hover:bg-amber-500 hover:text-neutral-950"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="max-h-[68vh] w-full overflow-hidden bg-black">
              <img
                src={selectedItem.imageSrc}
                alt={selectedItem.alt}
                referrerPolicy="no-referrer"
                className="h-full max-h-[68vh] w-full object-contain"
              />
            </div>

            <div className="border-t border-white/[0.08] p-6">
              <p className="text-xs font-medium text-amber-400">{selectedItem.metadata}</p>
              <h4 className="mt-1 font-display text-xl font-semibold text-white">
                {selectedItem.title}
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                {selectedItem.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
