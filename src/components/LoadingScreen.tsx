import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface LoadingScreenProps {
  engineReady: boolean;
  onComplete: () => void;
}

export function LoadingScreen({ engineReady, onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const minDuration = 1250;

    let rafId = 0;
    const step = (now: number) => {
      const elapsed = now - start;
      const timeProgress = Math.min(92, (elapsed / minDuration) * 92);
      const next = engineReady
        ? Math.min(100, timeProgress + ((elapsed - minDuration * 0.4) / 500) * 20)
        : timeProgress;

      setProgress((prev) => Math.max(prev, Math.round(Math.min(100, next))));

      if (engineReady && elapsed >= minDuration) {
        setProgress(100);
        setExiting(true);
        window.setTimeout(onComplete, 480);
        return;
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [engineReady, onComplete]);

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.div
          key="universe-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#040711] px-6 text-center"
          role="status"
          aria-live="polite"
        >
          {/* Subtle radial orbital rings */}
          <div className="relative mb-10 flex h-32 w-32 items-center justify-center">
            <div className="absolute inset-0 rounded-full border border-cyan-500/20" />
            <div
              className="absolute inset-3 rounded-full border border-cyan-400/40 border-t-transparent animate-spin"
              style={{ animationDuration: '2.4s' }}
            />
            <div
              className="absolute inset-7 rounded-full border border-sky-400/30 border-b-transparent animate-spin"
              style={{ animationDuration: '1.6s', animationDirection: 'reverse' }}
            />
            <span className="font-mono text-sm font-semibold tabular-nums text-cyan-300">
              {progress}%
            </span>
          </div>

          <h1 className="font-display text-xl sm:text-2xl font-semibold tracking-[0.18em] text-cyan-300">
            INITIALIZING ISLOMJON UNIVERSE...
          </h1>

          <p className="mt-3 text-xs sm:text-sm text-slate-400">
            Calibrating planetary orbits, textures &amp; deep-space viewport
          </p>

          <div className="mt-7 h-1 w-full max-w-xs overflow-hidden rounded-full bg-slate-800/90">
            <div
              className="h-full bg-cyan-400 transition-all duration-150 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
