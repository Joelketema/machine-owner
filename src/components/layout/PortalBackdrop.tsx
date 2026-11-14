import React from "react";

/* Slow, decorative motion. Turned off for people who ask for reduced motion. */
const MOTION_CSS = `
.pb-float{animation:pb-float 9s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes pb-float{0%,100%{transform:translateY(0) rotate(0deg)}50%{transform:translateY(-10px) rotate(1.5deg)}}
.pb-bob{animation:pb-bob 6s ease-in-out infinite;transform-box:fill-box;transform-origin:bottom center}
@keyframes pb-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.pb-drift{animation:pb-drift 26s ease-in-out infinite}
.pb-drift-rev{animation:pb-drift 32s ease-in-out infinite reverse}
@keyframes pb-drift{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(48px,-36px) scale(1.1)}}
.pb-spin{animation:pb-spin 70s linear infinite;transform-box:fill-box;transform-origin:center}
.pb-spin-rev{animation:pb-spin 50s linear infinite reverse;transform-box:fill-box;transform-origin:center}
@keyframes pb-spin{to{transform:rotate(360deg)}}
.pb-dash{animation:pb-dash 60s linear infinite}
@keyframes pb-dash{to{stroke-dashoffset:-2040}}
.pb-twinkle{animation:pb-twinkle 7s ease-in-out infinite}
@keyframes pb-twinkle{0%,100%{opacity:1}50%{opacity:.3}}
.pb-sway{animation:pb-sway 7s ease-in-out infinite;transform-box:view-box}
@keyframes pb-sway{0%,100%{transform:translateX(0)}50%{transform:translateX(-30px)}}
@media (prefers-reduced-motion: reduce){.pb-root *{animation:none!important}}
`;

/**
 * Owner backdrop: a creative collection of construction machines (excavator, bulldozer,
 * tower crane, dump truck, roller, loader) over a warm gradient with gear rings.
 * Purely decorative; sits behind everything and ignores the pointer.
 */

const Y = "#f59e0b"; // machine yellow
const D = "#334155"; // steel / tracks

const Tracks: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <g>
    <rect x={x} y={y} width={w} height={22} rx={11} fill={D} />
    {Array.from({ length: Math.floor(w / 22) }).map((_, i) => (
      <circle key={i} cx={x + 11 + i * 22} cy={y + 11} r={6} fill="#94a3b8" />
    ))}
    <rect x={x + 6} y={y + 2} width={w - 12} height={3} rx={1.5} fill="#ffffff" opacity="0.35" />
  </g>
);

const Wheel: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill={D} />
    <circle cx={cx} cy={cy} r={r * 0.5} fill="#cbd5e1" />
    <circle cx={cx} cy={cy} r={r * 0.2} fill={D} />
  </g>
);

const Shine: React.FC<{ d: string }> = ({ d }) => <path d={d} fill="#ffffff" opacity="0.35" />;

const Excavator: React.FC = () => (
  <g>
    <Tracks x={0} y={88} w={132} />
    <rect x="10" y="52" width="96" height="36" rx="6" fill={Y} />
    <rect x="56" y="22" width="44" height="34" rx="4" fill={Y} />
    <rect x="62" y="28" width="30" height="20" rx="2" fill="#bae6fd" opacity="0.8" />
    <path d="M100 50 L160 0 L170 10 L112 62 Z" fill={Y} />
    <path d="M160 0 L200 50 L190 58 L154 14 Z" fill={Y} />
    <path d="M186 50 L214 56 L206 84 L180 72 Z" fill={D} />
    <Shine d="M12 54 L60 54 L12 70 Z" />
  </g>
);

const Bulldozer: React.FC = () => (
  <g>
    <Tracks x={20} y={80} w={132} />
    <rect x="30" y="44" width="110" height="38" rx="6" fill={Y} />
    <rect x="80" y="8" width="52" height="40" rx="4" fill={Y} />
    <rect x="86" y="14" width="40" height="24" rx="2" fill="#bae6fd" opacity="0.8" />
    <path d="M0 40 Q-6 72 4 104 L18 104 L18 40 Z" fill={D} />
    <rect x="16" y="60" width="20" height="8" fill={D} />
    <Shine d="M32 46 L90 46 L32 62 Z" />
  </g>
);

const Crane: React.FC = () => (
  <g>
    {/* Mast lattice */}
    <rect x="60" y="0" width="20" height="300" fill="none" stroke={Y} strokeWidth="3" />
    {Array.from({ length: 15 }).map((_, i) => (
      <path key={i} d={`M60 ${i * 20} L80 ${i * 20 + 20} M80 ${i * 20} L60 ${i * 20 + 20}`} stroke={Y} strokeWidth="1.5" />
    ))}
    {/* Jib */}
    <rect x="-80" y="-10" width="320" height="14" fill="none" stroke={Y} strokeWidth="3" />
    {Array.from({ length: 16 }).map((_, i) => (
      <path key={i} d={`M${-80 + i * 20} 4 L${-70 + i * 20} -10 L${-60 + i * 20} 4`} stroke={Y} strokeWidth="1.5" fill="none" />
    ))}
    <path d="M70 -50 L-80 -10 M70 -50 L240 -10" stroke={D} strokeWidth="1.5" />
    <rect x="64" y="-56" width="12" height="46" fill={Y} />
    <rect x="-78" y="4" width="40" height="22" fill={D} />
    <line x1="190" y1="4" x2="190" y2="120" stroke={D} strokeWidth="1.5" />
    <path d="M182 120 h16 v8 a8 8 0 0 1 -16 0 Z" fill={D} />
    <rect x="40" y="300" width="60" height="16" fill={D} />
  </g>
);

const DumpTruck: React.FC = () => (
  <g>
    <path d="M0 30 L120 18 L130 70 L10 70 Z" fill={Y} />
    <path d="M14 34 L110 26" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="3" />
    <path d="M20 44 H118 M22 56 H120" stroke="#b45309" strokeWidth="1" />
    <rect x="130" y="30" width="50" height="40" rx="5" fill={Y} />
    <rect x="140" y="36" width="30" height="16" rx="2" fill="#bae6fd" opacity="0.8" />
    <rect x="0" y="70" width="184" height="12" fill={D} />
    <Wheel cx={36} cy={90} r={18} />
    <Wheel cx={86} cy={90} r={18} />
    <Wheel cx={156} cy={90} r={18} />
  </g>
);

const Roller: React.FC = () => (
  <g>
    <rect x="0" y="40" width="70" height="56" rx="28" fill="#94a3b8" stroke={D} strokeWidth="3" />
    {[12, 24, 36, 48, 60].map((x) => (
      <line key={x} x1={x} y1="46" x2={x} y2="90" stroke={D} strokeOpacity="0.4" />
    ))}
    <rect x="50" y="30" width="90" height="34" rx="6" fill={Y} />
    <rect x="90" y="0" width="44" height="34" rx="4" fill={Y} />
    <rect x="96" y="6" width="32" height="18" rx="2" fill="#bae6fd" opacity="0.8" />
    <Wheel cx={118} cy={78} r={20} />
    <Shine d="M52 32 L100 32 L52 46 Z" />
  </g>
);

const Loader: React.FC = () => (
  <g>
    <rect x="40" y="40" width="100" height="40" rx="6" fill={Y} />
    <rect x="86" y="4" width="46" height="40" rx="4" fill={Y} />
    <rect x="92" y="10" width="34" height="22" rx="2" fill="#bae6fd" opacity="0.8" />
    <path d="M44 50 L10 24 L4 32 L36 60 Z" fill={Y} />
    <path d="M-20 10 L20 6 L22 44 L-10 50 Z" fill={D} />
    <Wheel cx={62} cy={90} r={22} />
    <Wheel cx={124} cy={90} r={22} />
    <Shine d="M42 42 L96 42 L42 58 Z" />
  </g>
);

const Gear: React.FC<{ cx: number; cy: number; r: number; reverse?: boolean }> = ({ cx, cy, r, reverse }) => (
  <g transform={`translate(${cx} ${cy})`}>
  <g className={reverse ? "pb-spin-rev" : "pb-spin"} fill="none" stroke="currentColor">
    <circle r={r} strokeWidth="2" strokeOpacity="0.25" />
    <circle r={r * 0.45} strokeWidth="1.5" strokeOpacity="0.25" />
    {Array.from({ length: 12 }).map((_, i) => (
      <rect key={i} x={-5} y={-r - 10} width={10} height={12} rx={2} transform={`rotate(${i * 30})`} fill="currentColor" fillOpacity="0.12" stroke="none" />
    ))}
  </g>
  </g>
);

// x, y, scale, flip, machine
const MACHINES: [number, number, number, boolean, React.FC][] = [
  [70, 700, 0.9, false, Excavator],
  [420, 760, 0.75, false, DumpTruck],
  [760, 740, 0.8, true, Bulldozer],
  [1130, 720, 0.85, true, Loader],
  [1220, 120, 0.85, false, Crane],
  [60, 140, 0.6, false, Roller],
  [300, 60, 0.45, true, Excavator],
  [980, 90, 0.5, false, DumpTruck],
  [40, 430, 0.55, false, Loader],
  [1290, 470, 0.55, true, Bulldozer],
];

export const PortalBackdrop: React.FC = () => (
  <div aria-hidden className="pb-root pointer-events-none fixed inset-0 -z-10 overflow-hidden">
    <style>{MOTION_CSS}</style>
    <div className="absolute inset-0 bg-gradient-to-br from-amber-50 via-background to-slate-100 dark:from-amber-950/30 dark:via-background dark:to-slate-900/40" />
    <div className="pb-drift absolute -bottom-32 left-1/3 w-[40rem] h-[24rem] rounded-full bg-orange-300/20 dark:bg-orange-500/5 blur-3xl" />
    <svg className="absolute inset-0 w-full h-full text-primary opacity-[0.3] dark:opacity-[0.16]" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id="ow-hazard" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="14" height="28" fill="#f59e0b" opacity="0.35" />
        </pattern>
      </defs>
      <Gear cx={720} cy={160} r={90} />
      <Gear cx={830} cy={250} r={50} reverse />
      <Gear cx={200} cy={330} r={60} />
      <rect x="0" y="876" width="1440" height="24" fill="url(#ow-hazard)" />
      <path d="M0 858 Q 360 830 720 856 T 1440 846" stroke="#78350f" strokeOpacity="0.25" strokeWidth="2" fill="none" />
      {MACHINES.map(([x, y, s, flip, M], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})${flip ? " translate(-200 0)" : ""}`} opacity={0.9}>
          <ellipse cx="100" cy="114" rx="110" ry="10" fill="#000000" opacity="0.08" />
          <g className="pb-bob" style={{ animationDelay: `${-i * 0.9}s`, animationDuration: `${5 + (i % 4)}s` }}>
            <M />
          </g>
        </g>
      ))}
    </svg>
  </div>
);
