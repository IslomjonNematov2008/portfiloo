import { useState } from 'react';
import { Compass, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { spaceAudio } from '../utils/audioEngine';

interface NavbarProps {
  onNavigateSection: (sectionId: string) => void;
  onEnterExploration: () => void;
  hidden?: boolean;
}

const NAV_ITEMS = [
  { id: 'home', label: 'HOME' },
  { id: 'about', label: 'ABOUT' },
  { id: 'galaxy', label: 'GALAXY' },
  { id: 'projects', label: 'PROJECTS' },
  { id: 'contact', label: 'CONTACT' },
];

export function Navbar({
  onNavigateSection,
  onEnterExploration,
  hidden = false,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  if (hidden) return null;

  const handleNavClick = (id: string) => {
    spaceAudio.playClick();
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="fixed top-0 right-0 left-0 z-50 border-b border-cyan-500/15 bg-[#040711]/88">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="font-display text-base sm:text-lg font-bold tracking-[0.12em] text-slate-100 hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
        >
          NE&apos;MATOV ISLOMJON
        </a>

        {/* Zone 2: 5 Concise Single-line Navigation Links */}
        <nav
          className="hidden md:flex items-center gap-7"
          aria-label="Primary navigation"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(item.id);
              }}
              className="group relative py-1 font-display text-xs font-semibold tracking-[0.14em] text-slate-300 transition-colors hover:text-cyan-300 whitespace-nowrap shrink-0"
            >
              {item.label}
              <span className="absolute right-0 bottom-0 left-0 h-px origin-left scale-x-0 bg-cyan-400 transition-transform duration-200 group-hover:scale-x-100" />
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Circular Menu Button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              spaceAudio.playWarp();
              onEnterExploration();
            }}
            className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-4 py-2 font-display text-xs font-semibold tracking-[0.1em] text-cyan-200 transition-all duration-200 hover:border-cyan-300 hover:bg-cyan-400/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap shrink-0"
          >
            <Compass className="h-3.5 w-3.5" />
            Explore Galaxy
          </button>

          {/* Futuristic Circular Mobile Menu Button */}
          <button
            type="button"
            onClick={() => {
              spaceAudio.playClick();
              setMobileOpen((v) => !v);
            }}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-cyan-400/40 bg-slate-900/90 text-cyan-300 transition-colors hover:border-cyan-300 hover:bg-cyan-500/20 md:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="border-b border-cyan-500/20 bg-[#060b19]/95 px-6 py-5 md:hidden"
          >
            <nav className="flex flex-col gap-3" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className="flex min-h-[44px] items-center justify-between border-b border-slate-800/80 font-display text-sm font-semibold tracking-[0.14em] text-slate-200 hover:text-cyan-300"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-xs text-cyan-400/70">→</span>
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  spaceAudio.playWarp();
                  setMobileOpen(false);
                  onEnterExploration();
                }}
                className="mt-2 flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-4 py-2.5 font-display text-xs font-semibold tracking-[0.12em] text-cyan-100"
              >
                <Compass className="h-4 w-4" />
                EXPLORE MY UNIVERSE
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
