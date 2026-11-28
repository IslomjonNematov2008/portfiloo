import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { spaceAudio } from '../utils/audioEngine';

interface BackToTopProps {
  hidden?: boolean;
}

export function BackToTop({ hidden = false }: BackToTopProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 480);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible || hidden) return null;

  return (
    <button
      type="button"
      onClick={() => {
        spaceAudio.playClick();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      className="space-panel fixed right-5 bottom-6 z-40 flex h-11 w-11 items-center justify-center rounded-full text-cyan-300 transition-transform duration-200 hover:-translate-y-0.5 hover:border-cyan-400/50 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
      aria-label="Back to top"
      title="Back to top"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
