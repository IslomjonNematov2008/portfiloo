import { DEVELOPER_PROFILE } from '../data/projects';

interface FooterProps {
  onNavigateSection: (id: string) => void;
}

export function Footer({ onNavigateSection }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-slate-800/80 bg-[#040711]/95 py-10">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-8">
        <div>
          <p className="font-display text-sm font-bold tracking-[0.14em] text-slate-100">
            {DEVELOPER_PROFILE.upperName} — {DEVELOPER_PROFILE.title}
          </p>
          <p className="mt-1 font-mono text-xs text-cyan-300/80">
            {DEVELOPER_PROFILE.brandMotto}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('home');
            }}
            className="hover:text-cyan-300 transition-colors"
          >
            Home
          </a>
          <a
            href="#galaxy"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('galaxy');
            }}
            className="hover:text-cyan-300 transition-colors"
          >
            Galaxy
          </a>
          <a
            href="#projects"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('projects');
            }}
            className="hover:text-cyan-300 transition-colors"
          >
            Projects
          </a>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('contact');
            }}
            className="hover:text-cyan-300 transition-colors"
          >
            Contact
          </a>
          <span className="font-mono text-slate-500">
            © {year} {DEVELOPER_PROFILE.fullName}
          </span>
        </div>
      </div>
    </footer>
  );
}
