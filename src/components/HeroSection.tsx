import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Compass, Layers, Upload, RotateCcw } from 'lucide-react';
import { DEVELOPER_PROFILE } from '../data/projects';
import { spaceAudio } from '../utils/audioEngine';

interface HeroSectionProps {
  onExploreUniverse: () => void;
  onViewProjects: () => void;
  onNotify: (title: string, detail?: string, tone?: 'cyan' | 'emerald' | 'amber') => void;
}

const PORTRAIT_STORAGE_KEY = 'islomjon_hero_portrait_data_url';

export function HeroSection({
  onExploreUniverse,
  onViewProjects,
  onNotify,
}: HeroSectionProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [portraitSrc, setPortraitSrc] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PORTRAIT_STORAGE_KEY);
      if (saved) setPortraitSrc(saved);
    } catch {
      // ignore storage access issues
    }
  }, []);

  const handleFrameMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 10).toFixed(2)),
      ry: Number((nx * 10).toFixed(2)),
    });
  };

  const handlePortraitUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Invalid file type', 'Please select an image file (JPG, PNG, WebP).', 'amber');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      if (result) {
        setPortraitSrc(result);
        try {
          window.localStorage.setItem(PORTRAIT_STORAGE_KEY, result);
        } catch {
          // ignore quota error
        }
        onNotify('Portrait Updated', 'Personal photograph loaded into futuristic frame.', 'emerald');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetPortrait = () => {
    spaceAudio.playClick();
    setPortraitSrc(null);
    try {
      window.localStorage.removeItem(PORTRAIT_STORAGE_KEY);
    } catch {
      // ignore
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
    onNotify('Portrait Cleared', 'Restored holographic identity crest.', 'cyan');
  };

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center pt-24 pb-16 sm:pt-28 sm:pb-24"
    >
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-12 px-4 sm:px-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Column: Video-Game Style Intro & Typography */}
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="font-mono text-xs tracking-[0.22em] text-cyan-300/90 uppercase">
              01. Deep Space Identity Interface
            </p>

            {/* Video-game intro greeting */}
            <h1
              className="mt-4 font-display text-3xl font-bold tracking-[0.08em] text-[#00e5ff] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]"
              style={{
                textShadow: '0 0 28px rgba(0, 229, 255, 0.38)',
              }}
            >
              {DEVELOPER_PROFILE.greeting}
            </h1>

            <p className="mt-4 font-display text-xl font-semibold tracking-wide text-slate-100 sm:text-2xl">
              {DEVELOPER_PROFILE.subGreeting}
            </p>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-[17px]">
              {DEVELOPER_PROFILE.heroBio}
            </p>
          </motion.div>

          {/* Primary Interactive Actions */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <button
              type="button"
              onClick={() => {
                spaceAudio.playWarp();
                onExploreUniverse();
              }}
              className="inline-flex min-h-[46px] items-center gap-2.5 rounded-xl border border-cyan-300/70 bg-cyan-400/20 px-6 py-3 font-display text-xs sm:text-sm font-semibold tracking-[0.12em] text-cyan-100 shadow-[0_0_24px_rgba(0,229,255,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-cyan-400/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 whitespace-nowrap"
            >
              <Compass className="h-4 w-4 text-cyan-300" />
              EXPLORE MY UNIVERSE
            </button>

            <button
              type="button"
              onClick={() => {
                spaceAudio.playClick();
                onViewProjects();
              }}
              className="inline-flex min-h-[46px] items-center gap-2.5 rounded-xl border border-slate-700 bg-slate-900/80 px-6 py-3 font-display text-xs sm:text-sm font-semibold tracking-[0.12em] text-slate-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-400/45 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap"
            >
              <Layers className="h-4 w-4 text-sky-400" />
              VIEW MY PROJECTS
            </button>
          </motion.div>

          {/* Unboxed Editorial Specs Strip (Zero Pills) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.28 }}
            className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-800/80 pt-5 font-mono text-xs text-slate-400"
          >
            <span>7 Interactive Project Planets</span>
            <span aria-hidden="true" className="text-cyan-500/60">
              ·
            </span>
            <span>Real-Time Three.js Universe</span>
            <span aria-hidden="true" className="text-cyan-500/60">
              ·
            </span>
            <span>Full Stack Web Engineering</span>
          </motion.div>
        </div>

        {/* Right Column: Futuristic 3D Parallax Portrait Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center lg:col-span-5"
        >
          <div
            ref={frameRef}
            onPointerMove={handleFrameMove}
            onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
            style={{
              transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
            className="relative w-full max-w-[360px] transition-transform duration-200 ease-out"
          >
            {/* Outer subtle cyan rim glow */}
            <div className="space-panel-elevated relative overflow-hidden rounded-2xl p-3">
              {/* Reticle Corner Accents */}
              <span className="pointer-events-none absolute top-2 left-2 h-4 w-4 border-t-2 border-l-2 border-cyan-400/80" />
              <span className="pointer-events-none absolute top-2 right-2 h-4 w-4 border-t-2 border-r-2 border-cyan-400/80" />
              <span className="pointer-events-none absolute bottom-2 left-2 h-4 w-4 border-b-2 border-l-2 border-cyan-400/80" />
              <span className="pointer-events-none absolute bottom-2 right-2 h-4 w-4 border-b-2 border-r-2 border-cyan-400/80" />

              {/* Portrait Canvas Container */}
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#060c1c]">
                {portraitSrc ? (
                  <img
                    src={portraitSrc}
                    alt="Ne'matov Islomjon — Full Stack Developer"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <div className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center">
                    {/* Bespoke Geometric Holographic Crest (never uses fake AI human faces) */}
                    <svg
                      viewBox="0 0 200 200"
                      className="h-44 w-44"
                      fill="none"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="crestGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#00e5ff" />
                          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.25" />
                        </linearGradient>
                      </defs>
                      <circle
                        cx="100"
                        cy="100"
                        r="78"
                        stroke="url(#crestGrad)"
                        strokeWidth="1.2"
                        strokeDasharray="6 6"
                      />
                      <circle
                        cx="100"
                        cy="100"
                        r="58"
                        stroke="#22d3ee"
                        strokeOpacity="0.35"
                        strokeWidth="1"
                      />
                      <polygon
                        points="100,28 162,64 162,136 100,172 38,136 38,64"
                        stroke="#00e5ff"
                        strokeOpacity="0.5"
                        strokeWidth="1.2"
                        fill="#08132b"
                        fillOpacity="0.7"
                      />
                      <text
                        x="100"
                        y="112"
                        textAnchor="middle"
                        fill="#67e8f9"
                        fontFamily="Chakra Petch, sans-serif"
                        fontSize="36"
                        fontWeight="700"
                        letterSpacing="4"
                      >
                        NI
                      </text>
                    </svg>
                    <p className="mt-2 font-mono text-[11px] tracking-[0.14em] text-cyan-300/80 uppercase">
                      Identity Frame Ready
                    </p>
                    <p className="mt-1.5 max-w-[230px] text-xs text-slate-400">
                      Attach your personal photograph to display inside the holographic frame.
                    </p>
                  </div>
                )}

                {/* Subtle scanline sweep inside portrait */}
                <div
                  className="scanline-sweep pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-cyan-400/10 to-transparent"
                  aria-hidden="true"
                />

                {/* Bottom subtle scrim for upload control */}
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#040711]/95 via-[#040711]/60 to-transparent px-3.5 pt-8 pb-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePortraitUpload}
                    className="hidden"
                    id="portrait-upload-input"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      spaceAudio.playClick();
                      fileInputRef.current?.click();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-[#081226]/90 px-3 py-1.5 font-mono text-[11px] font-medium text-cyan-200 transition-colors hover:border-cyan-300 hover:text-white"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {portraitSrc ? 'Change Photo' : 'Load Portrait'}
                  </button>

                  {portraitSrc && (
                    <button
                      type="button"
                      onClick={handleResetPortrait}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#081226]/90 px-2.5 py-1.5 font-mono text-[11px] text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
                      title="Reset portrait"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Identity Signature Below Photograph */}
            <div className="mt-5 text-center">
              <h2 className="font-display text-lg font-bold tracking-[0.16em] text-slate-100">
                {DEVELOPER_PROFILE.upperName}
              </h2>
              <p className="mt-1 font-mono text-xs tracking-[0.2em] text-cyan-300">
                {DEVELOPER_PROFILE.title}
              </p>
              <p className="mt-2.5 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-sky-200/90">
                <span aria-hidden="true" className="text-cyan-400">
                  ◆
                </span>
                {DEVELOPER_PROFILE.availability}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
