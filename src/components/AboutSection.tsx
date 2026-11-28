import { motion } from 'motion/react';
import { DEVELOPER_PROFILE, TECH_SKILLS } from '../data/projects';

function TechLogo({ id, accent }: { id: string; accent: string }) {
  switch (id) {
    case 'html5':
      return (
        <svg viewBox="0 0 48 48" className="h-10 w-10" fill="none" aria-hidden="true">
          <path
            d="M8 6H40L37 37L24 42L11 37L8 6Z"
            stroke={accent}
            strokeWidth="2"
            fill={accent}
            fillOpacity="0.12"
          />
          <path
            d="M16 15H32L31 20H21L21.5 24H30.5L29.5 32L24 34L18.5 32L18 28"
            stroke={accent}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'css3':
      return (
        <svg viewBox="0 0 48 48" className="h-10 w-10" fill="none" aria-hidden="true">
          <path
            d="M8 6H40L37 37L24 42L11 37L8 6Z"
            stroke={accent}
            strokeWidth="2"
            fill={accent}
            fillOpacity="0.12"
          />
          <path
            d="M15 15H33L31.5 22H19.5M18 22H31L29.5 32L24 34L18.5 32L18 28"
            stroke={accent}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'scss':
      return (
        <svg viewBox="0 0 48 48" className="h-10 w-10" fill="none" aria-hidden="true">
          <rect
            x="6"
            y="8"
            width="36"
            height="32"
            rx="8"
            stroke={accent}
            strokeWidth="2"
            fill={accent}
            fillOpacity="0.12"
          />
          <path
            d="M19 19C19 16.8 21.2 15.5 24 15.5C26.8 15.5 28.5 16.9 28.5 18.8C28.5 22.8 18.5 22 18.5 27.5C18.5 30 20.8 31.8 24 31.8C27.2 31.8 29.5 30.2 29.5 27.8"
            stroke={accent}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'javascript':
      return (
        <svg viewBox="0 0 48 48" className="h-10 w-10" fill="none" aria-hidden="true">
          <rect
            x="7"
            y="7"
            width="34"
            height="34"
            rx="6"
            stroke={accent}
            strokeWidth="2"
            fill={accent}
            fillOpacity="0.12"
          />
          <path
            d="M21 18V29C21 31.2 19.6 32.5 17.5 32.5C16.1 32.5 15 31.8 14.3 30.8"
            stroke={accent}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M33.5 20.5C32.8 19 31.2 18 29.2 18C26.9 18 25.3 19.3 25.3 21.1C25.3 24.5 34 24.1 34 28.6C34 31 31.9 32.6 29.1 32.6C26.7 32.6 25 31.4 24.2 29.8"
            stroke={accent}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'php':
      return (
        <svg viewBox="0 0 48 48" className="h-10 w-10" fill="none" aria-hidden="true">
          <ellipse
            cx="24"
            cy="24"
            rx="19"
            ry="13"
            stroke={accent}
            strokeWidth="2"
            fill={accent}
            fillOpacity="0.12"
          />
          <path
            d="M13 29V19H17C18.7 19 19.8 19.9 19.8 21.5C19.8 23.1 18.7 24 17 24H13M22.5 16V29M22.5 22.5H26.5C27.8 22.5 28.5 23.3 28.5 24.6V29M31.5 29V19H35.5C37.2 19 38.3 19.9 38.3 21.5C38.3 23.1 37.2 24 35.5 24H31.5"
            stroke={accent}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      // React.js
      return (
        <svg viewBox="0 0 48 48" className="h-10 w-10" fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="3.4" fill={accent} />
          <ellipse cx="24" cy="24" rx="18" ry="7" stroke={accent} strokeWidth="2" />
          <ellipse
            cx="24"
            cy="24"
            rx="18"
            ry="7"
            transform="rotate(60 24 24)"
            stroke={accent}
            strokeWidth="2"
          />
          <ellipse
            cx="24"
            cy="24"
            rx="18"
            ry="7"
            transform="rotate(120 24 24)"
            stroke={accent}
            strokeWidth="2"
          />
        </svg>
      );
  }
}

export function AboutSection() {
  return (
    <section id="about" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        {/* Holographic Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl"
        >
          <p className="font-mono text-xs tracking-[0.2em] text-cyan-300 uppercase">
            02. Holographic Developer Profile
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-wide text-white sm:text-4xl">
            {DEVELOPER_PROFILE.aboutTitle}
          </h2>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-slate-300">
            {DEVELOPER_PROFILE.aboutIntro}
          </p>
        </motion.div>

        {/* Animated Holographic Technology Cards */}
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TECH_SKILLS.map((skill, idx) => (
            <motion.div
              key={skill.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.45,
                delay: idx * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{ y: -4 }}
              className="space-panel group relative overflow-hidden rounded-2xl p-6 transition-colors duration-200 hover:border-cyan-400/45"
            >
              {/* Subtle radial corner highlight */}
              <div
                className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full opacity-40 transition-opacity duration-300 group-hover:opacity-80"
                style={{
                  background: `radial-gradient(circle, ${skill.glow}, transparent 70%)`,
                }}
                aria-hidden="true"
              />

              <div className="relative flex items-start justify-between gap-4">
                <TechLogo id={skill.id} accent={skill.accent} />
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  0{idx + 1}
                </span>
              </div>

              <h3 className="mt-5 font-display text-xl font-bold text-white">
                {skill.name}
              </h3>
              <p className="mt-1.5 text-sm text-slate-400">{skill.role}</p>

              {/* Hairline glowing base bar */}
              <div className="mt-5 h-px w-full bg-slate-800">
                <div
                  className="h-full w-1/3 transition-all duration-300 group-hover:w-full"
                  style={{ backgroundColor: skill.accent }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
