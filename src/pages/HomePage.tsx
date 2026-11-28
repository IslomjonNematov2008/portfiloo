import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ProjectPlanet } from '../data/projects';
import { GalaxyCameraMode } from '../three/GalaxyEngine';
import { Navbar } from '../components/Navbar';
import { HeroSection } from '../components/HeroSection';
import { AboutSection } from '../components/AboutSection';
import { GalaxySection } from '../components/GalaxySection';
import { ProjectsArchiveSection } from '../components/ProjectsArchiveSection';
import { ContactSection } from '../components/ContactSection';
import { Footer } from '../components/Footer';
import { GalaxyViewport } from '../components/GalaxyViewport';
import { PlanetExhibitionModal } from '../components/PlanetExhibitionModal';
import { BackToTop } from '../components/BackToTop';

gsap.registerPlugin(ScrollTrigger);

interface HomePageProps {
  onEngineReady: () => void;
  onNotify: (title: string, detail?: string, tone?: 'cyan' | 'emerald' | 'amber') => void;
}

export function HomePage({ onEngineReady, onNotify }: HomePageProps) {
  const pageRef = useRef<HTMLDivElement>(null);
  const [cameraMode, setCameraMode] = useState<GalaxyCameraMode>('ambient');
  const [selectedPlanet, setSelectedPlanet] = useState<ProjectPlanet | null>(null);
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.gsap-reveal-section', {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: pageRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const markDiscovered = useCallback((planet: ProjectPlanet) => {
    setDiscoveredIds((prev) => (prev.includes(planet.id) ? prev : [...prev, planet.id]));
  }, []);

  const handleEnterExploration = useCallback(() => {
    setSelectedPlanet(null);
    setCameraMode('explore');
    onNotify(
      'Galaxy Exploration Active',
      'Drag to orbit, scroll to zoom, or click any planet to inspect.',
      'cyan',
    );
  }, [onNotify]);

  const handleExitExploration = useCallback(() => {
    setSelectedPlanet(null);
    setCameraMode('ambient');
  }, []);

  const handleSelectPlanet = useCallback(
    (planet: ProjectPlanet) => {
      markDiscovered(planet);
      setSelectedPlanet(planet);
      setCameraMode('planet');
    },
    [markDiscovered],
  );

  const handleBackToGalaxy = useCallback(() => {
    setSelectedPlanet(null);
    setCameraMode('explore');
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    setSelectedPlanet(null);
    setCameraMode('ambient');
    window.setTimeout(() => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  }, []);

  const isExploring = cameraMode !== 'ambient';

  return (
    <div ref={pageRef} className="relative min-h-screen bg-[#040711]">
      {/* Persistent 3D Universe Background / Exploration Stage */}
      <GalaxyViewport
        mode={cameraMode}
        selectedPlanet={selectedPlanet}
        discoveredIds={discoveredIds}
        onEngineReady={onEngineReady}
        onSelectPlanet={handleSelectPlanet}
        onExitExploration={handleExitExploration}
        onResetOverview={handleBackToGalaxy}
        onNotify={onNotify}
      />

      {/* Museum Exhibition Panel for Clicked Planet */}
      <PlanetExhibitionModal
        planet={selectedPlanet}
        onBackToGalaxy={handleBackToGalaxy}
        onSelectPlanet={handleSelectPlanet}
      />

      {/* Top Navigation */}
      <Navbar
        onNavigateSection={scrollToSection}
        onEnterExploration={handleEnterExploration}
        hidden={isExploring}
      />

      {/* Scrolling Portfolio Content (fades smoothly during fullscreen 3D Exploration Mode) */}
      <main
        className={`relative z-10 transition-opacity duration-300 ${
          isExploring ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
        aria-hidden={isExploring}
      >
        <HeroSection
          onExploreUniverse={handleEnterExploration}
          onViewProjects={() => scrollToSection('galaxy')}
          onNotify={onNotify}
        />

        <div className="gsap-reveal-section">
          <AboutSection />
        </div>

        <div className="gsap-reveal-section">
          <GalaxySection
            discoveredIds={discoveredIds}
            onEnterExploration={handleEnterExploration}
            onInspectPlanet={handleSelectPlanet}
          />
        </div>

        <div className="gsap-reveal-section">
          <ProjectsArchiveSection onInspectPlanet={handleSelectPlanet} />
        </div>

        <div className="gsap-reveal-section">
          <ContactSection onNotify={onNotify} />
        </div>

        <Footer onNavigateSection={scrollToSection} />
      </main>

      <BackToTop hidden={isExploring} />
    </div>
  );
}
