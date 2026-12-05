import React, { useState } from "react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { MagneticButton } from "./MagneticButton.tsx";

export type AppView = "landing" | "learn" | "practice" | "tutor" | "about";

interface TopBarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onPrimaryAction: () => void;
  primaryActionLabel: string;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentView,
  onNavigate,
  onPrimaryAction,
  primaryActionLabel,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ id: AppView; label: string }> = [
    { id: "learn", label: "LEARN." },
    { id: "practice", label: "PRACTICE." },
    { id: "tutor", label: "AI TUTOR." },
    { id: "about", label: "ABOUT." },
  ];

  const handleNav = (view: AppView) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050505]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav("landing")}
          className="group flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5FF00] cursor-pointer"
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 26 26"
            fill="none"
            aria-hidden="true"
            className="shrink-0 transition-transform duration-200 group-hover:scale-105 group-hover:rotate-3"
          >
            <rect width="26" height="26" rx="3" fill="#F5FF00" />
            <path
              d="M6.5 17V9M13 19V7M19.5 14V12"
              stroke="#050505"
              strokeWidth="2.4"
              strokeLinecap="square"
            />
          </svg>
          <span className="font-display text-xl font-bold tracking-wider text-white uppercase whitespace-nowrap shrink-0">
            LEARNMATE AI
          </span>
        </button>

        {/* Zone 2: Animated Nav Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 font-mono text-xs tracking-widest"
        >
          {navItems.map((item) => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`group relative py-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5FF00] ${
                  isActive
                    ? "text-[#F5FF00] font-semibold"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <span className="inline-block transition-transform duration-150 group-hover:-translate-y-0.5">
                  {item.label}
                </span>
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#F5FF00]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Magnetic Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <MagneticButton
            type="button"
            strength={0.22}
            onClick={onPrimaryAction}
            className="px-4 py-2 font-mono text-xs font-bold tracking-wider uppercase bg-[#F5FF00] text-[#050505] hover:bg-[#e5ef00] rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5FF00]"
          >
            {primaryActionLabel}
          </MagneticButton>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center p-2 rounded-sm text-zinc-300 hover:bg-white/10 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Mobile Navigation"
            className="md:hidden overflow-hidden border-t border-white/10 bg-[#080809]"
          >
            <div className="px-4 py-3 flex flex-col gap-1">
              {navItems.map((item, idx) => {
                const isActive = currentView === item.id;
                return (
                  <motion.button
                    key={item.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`text-left px-3 py-2.5 font-mono text-xs tracking-widest transition-colors ${
                      isActive
                        ? "text-[#F5FF00] bg-white/5 font-semibold"
                        : "text-zinc-300 hover:bg-white/5"
                    }`}
                  >
                    {item.label}
                  </motion.button>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
