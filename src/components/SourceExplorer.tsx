import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { CPP_SOURCE_FILES } from '../data/cppProjectData';

export function SourceExplorer() {
  const [selectedId, setSelectedId] = useState(CPP_SOURCE_FILES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeFile =
    CPP_SOURCE_FILES.find((file) => file.id === selectedId) ?? CPP_SOURCE_FILES[0];
  const lines = activeFile.code.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.code);
      setCopiedId(activeFile.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <section id="source-code" className="border-t border-white/[0.08] py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-amber-400">
            04. Clean C++ Source Code
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F4F5F7] sm:text-4xl [text-wrap:balance]">
            Simple, Well-Organized C++ Building Blocks
          </h2>
          <p className="mt-3 text-base leading-relaxed text-neutral-400">
            Every job is separated into its own clean file—making the code easy to read, grade, and
            plug into any C++ application.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="C++ source files"
          className="mb-6 flex flex-wrap gap-2 border-b border-white/[0.08] pb-4"
        >
          {CPP_SOURCE_FILES.map((file) => {
            const isActive = file.id === activeFile.id;
            return (
              <button
                key={file.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedId(file.id)}
                className={`rounded-lg px-4 py-2 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-amber-500 text-neutral-950'
                    : 'border border-white/10 bg-[#0B0D12] text-neutral-300 hover:border-white/25 hover:text-white'
                }`}
              >
                {file.filename}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0D12] lg:col-span-7">
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#11141C] px-5 py-3">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-medium text-[#F4F5F7]">
                  src/{activeFile.filename}
                </span>
                <span className="text-xs text-neutral-500">·</span>
                <span className="text-xs text-neutral-400 tabular-nums">{lines.length} lines</span>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#0B0D12] px-3 py-1.5 text-xs font-medium text-neutral-300 transition-colors hover:border-white/25 hover:text-white whitespace-nowrap shrink-0"
              >
                {copiedId === activeFile.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Code
                  </>
                )}
              </button>
            </div>

            <div className="overflow-x-auto p-5">
              <pre className="font-mono text-xs leading-6 text-neutral-200 sm:text-[13px]">
                <code>
                  {lines.map((line, index) => (
                    <div key={`${activeFile.id}-${index}`} className="flex">
                      <span className="mr-5 w-7 select-none text-right tabular-nums text-neutral-600">
                        {index + 1}
                      </span>
                      <span className="whitespace-pre">{line || ' '}</span>
                    </div>
                  ))}
                </code>
              </pre>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B0D12] p-6 sm:p-8 lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-amber-400">What This File Does</p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-[#F4F5F7]">
                {activeFile.role}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300">
                {activeFile.plainSummary}
              </p>

              <div className="mt-6 border-t border-white/[0.08] pt-5">
                <h4 className="text-xs font-medium text-neutral-400">Highlights</h4>
                <ul className="mt-3 space-y-3">
                  {activeFile.keyPoints.map((item) => (
                    <li key={item} className="text-sm leading-relaxed text-neutral-300">
                      <span className="mr-2 text-amber-400">·</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 border-t border-white/[0.08] pt-4 text-xs text-neutral-500">
              Built with standard C++17 and OpenSSL cryptographic libraries
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
