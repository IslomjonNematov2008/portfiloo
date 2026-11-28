import { ProjectPlanet } from '../data/projects';

interface PlanetEmblemProps {
  planet: ProjectPlanet;
  size?: number;
}

export function PlanetEmblem({ planet, size = 92 }: PlanetEmblemProps) {
  const gradId = `planet-grad-${planet.id}`;
  const glowId = `planet-glow-${planet.id}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor={planet.secondaryColor} />
          <stop offset="55%" stopColor={planet.atmosphereColor} stopOpacity="0.85" />
          <stop offset="100%" stopColor={planet.primaryColor} />
        </radialGradient>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="60%" stopColor={planet.atmosphereColor} stopOpacity="0.28" />
          <stop offset="100%" stopColor={planet.atmosphereColor} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Atmospheric halo */}
      <circle cx="60" cy="60" r="54" fill={`url(#${glowId})`} />

      {/* Back half of planetary ring */}
      {planet.hasRings && (
        <ellipse
          cx="60"
          cy="60"
          rx="52"
          ry="15"
          transform="rotate(-18 60 60)"
          stroke={planet.ringColor || planet.secondaryColor}
          strokeOpacity="0.35"
          strokeWidth="4"
        />
      )}

      {/* Planet sphere */}
      <circle cx="60" cy="60" r="32" fill={`url(#${gradId})`} />

      {/* Surface signature bands / patterns */}
      {planet.textureStyle === 'cyber-volcanic' && (
        <path
          d="M36 52 L50 58 L64 46 L78 56 M40 70 L58 64 L74 75"
          stroke="#67e8f9"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeOpacity="0.8"
        />
      )}
      {planet.textureStyle === 'circuit-ecumenopolis' && (
        <g stroke="#bae6fd" strokeWidth="1.3" strokeOpacity="0.7">
          <path d="M36 54 H58 V46 H74" />
          <path d="M44 70 H66 V62 H82" />
          <circle cx="58" cy="46" r="2" fill="#bae6fd" />
          <circle cx="66" cy="62" r="2" fill="#bae6fd" />
        </g>
      )}
      {planet.textureStyle === 'banded-gas-giant' && (
        <g stroke="#fef08a" strokeOpacity="0.55" strokeLinecap="round">
          <path d="M31 50 Q60 44 89 50" strokeWidth="2.5" />
          <path d="M29 62 Q60 68 91 62" strokeWidth="2" />
          <ellipse cx="48" cy="68" rx="6" ry="3.2" fill="#fde68a" fillOpacity="0.75" />
        </g>
      )}
      {(planet.textureStyle === 'pelagic-hydro' ||
        planet.textureStyle === 'bioluminescent-coral' ||
        planet.textureStyle === 'crystalline-terran' ||
        planet.textureStyle === 'emerald-marble') && (
        <g stroke="#e0f2fe" strokeOpacity="0.45" strokeLinecap="round">
          <path d="M35 48 Q56 41 79 49" strokeWidth="2" />
          <path d="M33 65 Q58 72 84 63" strokeWidth="1.6" />
        </g>
      )}

      {/* Subtle shadow crescent */}
      <path
        d="M68 29 A32 32 0 0 1 68 91 A24 32 0 0 0 68 29 Z"
        fill="#040711"
        fillOpacity="0.45"
      />

      {/* Front ring arc */}
      {planet.hasRings && (
        <path
          d="M11 66 C26 78, 94 60, 109 44"
          stroke={planet.ringColor || planet.secondaryColor}
          strokeOpacity="0.85"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      )}

      {/* Moon indicator */}
      {planet.moonCount > 0 && (
        <circle
          cx="96"
          cy="28"
          r="4.2"
          fill="#cbd5e1"
          stroke="#040711"
          strokeWidth="1.5"
        />
      )}
    </svg>
  );
}
