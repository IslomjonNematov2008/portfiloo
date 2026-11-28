import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ExternalLink, RotateCcw } from 'lucide-react';
import { PROJECT_PLANETS, ProjectPlanet } from '../data/projects';
import { PlanetEmblem } from './PlanetEmblem';
import { spaceAudio } from '../utils/audioEngine';

interface PlanetExhibitionModalProps {
  planet: ProjectPlanet | null;
  onBackToGalaxy: () => void;
  onSelectPlanet: (planet: ProjectPlanet) => void;
}

export function PlanetExhibitionModal({
  planet,
  onBackToGalaxy,
  onSelectPlanet,
}: PlanetExhibitionModalProps) {
  if (!planet) return null;

  const currentIndex = PROJECT_PLANETS.findIndex((p) => p.id === planet.id);
  const prevPlanet =
    PROJECT_PLANETS[(currentIndex - 1 + PROJECT_PLANETS.length) % PROJECT_PLANETS.length];
  const nextPlanet = PROJECT_PLANETS[(currentIndex + 1) % PROJECT_PLANETS.length];

  return (
    <AnimatePresence>
      <motion.aside
        key={planet.id}
        initial={{ opacity: 0, x: 28 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 28 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="space-panel-elevated fixed top-20 right-4 bottom-24 z-40 flex w-[calc(100vw-2rem)] max-w-md flex-col justify-between overflow-y-auto rounded-2xl p-6 sm:right-6"
        aria-label={`${planet.displayName} Exhibition Panel`}
      >
        <div>
          {/* Clean Unboxed Metadata Header */}
          <div className="flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-cyan-300 uppercase">
            <span>{planet.planetNumber}</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="text-slate-300">{planet.codeName}</span>
          </div>

          {/* Exhibition Preview Card */}
          <div className="mt-4 flex items-center gap-4 rounded-xl border border-slate-800 bg-[#050a18] p-4">
            <PlanetEmblem planet={planet} size={84} />
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-2xl font-bold text-white">
                {planet.displayName}
              </h2>
              <p className="mt-1 text-xs font-medium text-cyan-300">{planet.theme}</p>
              <p className="mt-2 truncate font-mono text-[11px] text-slate-400">
                {planet.url}
              </p>
            </div>
          </div>

          {/* Museum Exhibition Description */}
          <div className="mt-5">
            <h3 className="font-mono text-[11px] tracking-[0.16em] text-slate-400 uppercase">
              Exhibition Overview
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">
              {planet.description}
            </p>
          </div>

          {/* Real 3D Simulation Orbital Parameters */}
          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-slate-800/90 pt-4">
            <div>
              <p className="font-mono text-[10px] tracking-[0.14em] text-slate-400 uppercase">
                Orbit Radius
              </p>
              <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-slate-100">
                {planet.orbitRadius} AU
              </p>
            </div>
            <div>
              <p className="font-mono text-[10px] tracking-[0.14em] text-slate-400 uppercase">
                Satellites
              </p>
              <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-slate-100">
                {planet.moonCount + (planet.hasSatellite ? 1 : 0)}
              </p>
            </div>
            <div>
              <p className="font-mono text-[10px] tracking-[0.14em] text-slate-400 uppercase">
                Axial Tilt
              </p>
              <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-slate-100">
                {Math.round((planet.axialTilt * 180) / Math.PI)}°
              </p>
            </div>
          </div>
        </div>

        {/* Exhibition Action Buttons */}
        <div className="mt-6 space-y-3 border-t border-slate-800/90 pt-5">
          <a
            href={planet.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => spaceAudio.playClick()}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-300/70 bg-cyan-400/20 px-5 py-3 font-display text-xs font-semibold tracking-[0.14em] text-cyan-50 transition-all duration-200 hover:bg-cyan-400/30 hover:text-white"
          >
            <ExternalLink className="h-4 w-4 text-cyan-300" />
            OPEN WEBSITE
          </a>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                spaceAudio.playWarp();
                onSelectPlanet(prevPlanet);
              }}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 font-mono text-xs text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-cyan-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Prev
            </button>

            <button
              type="button"
              onClick={() => {
                spaceAudio.playClick();
                onBackToGalaxy();
              }}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 font-display text-[11px] font-semibold tracking-[0.08em] text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5 text-cyan-300" />
              GALAXY
            </button>

            <button
              type="button"
              onClick={() => {
                spaceAudio.playWarp();
                onSelectPlanet(nextPlanet);
              }}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 font-mono text-xs text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-cyan-200"
            >
              Next
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
