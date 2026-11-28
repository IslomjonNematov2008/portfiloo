import { motion } from 'motion/react';
import { Compass, Orbit } from 'lucide-react';
import { PROJECT_PLANETS, ProjectPlanet } from '../data/projects';
import { PlanetEmblem } from './PlanetEmblem';
import { spaceAudio } from '../utils/audioEngine';

interface GalaxySectionProps {
  discoveredIds: string[];
  onEnterExploration: () => void;
  onInspectPlanet: (planet: ProjectPlanet) => void;
}

export function GalaxySection({
  discoveredIds,
  onEnterExploration,
  onInspectPlanet,
}: GalaxySectionProps) {
  return (
    <section id="galaxy" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="space-panel-elevated rounded-3xl p-6 sm:p-10 lg:p-12"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-xs tracking-[0.2em] text-cyan-300 uppercase">
                03. Interactive 3D Project Museum
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-wide text-white sm:text-4xl">
                ENTER THE 3D GALAXY
              </h2>
              <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-slate-300">
                Explore seven distinct planetary worlds—each representing a real web platform built
                by Ne&apos;matov Islomjon. Fly freely through space, hover any planet to preview,
                or jump straight to a world below.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <div className="font-mono text-xs text-slate-300 tabular-nums">
                Discovered:{' '}
                <span className="font-semibold text-cyan-300">
                  {discoveredIds.length} / {PROJECT_PLANETS.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  spaceAudio.playWarp();
                  onEnterExploration();
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-cyan-300/70 bg-cyan-400/20 px-5 py-2.5 font-display text-xs font-semibold tracking-[0.12em] text-cyan-50 transition-all duration-200 hover:-translate-y-0.5 hover:bg-cyan-400/30 hover:text-white whitespace-nowrap"
              >
                <Compass className="h-4 w-4 text-cyan-300" />
                LAUNCH SPACE FLIGHT
              </button>
            </div>
          </div>

          {/* 7-Planet Orbital Quick-Jump Grid */}
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
            {PROJECT_PLANETS.map((planet) => {
              const visited = discoveredIds.includes(planet.id);
              return (
                <button
                  key={planet.id}
                  type="button"
                  data-planet-interactive="true"
                  onClick={() => {
                    spaceAudio.playWarp();
                    onInspectPlanet(planet);
                  }}
                  className="group flex flex-col items-center rounded-2xl border border-slate-800/90 bg-[#060b18]/90 p-4 text-center transition-all duration-200 hover:-translate-y-1 hover:border-cyan-400/60 hover:bg-[#0a1328]"
                >
                  <div className="transition-transform duration-300 group-hover:scale-105">
                    <PlanetEmblem planet={planet} size={76} />
                  </div>
                  <p className="mt-3 font-mono text-[10px] tracking-[0.16em] text-cyan-300 uppercase">
                    {planet.planetNumber}
                  </p>
                  <h3 className="mt-1 font-display text-sm font-bold text-slate-100 group-hover:text-white">
                    {planet.displayName}
                  </h3>
                  <p className="mt-1 text-[11px] text-slate-400 line-clamp-2">
                    {planet.codeName}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 font-mono text-[10px] text-slate-400 group-hover:text-cyan-300">
                    <Orbit className="h-3 w-3" />
                    {visited ? 'Revisit Orbit' : 'Explore Planet'}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
