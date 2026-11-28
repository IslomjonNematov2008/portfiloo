import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { DEVELOPER_PROFILE } from '../data/projects';

export function NotFoundPage() {
  return (
    <main className="relative z-10 flex min-h-screen flex-col items-center justify-center bg-[#040711] px-6 text-center">
      <div className="space-panel-elevated max-w-lg rounded-3xl p-8 sm:p-12">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-cyan-400/40 bg-cyan-500/15 text-cyan-300">
          <Compass className="h-8 w-8" />
        </div>
        <p className="font-mono text-xs tracking-[0.22em] text-cyan-300 uppercase">
          Sector Coordinates Unknown
        </p>
        <h1 className="mt-3 font-display text-6xl font-bold tracking-wider text-white">
          404
        </h1>
        <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-300">
          The cosmic sector you requested does not exist in {DEVELOPER_PROFILE.fullName}&apos;s
          galaxy map. Return to home orbit to explore the seven project planets.
        </p>
        <div className="mt-8 flex justify-center">
          <Link
            to="/"
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-cyan-300/70 bg-cyan-400/20 px-6 py-3 font-display text-xs font-semibold tracking-[0.12em] text-cyan-50 transition-all hover:bg-cyan-400/30 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 text-cyan-300" />
            RETURN TO HOME ORBIT
          </Link>
        </div>
      </div>
    </main>
  );
}
