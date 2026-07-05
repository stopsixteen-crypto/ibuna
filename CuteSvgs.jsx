import React from "react";

/* Cute SVG illustrations — original, sage-themed */

export const Lily = ({ size = 80, className = "", style = {} }) => (
  <svg viewBox="0 0 120 120" width={size} height={size} className={className} style={style} aria-hidden>
    <g>
      {/* petals */}
      <path d="M60 78 C40 62, 28 38, 42 22 C52 12, 64 18, 60 40 Z" fill="#fbfaf3" stroke="#161613" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M60 78 C80 62, 92 38, 78 22 C68 12, 56 18, 60 40 Z" fill="#fbfaf3" stroke="#161613" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M60 78 C46 80, 26 80, 28 60 C30 48, 50 50, 60 64 Z" fill="#fbfaf3" stroke="#161613" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M60 78 C74 80, 94 80, 92 60 C90 48, 70 50, 60 64 Z" fill="#fbfaf3" stroke="#161613" strokeWidth="2" strokeLinejoin="round"/>
      {/* center petal */}
      <path d="M60 22 C56 40, 56 60, 60 78 C64 60, 64 40, 60 22 Z" fill="#fbfaf3" stroke="#161613" strokeWidth="2"/>
      {/* stamens */}
      <line x1="60" y1="54" x2="58" y2="42" stroke="#7a925b" strokeWidth="2" strokeLinecap="round"/>
      <line x1="60" y1="54" x2="62" y2="42" stroke="#7a925b" strokeWidth="2" strokeLinecap="round"/>
      <line x1="60" y1="54" x2="60" y2="40" stroke="#7a925b" strokeWidth="2" strokeLinecap="round"/>
      <circle cx="58" cy="42" r="2.4" fill="#7a925b"/>
      <circle cx="62" cy="42" r="2.4" fill="#7a925b"/>
      <circle cx="60" cy="40" r="2.4" fill="#7a925b"/>
      {/* stem + leaves */}
      <path d="M60 78 C60 92, 60 104, 60 116" stroke="#5f7546" strokeWidth="3" fill="none" strokeLinecap="round"/>
      <path d="M60 96 C48 92, 38 96, 32 104" stroke="#5f7546" strokeWidth="3" fill="none" strokeLinecap="round"/>
      <path d="M60 104 C72 100, 82 104, 88 112" stroke="#5f7546" strokeWidth="3" fill="none" strokeLinecap="round"/>
    </g>
  </svg>
);

export const Balloon = ({ size = 60, color = "#b6c79a", className = "", style = {} }) => (
  <svg viewBox="0 0 80 120" width={size} height={size} className={className} style={style} aria-hidden>
    <ellipse cx="40" cy="46" rx="30" ry="36" fill={color} stroke="#161613" strokeWidth="2"/>
    <ellipse cx="30" cy="36" rx="6" ry="10" fill="#fbfaf3" opacity="0.7"/>
    <polygon points="36,82 44,82 40,90" fill="#161613"/>
    <path d="M40 90 C36 100, 44 108, 40 118" stroke="#161613" strokeWidth="1.5" fill="none"/>
  </svg>
);

/* Cute chibi bear — original, inspired vibe, NOT trademarked characters */
export const ChibiBear = ({ size = 110, tone = "milk", className = "", style = {} }) => {
  const bodyColor = tone === "mocha" ? "#7a5a3d" : "#fbfaf3";
  const stroke = "#161613";
  const blush = tone === "mocha" ? "#d9a47f" : "#f3b8b8";
  return (
    <svg viewBox="0 0 140 140" width={size} height={size} className={className} style={style} aria-hidden>
      {/* ears */}
      <circle cx="38" cy="44" r="14" fill={bodyColor} stroke={stroke} strokeWidth="2"/>
      <circle cx="102" cy="44" r="14" fill={bodyColor} stroke={stroke} strokeWidth="2"/>
      <circle cx="38" cy="44" r="6" fill={blush} opacity="0.7"/>
      <circle cx="102" cy="44" r="6" fill={blush} opacity="0.7"/>
      {/* head */}
      <ellipse cx="70" cy="78" rx="44" ry="38" fill={bodyColor} stroke={stroke} strokeWidth="2"/>
      {/* eyes */}
      <ellipse cx="54" cy="78" rx="3.2" ry="4" fill={stroke}/>
      <ellipse cx="86" cy="78" rx="3.2" ry="4" fill={stroke}/>
      <circle cx="55" cy="76.5" r="0.9" fill="#fff"/>
      <circle cx="87" cy="76.5" r="0.9" fill="#fff"/>
      {/* blush */}
      <circle cx="46" cy="92" r="5" fill={blush} opacity="0.8"/>
      <circle cx="94" cy="92" r="5" fill={blush} opacity="0.8"/>
      {/* muzzle */}
      <ellipse cx="70" cy="93" rx="14" ry="9" fill="#f1ead8" stroke={stroke} strokeWidth="1.5"/>
      <ellipse cx="70" cy="89" rx="2" ry="1.5" fill={stroke}/>
      <path d="M62 95 Q70 102 78 95" stroke={stroke} strokeWidth="1.8" fill="none" strokeLinecap="round"/>
    </svg>
  );
};

export const StarBurst = ({ size = 40, className = "", style = {} }) => (
  <svg viewBox="0 0 40 40" width={size} height={size} className={className} style={style} aria-hidden>
    <path d="M20 2 L23 17 L38 20 L23 23 L20 38 L17 23 L2 20 L17 17 Z" fill="#161613"/>
  </svg>
);

export const Heart = ({ size = 26, className = "", style = {}, color = "#161613" }) => (
  <svg viewBox="0 0 32 32" width={size} height={size} className={className} style={style} aria-hidden>
    <path d="M16 28 C8 22, 2 16, 2 10 C2 6, 6 2, 10 2 C13 2, 15 4, 16 6 C17 4, 19 2, 22 2 C26 2, 30 6, 30 10 C30 16, 24 22, 16 28 Z"
      fill={color} stroke="#161613" strokeWidth="1.5" strokeLinejoin="round"/>
  </svg>
);

export const Sparkle = ({ size = 16, className = "", style = {} }) => (
  <svg viewBox="0 0 16 16" width={size} height={size} className={className} style={style} aria-hidden>
    <path d="M8 1 L9.2 6.8 L15 8 L9.2 9.2 L8 15 L6.8 9.2 L1 8 L6.8 6.8 Z" fill="#7a925b"/>
  </svg>
);
