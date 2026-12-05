import React from "react";

const TOP_STRIP = [
  { text: "THINK DIFFERENT", accent: false },
  { text: "LEARN SMARTER", accent: true },
  { text: "DISCOVER MORE", accent: false },
  { text: "UNDERSTAND REASONING", accent: true },
];

const BOTTOM_STRIP = [
  { text: "DON'T TELL. TEACH.", accent: false },
  { text: "O(log n) CLARITY", accent: true },
  { text: "GUIDED DISCOVERY", accent: false },
  { text: "BINARY SEARCH MASTERY", accent: true },
];

export const InfiniteMarquee: React.FC = () => {
  return (
    <section
      aria-label="LearnMate AI Philosophy Ticker"
      className="relative z-10 overflow-hidden border-y border-white/10 bg-[#050505] select-none"
    >
      {/* Track 1: Moves Left */}
      <div className="border-b border-white/10 py-4 overflow-hidden">
        <div className="flex w-max animate-marquee-left-fast">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center shrink-0">
              {TOP_STRIP.map((item, idx) => (
                <div key={`${dup}-${idx}`} className="flex items-center shrink-0">
                  <span
                    className={`font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight px-6 whitespace-nowrap ${
                      item.accent ? "text-[#F5FF00]" : "text-white"
                    }`}
                  >
                    {item.text}
                  </span>
                  <span
                    aria-hidden="true"
                    className="font-mono text-lg text-[#FF6B2C] px-2"
                  >
                    —
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Track 2: Moves Right (Slower + Outlined) */}
      <div className="py-3.5 overflow-hidden bg-[#08080A]">
        <div className="flex w-max animate-marquee-right-slow">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center shrink-0">
              {BOTTOM_STRIP.map((item, idx) => (
                <div key={`${dup}-${idx}`} className="flex items-center shrink-0">
                  <span
                    className={`font-display text-2xl sm:text-4xl font-extrabold uppercase tracking-wider px-6 whitespace-nowrap ${
                      item.accent ? "text-[#F5FF00]" : "text-outline-white"
                    }`}
                  >
                    {item.text}
                  </span>
                  <span
                    aria-hidden="true"
                    className="font-mono text-base text-zinc-600 px-2"
                  >
                    /
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
