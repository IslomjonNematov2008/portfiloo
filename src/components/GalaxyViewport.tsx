import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Maximize2,
  Minimize2,
  Music,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { PROJECT_PLANETS, ProjectPlanet } from '../data/projects';
import {
  GalaxyCameraMode,
  GalaxyEngine,
  HoveredPlanetScreenData,
} from '../three/GalaxyEngine';
import { spaceAudio } from '../utils/audioEngine';
import nebulaFallback from '../assets/images/deep_space_nebula_1795863837158.jpg';

interface GalaxyViewportProps {
  mode: GalaxyCameraMode;
  selectedPlanet: ProjectPlanet | null;
  discoveredIds: string[];
  onEngineReady: () => void;
  onSelectPlanet: (planet: ProjectPlanet) => void;
  onExitExploration: () => void;
  onResetOverview: () => void;
  onNotify: (title: string, detail?: string, tone?: 'cyan' | 'emerald' | 'amber') => void;
}

export function GalaxyViewport({
  mode,
  selectedPlanet,
  discoveredIds,
  onEngineReady,
  onSelectPlanet,
  onExitExploration,
  onResetOverview,
  onNotify,
}: GalaxyViewportProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GalaxyEngine | null>(null);

  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [hoveredPlanet, setHoveredPlanet] = useState<HoveredPlanetScreenData | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(() => spaceAudio.isSfxEnabled());
  const [musicEnabled, setMusicEnabled] = useState(() => spaceAudio.isMusicEnabled());
  const [isFullscreen, setIsFullscreen] = useState(false);

  const callbacksRef = useRef({ onEngineReady, onSelectPlanet });
  callbacksRef.current = { onEngineReady, onSelectPlanet };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new GalaxyEngine(container, {
      onReady: () => callbacksRef.current.onEngineReady(),
      onWebGLUnavailable: () => {
        setWebglUnavailable(true);
        callbacksRef.current.onEngineReady();
      },
      onHoverPlanet: (data) => {
        if (data) {
          spaceAudio.playHover();
        }
        setHoveredPlanet(data);
      },
      onSelectPlanet: (planet) => {
        spaceAudio.playWarp();
        callbacksRef.current.onSelectPlanet(planet);
      },
    });

    engineRef.current = engine;

    const onScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      engine.setScrollRatio(window.scrollY / maxScroll);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Sync camera mode & selected planet to Three.js engine
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (mode === 'planet' && selectedPlanet) {
      engine.focusPlanet(selectedPlanet.id);
    } else {
      engine.setMode(mode);
      if (mode === 'explore') {
        engine.resetToGalaxyOverview();
      }
    }
  }, [mode, selectedPlanet]);

  // Keyboard shortcuts during Exploration Mode (1-7 jump to planets, H hides HUD, Esc exits)
  useEffect(() => {
    if (mode === 'ambient') return;

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (selectedPlanet) {
          onResetOverview();
        } else {
          onExitExploration();
        }
      } else if (e.key >= '1' && e.key <= '7') {
        const idx = Number(e.key) - 1;
        const target = PROJECT_PLANETS[idx];
        if (target) {
          spaceAudio.playWarp();
          onSelectPlanet(target);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, selectedPlanet, onExitExploration, onResetOverview, onSelectPlanet]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleSfx = () => {
    const next = !sfxEnabled;
    spaceAudio.setSfxEnabled(next);
    setSfxEnabled(next);
    onNotify(next ? 'Sound FX Enabled' : 'Sound FX Muted', undefined, 'cyan');
  };

  const toggleMusic = () => {
    const next = spaceAudio.toggleMusic();
    setMusicEnabled(next);
    onNotify(
      next ? 'Ambient Space Synth Active' : 'Ambient Music Paused',
      next ? 'Synthesized deep-space pad enabled.' : undefined,
      'cyan',
    );
  };

  const toggleFullscreen = async () => {
    spaceAudio.playClick();
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      onNotify('Fullscreen Unavailable', 'Browser restricted fullscreen in this frame.', 'amber');
    }
  };

  const isInteractiveMode = mode !== 'ambient';

  return (
    <>
      {/* Persistent 3D WebGL Canvas Stage */}
      <div
        className={`fixed inset-0 transition-opacity duration-500 ${
          isInteractiveMode ? 'z-30 pointer-events-auto' : 'z-0 pointer-events-none'
        }`}
        aria-label="Interactive 3D Galaxy Universe"
      >
        {webglUnavailable ? (
          <div className="relative h-full w-full overflow-hidden bg-[#040711]">
            <img
              src={nebulaFallback}
              alt="Deep space cosmic nebula backdrop"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#040711]/55 via-transparent to-[#040711]" />
          </div>
        ) : (
          <div ref={mountRef} className="h-full w-full" />
        )}
      </div>

      {/* Screen-Projected Floating Planet Hover Marker */}
      {isInteractiveMode && hoveredPlanet && hoveredPlanet.visible && !selectedPlanet && (
        <div
          className="pointer-events-none fixed z-40 -translate-x-1/2 -translate-y-full pb-3"
          style={{
            left: `${hoveredPlanet.screenX}px`,
            top: `${hoveredPlanet.screenY}px`,
          }}
        >
          <div className="space-panel-elevated rounded-xl px-4 py-2.5 text-center">
            <p className="font-mono text-[10px] tracking-[0.18em] text-cyan-300 uppercase">
              {hoveredPlanet.planet.planetNumber} · EXPLORE PLANET
            </p>
            <p className="mt-0.5 font-display text-sm font-bold text-white">
              {hoveredPlanet.planet.displayName}
            </p>
            <p className="mt-0.5 max-w-[200px] truncate text-[11px] text-slate-300">
              {hoveredPlanet.planet.theme}
            </p>
          </div>
        </div>
      )}

      {/* Minimal Top HUD Strip during Exploration Mode */}
      {isInteractiveMode && (
        <div className="pointer-events-none fixed top-4 right-4 left-4 z-40 flex flex-wrap items-center justify-between gap-3">
          <div className="space-panel pointer-events-auto flex items-center gap-4 rounded-xl px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-cyan-300" />
              <span className="font-display text-xs font-semibold tracking-[0.12em] text-slate-100">
                {selectedPlanet
                  ? `${selectedPlanet.planetNumber} · ${selectedPlanet.displayName}`
                  : 'GALAXY EXPLORATION'}
              </span>
            </div>
            <span className="hidden sm:inline text-slate-600" aria-hidden="true">
              |
            </span>
            <span className="hidden sm:inline font-mono text-xs tabular-nums text-cyan-300">
              Discovered {discoveredIds.length} / {PROJECT_PLANETS.length}
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            {selectedPlanet && (
              <button
                type="button"
                onClick={() => {
                  spaceAudio.playClick();
                  onResetOverview();
                }}
                className="space-panel inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 font-display text-xs font-semibold tracking-[0.1em] text-cyan-200 transition-colors hover:border-cyan-300 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                BACK TO GALAXY
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                spaceAudio.playClick();
                onExitExploration();
              }}
              className="space-panel inline-flex min-h-[40px] items-center gap-2 rounded-xl border-cyan-400/40 px-3.5 py-2 font-display text-xs font-semibold tracking-[0.1em] text-slate-100 transition-colors hover:border-cyan-300 hover:bg-cyan-500/20"
            >
              <X className="h-3.5 w-3.5 text-cyan-300" />
              Exit Exploration
            </button>
          </div>
        </div>
      )}

      {/* Collapsible Bottom Control Dock (Zero Center Viewport Occlusion) */}
      {isInteractiveMode && (
        <div className="pointer-events-none fixed right-0 bottom-4 left-0 z-40 flex flex-col items-center px-3">
          {/* Collapse/Expand Toggle Tab */}
          <button
            type="button"
            onClick={() => {
              spaceAudio.playClick();
              setDockCollapsed((v) => !v);
            }}
            className="space-panel pointer-events-auto mb-2 inline-flex items-center gap-1.5 rounded-lg px-3 py-1 font-mono text-[11px] text-cyan-200 transition-colors hover:border-cyan-300"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" /> Show Controls (H)
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" /> Hide Controls (H)
              </>
            )}
          </button>

          {!dockCollapsed && (
            <div className="space-panel-elevated pointer-events-auto flex w-full max-w-[940px] flex-col gap-3 rounded-2xl px-4 py-3">
              {/* Planet Quick-Jump Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {PROJECT_PLANETS.map((planet, index) => {
                    const active = selectedPlanet?.id === planet.id;
                    const visited = discoveredIds.includes(planet.id);
                    return (
                      <button
                        key={planet.id}
                        type="button"
                        onClick={() => {
                          spaceAudio.playWarp();
                          onSelectPlanet(planet);
                        }}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-xs transition-colors whitespace-nowrap ${
                          active
                            ? 'border border-cyan-300 bg-cyan-400/25 text-white'
                            : 'border border-slate-700/80 bg-slate-900/75 text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200'
                        }`}
                        title={planet.displayName}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: planet.secondaryColor }}
                        />
                        <span>0{index + 1}</span>
                        <span className="hidden md:inline">{planet.displayName}</span>
                        {visited && !active && (
                          <span className="text-[10px] text-cyan-400" aria-label="Visited">
                            ✓
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Utility Toggles (Audio, Music, Fullscreen) */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={toggleSfx}
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                      sfxEnabled
                        ? 'border-cyan-400/45 bg-cyan-500/15 text-cyan-200'
                        : 'border-slate-700 bg-slate-900/80 text-slate-400'
                    }`}
                    title={sfxEnabled ? 'Mute Sound FX' : 'Enable Sound FX'}
                    aria-label="Toggle sound effects"
                  >
                    {sfxEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={toggleMusic}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 font-mono text-[11px] transition-colors ${
                      musicEnabled
                        ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100'
                        : 'border-slate-700 bg-slate-900/80 text-slate-400 hover:text-slate-200'
                    }`}
                    title="Toggle ambient space music"
                    aria-label="Toggle ambient music"
                  >
                    <Music className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{musicEnabled ? 'Music On' : 'Music Off'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900/80 text-slate-300 transition-colors hover:border-cyan-400/50 hover:text-white"
                    title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
                    aria-label="Toggle fullscreen"
                  >
                    {isFullscreen ? (
                      <Minimize2 className="h-4 w-4" />
                    ) : (
                      <Maximize2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Navigation Guidance + Mobile Touch Flight Pad */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2 text-[11px] text-slate-400">
                <span className="font-mono">
                  Drag to orbit · Scroll to zoom · WASD / Arrows to fly · Click a planet to inspect
                </span>

                {/* On-Screen Touch Flight Controls (Mobile & Tablet) */}
                {!selectedPlanet && (
                  <div className="flex items-center gap-1.5 md:hidden">
                    <button
                      type="button"
                      onPointerDown={() => engineRef.current?.setVirtualFlight(0, -1)}
                      onPointerUp={() => engineRef.current?.setVirtualFlight(0, 0)}
                      onPointerLeave={() => engineRef.current?.setVirtualFlight(0, 0)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-cyan-300 active:bg-cyan-500/25"
                      aria-label="Strafe left"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onPointerDown={() => engineRef.current?.setVirtualFlight(1, 0)}
                      onPointerUp={() => engineRef.current?.setVirtualFlight(0, 0)}
                      onPointerLeave={() => engineRef.current?.setVirtualFlight(0, 0)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-cyan-300 active:bg-cyan-500/25"
                      aria-label="Fly forward"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onPointerDown={() => engineRef.current?.setVirtualFlight(-1, 0)}
                      onPointerUp={() => engineRef.current?.setVirtualFlight(0, 0)}
                      onPointerLeave={() => engineRef.current?.setVirtualFlight(0, 0)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-cyan-300 active:bg-cyan-500/25"
                      aria-label="Fly backward"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onPointerDown={() => engineRef.current?.setVirtualFlight(0, 1)}
                      onPointerUp={() => engineRef.current?.setVirtualFlight(0, 0)}
                      onPointerLeave={() => engineRef.current?.setVirtualFlight(0, 0)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-cyan-300 active:bg-cyan-500/25"
                      aria-label="Strafe right"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
