import { motion } from 'motion/react';
import { ExternalLink, Orbit } from 'lucide-react';
import { PROJECT_PLANETS, ProjectPlanet } from '../data/projects';
import { PlanetEmblem } from './PlanetEmblem';
import { spaceAudio } from '../utils/audioEngine';

interface ProjectsArchiveSectionProps {
  onInspectPlanet: (planet: ProjectPlanet) => void;
}

export function ProjectsArchiveSection({
  onInspectPlanet,
}: ProjectsArchiveSectionProps) {
  return (
    <section id="projects" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="font-mono text-xs tracking-[0.2em] text-cyan-300 uppercase">
            04. Planetary Exhibition Archive
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-wide text-white sm:text-4xl">
            ALL PROJECT PLANETS
          </h2>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-300">
            Seven live websites crafted across gaming, programming archives, engineering, and
            educational systems. Inspect any planet in the 3D universe or launch the live site.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PROJECT_PLANETS.map((planet, idx) => (
            <motion.article
              key={planet.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.45,
                delay: idx * 0.05,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="space-panel flex flex-col justify-between rounded-2xl p-6 transition-colors duration-200 hover:border-cyan-400/45"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <PlanetEmblem planet={planet} size={80} />
                  <div className="text-right font-mono text-[11px] tracking-[0.14em] text-slate-400 uppercase">
                    <span className="text-cyan-300">{planet.planetNumber}</span>
                    <span className="mx-1.5 text-slate-600" aria-hidden="true">
                      /
                    </span>
                    <span>{planet.codeName}</span>
                  </div>
                </div>

                <h3 className="mt-4 font-display text-2xl font-bold text-white">
                  {planet.displayName}
                </h3>
                <p className="mt-1 text-xs font-medium text-cyan-300/90">{planet.theme}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {planet.description}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-800/90 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    spaceAudio.playWarp();
                    onInspectPlanet(planet);
                  }}
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-xl border border-cyan-400/45 bg-cyan-500/15 px-4 py-2 font-display text-xs font-semibold tracking-[0.1em] text-cyan-100 transition-colors hover:border-cyan-300 hover:bg-cyan-400/25 hover:text-white whitespace-nowrap"
                >
                  <Orbit className="h-3.5 w-3.5 text-cyan-300" />
                  3D Inspect
                </button>

                <a
                  href={planet.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => spaceAudio.playClick()}
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2 font-display text-xs font-semibold tracking-[0.1em] text-slate-200 transition-colors hover:border-slate-500 hover:text-white whitespace-nowrap"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-sky-400" />
                  Open Site
                </a>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
