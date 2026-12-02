"use client";

const TOP = 36;
const BOTTOM = 150;
const BODY =
  "M40 36 H262 a24 24 0 0 1 24 24 V84 H322 a22 22 0 0 1 22 22 V128 a22 22 0 0 1 -22 22 H40 a24 24 0 0 1 -24 -24 V60 a24 24 0 0 1 24 -24 Z";
// One wavelength is 120 units, so sliding by 120 loops seamlessly.
const WAVE = "M-360 0 q30 -9 60 0 " + "t60 0 ".repeat(17) + "V240 H-360 Z";
const NAVY = "#0E0868";

/**
 * A school bus that fills with its own yellow: the level is the collective percentage.
 * Empty, the bus is pale metal. Every gift paints a little more of it.
 */
export default function BusGauge({ pct, label, drop = false }: { pct: number; label: string; drop?: boolean }) {
  const clamped = Math.max(0, Math.min(100, pct));
  const y = BOTTOM - (clamped / 100) * (BOTTOM - TOP);
  return (
    <svg viewBox="0 0 360 190" className="bus-gauge" role="img" aria-label={`${label} : ${clamped.toFixed(2)} %`}>
      <defs>
        <clipPath id="bus-body">
          <path d={BODY} />
        </clipPath>
      </defs>
      <ellipse cx="180" cy="178" rx="150" ry="7" fill={NAVY} fillOpacity="0.1" />
      <path d={BODY} fill="#EDF2F8" />
      <g clipPath="url(#bus-body)">
        <g className="bus-level" style={{ transform: `translateY(${y}px)` }}>
          <path className="wave wave-back" d={WAVE} fill="#FF9F1C" />
          <path className="wave wave-front" d={WAVE} fill="#FFC83D" />
        </g>
        <path d="M16 104 H344" stroke={NAVY} strokeWidth="4" strokeOpacity="0.85" />
        <path d="M16 114 H344" stroke={NAVY} strokeWidth="2" strokeOpacity="0.45" />
      </g>
      {drop && (
        <circle className="bus-drop" cx="150" cy="0" r="8" fill="#FFC83D" stroke={NAVY} strokeWidth="3" style={{ ["--drop-to" as string]: `${y}px` }} />
      )}
      {[36, 96, 156, 216].map((x) => (
        <g key={x}>
          <rect x={x} y="50" width="46" height="34" rx="8" fill="#CFEFFC" stroke={NAVY} strokeWidth="3" />
          <path d={`M${x + 9} 76 L${x + 21} 58`} stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        </g>
      ))}
      <path d={BODY} fill="none" stroke={NAVY} strokeWidth="5" strokeLinejoin="round" />
      <circle cx="332" cy="112" r="7" fill="#FFF6C7" stroke={NAVY} strokeWidth="3" />
      <rect x="16" y="118" width="9" height="14" rx="3" fill="#EF4444" stroke={NAVY} strokeWidth="3" />
      <rect x="318" y="134" width="30" height="10" rx="5" fill="#CBD5E1" stroke={NAVY} strokeWidth="3" />
      <circle cx="86" cy="152" r="24" fill={NAVY} />
      <circle cx="266" cy="152" r="24" fill={NAVY} />
      <circle cx="86" cy="152" r="10" fill="#CBD5E1" />
      <circle cx="266" cy="152" r="10" fill="#CBD5E1" />
      <circle cx="86" cy="152" r="3.5" fill={NAVY} />
      <circle cx="266" cy="152" r="3.5" fill={NAVY} />
    </svg>
  );
}
