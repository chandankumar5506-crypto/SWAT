import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TopBar, type AppView } from "./components/TopBar.tsx";
import { VideoIntro } from "./components/VideoIntro.tsx";
import { AmbientField } from "./components/AmbientField.tsx";
import { CustomCursor } from "./components/CustomCursor.tsx";
import { LandingPage } from "./components/LandingPage.tsx";
import type { ClientRunState } from "./shared/binarySearchProblem.ts";

const ConceptDashboard = lazy(() =>
  import("./components/ConceptDashboard.tsx").then((m) => ({
    default: m.ConceptDashboard,
  }))
);
const PracticeStudio = lazy(() =>
  import("./components/PracticeStudio.tsx").then((m) => ({
    default: m.PracticeStudio,
  }))
);

gsap.registerPlugin(ScrollTrigger);

const INTRO_SESSION_KEY = "learnmate_intro_seen";

function RouteFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 text-zinc-300 font-mono text-xs tracking-widest uppercase"
    >
      LOADING WORKSPACE...
    </div>
  );
}

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== "1";
    } catch {
      return true;
    }
  });
  const [currentView, setCurrentView] = useState<AppView>("landing");
  const [runState, setRunState] = useState<ClientRunState | null>(null);
  const [isInitializingRun, setIsInitializingRun] = useState<boolean>(false);
  const [initError, setInitError] = useState<string | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  // Smooth scrolling via Lenis synced with GSAP ScrollTrigger (disabled on reduced motion)
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const startNewRun = useCallback(async () => {
    setIsInitializingRun(true);
    setInitError(null);
    try {
      const response = await fetch("/api/tutor/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = (await response.json().catch(() => null)) as
        | { runState?: ClientRunState; error?: string }
        | null;
      if (!response.ok || !data?.runState) {
        setInitError(data?.error ?? "Unable to initialize a new tutoring run.");
        return;
      }
      setRunState(data.runState);
    } catch {
      setInitError("Network error while connecting to the LearnMate AI backend.");
    } finally {
      setIsInitializingRun(false);
    }
  }, []);

  useEffect(() => {
    if (currentView === "tutor" && !runState && !isInitializingRun && !initError) {
      void startNewRun();
    }
  }, [currentView, runState, isInitializingRun, initError, startNewRun]);

  const scrollToTop = () => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: false });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleNavigate = (view: AppView) => {
    if (view === "about") {
      setCurrentView("landing");
      window.setTimeout(() => {
        const el = document.getElementById("about-experience");
        if (el && lenisRef.current) {
          lenisRef.current.scrollTo(el);
        } else {
          el?.scrollIntoView({ behavior: "smooth" });
        }
      }, 240);
      return;
    }
    setCurrentView(view);
    scrollToTop();
  };

  const handlePrimaryHeaderAction = () => {
    if (currentView === "tutor") {
      void startNewRun();
    } else if (currentView === "landing") {
      handleNavigate("learn");
    } else {
      handleNavigate("tutor");
    }
  };

  const primaryLabel =
    currentView === "tutor"
      ? "START NEW RUN"
      : currentView === "landing"
        ? "START LEARNING →"
        : "START PRACTICE →";

  const activeViewKey =
    currentView === "learn" || currentView === "practice" ? "dashboard" : currentView;

  return (
    <div className="relative min-h-screen bg-[#050505] text-white overflow-x-hidden">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:bg-[#F5FF00] focus:text-[#050505] focus:font-mono focus:text-xs focus:font-bold focus:uppercase"
      >
        Skip to main content
      </a>

      <AmbientField />
      <CustomCursor />
      {showIntro && (
        <VideoIntro
          onComplete={() => {
            try {
              window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
            } catch {
              // ignore storage failures in private browsing modes
            }
            setShowIntro(false);
          }}
        />
      )}

      <TopBar
        currentView={currentView}
        onNavigate={handleNavigate}
        onPrimaryAction={handlePrimaryHeaderAction}
        primaryActionLabel={primaryLabel}
      />

      <main id="main-content" tabIndex={-1} className="relative z-10 focus:outline-none">
        <AnimatePresence
          mode="wait"
          onExitComplete={() => {
            ScrollTrigger.refresh();
          }}
        >
          {currentView === "landing" && (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 12, scale: 0.985, clipPath: "inset(0 0 4% 0)" }}
              animate={{ opacity: 1, y: 0, scale: 1, clipPath: "inset(0 0 0% 0)" }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            >
              <LandingPage
                onStartLearning={() => handleNavigate("learn")}
                onNavigate={handleNavigate}
                onReplayIntro={() => setShowIntro(true)}
              />
            </motion.div>
          )}

          {(currentView === "learn" || currentView === "practice") && (
            <motion.div
              key={activeViewKey}
              initial={{ opacity: 0, y: 12, clipPath: "inset(0 0 4% 0)" }}
              animate={{ opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            >
              <Suspense fallback={<RouteFallback />}>
                <ConceptDashboard
                  mode={currentView}
                  onStartPractice={() => handleNavigate("tutor")}
                />
              </Suspense>
            </motion.div>
          )}

          {currentView === "tutor" && (
            <motion.div
              key="tutor"
              initial={{ opacity: 0, y: 12, clipPath: "inset(0 0 4% 0)" }}
              animate={{ opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            >
              <Suspense fallback={<RouteFallback />}>
                <PracticeStudio
                  runState={runState}
                  isInitializing={isInitializingRun}
                  initError={initError}
                  onStartNewRun={startNewRun}
                  onUpdateRunState={setRunState}
                />
              </Suspense>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
