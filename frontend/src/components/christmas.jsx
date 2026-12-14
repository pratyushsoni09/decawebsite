// Christmas decorations. Rendered only while `xmas` (lib/season.js) is true.
import React from "react";

/* A string of lights across the full width (top of the page, and above the footer wordmark). */
export const Garland = ({ className = "" }) => <div className={"xg " + className} aria-hidden="true"></div>;

const star = (n, R, r) => Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n, q = i % 2 ? r : R; return `${(Math.sin(a) * q).toFixed(2)},${(-Math.cos(a) * q).toFixed(2)}`; }).join(" ");
const SHAPES = {
  gold: <><rect x="-3" y="-15" width="6" height="5" rx="1" fill="#f7dfa6" /><circle r="11" fill="url(#xo-gold)" /><path d="M-10.7 -2.500Q0 3 10.7 -2.500M-10.7 2.500Q0 8 10.7 2.5" fill="none" stroke="#fff3cf" strokeOpacity=".55" /></>,
  pearl: <><rect x="-3" y="-14" width="6" height="5" rx="1" fill="#e3b65b" /><circle r="10" fill="url(#xo-pearl)" /></>,
  star: <polygon points={star(5, 13, 5.6)} fill="url(#xo-gold)" stroke="#fff0c4" strokeWidth=".6" strokeLinejoin="round" />,
  flake: <g stroke="#eef1f5" strokeWidth="1.5" strokeLinecap="round" fill="none">{[0, 60, 120, 180, 240, 300].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 0V-13M-3.5 -11L0 -7.500L3.5 -11M-2.8 -6.500L0 -4L2.8 -6.5" />)}</g>,
};
/* [side, distance from that edge in %, string length in px, shape]. Nearest the edges first: narrower screens keep fewer. */
const HUNG = [
  ["left", 3, 66, "star"], ["right", 3.5, 62, "gold"],
  ["left", 8, 40, "pearl"], ["right", 8.5, 84, "star"], ["left", 13, 62, "gold"], ["right", 13.5, 48, "flake"],
  ["left", 18.5, 36, "flake"], ["right", 18.5, 70, "pearl"],
];

/* Ornaments hanging from the top of every page, either side of the menu */
export const Ornaments = () => (
  <div className="xo" aria-hidden="true">
    <svg width="0" height="0" style={{ position: "absolute" }}>
      <defs>
        <radialGradient id="xo-gold" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#fff0c4" /><stop offset=".45" stopColor="#e3b65b" /><stop offset="1" stopColor="#8f661d" /></radialGradient>
        <radialGradient id="xo-pearl" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#fff" /><stop offset=".5" stopColor="#dfe2e8" /><stop offset="1" stopColor="#8d919b" /></radialGradient>
      </defs>
    </svg>
    {HUNG.map(([side, at, len, shape], i) => (
      <svg key={i} className={i < 2 ? "xo-1" : i < 6 ? "xo-2" : "xo-3"} style={{ [side]: at + "%", animationDelay: -i * .9 + "s" }} width="30" height={len + 32} viewBox={`-15 0 30 ${len + 32}`}>
        <path d={`M0 0V${len}`} stroke="#e8cf94" strokeOpacity=".7" strokeWidth="1" />
        <g transform={`translate(0 ${len + 13})`}>{SHAPES[shape]}</g>
      </svg>
    ))}
  </div>
);
