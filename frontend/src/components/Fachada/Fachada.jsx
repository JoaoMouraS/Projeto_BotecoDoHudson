import "./Fachada.css";

const TRACO = "#1a0f08";

/** Lâmpadas penduradas de ponta a ponta da fachada. */
const LAMPADAS = Array.from({ length: 15 }, (_, i) => {
  const x = 40 + i * 64;
  const t = (i % 5) / 4;
  return { x, y: 296 + Math.sin(t * Math.PI) * 24 };
});

/** Pessoa em estilo caricatura: cabeça grande, corpo pequeno, contorno grosso. */
function Pessoa({ x, y, pele, camisa, calca, cabelo, escala = 1, children }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`} stroke={TRACO} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-16 -62 L-20 0 L-3 0 L0 -40 L4 0 L21 0 L16 -62 Z" fill={calca} />
      <path d="M-24 0 h24 M1 0 h25" strokeWidth="8" />
      <path d="M-24 -128 Q0 -140 24 -128 L22 -56 Q0 -50 -22 -56 Z" fill={camisa} />
      <circle cx="0" cy="-164" r="33" fill={pele} />
      {cabelo}
      <path d="M-13 -168 q4 -6 8 0 M6 -168 q4 -6 8 0" fill="none" />
      <path d="M-13 -154 Q0 -134 14 -154 Z" fill="#fff" strokeWidth="3" />
      {children}
    </g>
  );
}

/** Copo americano com chope. */
function Copo({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={TRACO} strokeWidth="3" strokeLinejoin="round">
      <path d="M-8 -22 L8 -22 L6 0 L-6 0 Z" fill="#ffb627" />
      <path d="M-9 -22 q2 -9 9 -7 q8 -3 9 7 Z" fill="#fff6e0" />
    </g>
  );
}

/**
 * Caricatura da entrada do Boteco do Hudson à noite: o muro branco com o nome pintado,
 * o portão de ferro, o neon da caneca e a roda na calçada. Desenho próprio, sem foto.
 */
export default function Fachada({ className = "" }) {
  return (
    <svg className={`fachada ${className}`} viewBox="0 0 1000 720" preserveAspectRatio="xMaxYMax slice" role="img"
      aria-label="Desenho da entrada do Boteco do Hudson à noite, com uma roda de samba na calçada">
      <defs>
        <linearGradient id="f-ceu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b0f1c" /><stop offset=".55" stopColor="#4a1d1f" /><stop offset="1" stopColor="#8a3215" />
        </linearGradient>
        <linearGradient id="f-muro" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9cfa6" /><stop offset=".45" stopColor="#ffe9c4" /><stop offset="1" stopColor="#dfae78" />
        </linearGradient>
        <radialGradient id="f-salao" cx=".5" cy=".4" r=".8">
          <stop offset="0" stopColor="#ffc24d" /><stop offset=".6" stopColor="#ee6a20" /><stop offset="1" stopColor="#8f2f10" />
        </radialGradient>
        <radialGradient id="f-luz"><stop offset="0" stopColor="#ffd987" stopOpacity=".75" /><stop offset="1" stopColor="#ffb627" stopOpacity="0" /></radialGradient>
        <linearGradient id="f-chao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5a3a" /><stop offset="1" stopColor="#2a1a12" /></linearGradient>
        <pattern id="f-telha" width="22" height="10" patternUnits="userSpaceOnUse"><path d="M0 0 V10 M11 0 V10" stroke="#17120f" strokeWidth="3" /></pattern>
      </defs>

      {/* Céu, lua e fios do poste */}
      <rect width="1000" height="720" fill="url(#f-ceu)" />
      <circle cx="108" cy="92" r="34" fill="#ffe9b8" /><circle cx="122" cy="84" r="30" fill="#2a1420" />
      <g fill="#ffe9b8">
        {[[210, 60], [330, 100], [420, 40], [560, 88], [700, 46], [60, 190], [260, 150]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.5" />)}
      </g>
      <g fill="none" stroke="#120a0c" strokeWidth="3"><path d="M0 128 Q480 190 1000 70" /><path d="M0 146 Q480 212 1000 92" /></g>

      {/* Mata atrás do muro */}
      <path d="M0 262 Q20 196 70 214 Q100 168 150 200 Q210 172 232 218 Q290 204 300 270 L300 300 L0 300 Z" fill="#1d2a16" stroke={TRACO} strokeWidth="4" />

      {/* Anexo: chapa de ferro e o mural do cavaquinho */}
      <path d="M-10 262 L300 252 L300 600 L-10 600 Z" fill="#3a332f" stroke={TRACO} strokeWidth="6" />
      <path d="M-10 262 L300 252 L300 366 L-10 370 Z" fill="url(#f-telha)" />
      <path d="M-10 370 L300 366" stroke="#cdb79b" strokeWidth="8" />
      <g stroke={TRACO} strokeWidth="5" strokeLinejoin="round">
        <circle cx="128" cy="486" r="98" fill="#f08a34" />
        <circle cx="128" cy="486" r="80" fill="#ffb14e" strokeWidth="3" />
        <g transform="rotate(28 128 486)">
          <path d="M121 386 h14 v72 h-14 Z" fill="#1e140d" /><path d="M115 368 h26 l-4 22 h-18 Z" fill="#1e140d" />
          <path d="M128 452 q28 0 26 24 q-2 12 6 22 q12 34 -32 36 q-44 -2 -32 -36 q8 -10 6 -22 q-2 -24 26 -24 Z" fill="#1e140d" />
          <circle cx="128" cy="494" r="11" fill="#ffb14e" strokeWidth="0" />
        </g>
      </g>

      {/* Muro branco com o nome pintado */}
      <path d="M690 170 L700 116 L860 108 L872 160 Z" fill="#dcc09a" stroke={TRACO} strokeWidth="6" strokeLinejoin="round" />
      <path d="M684 122 L700 96 L866 90 L886 112 Z" fill="#b14a22" stroke={TRACO} strokeWidth="6" strokeLinejoin="round" />
      <path d="M296 172 Q640 150 1012 160 L1012 600 L296 600 Z" fill="url(#f-muro)" stroke={TRACO} strokeWidth="7" strokeLinejoin="round" />
      <text x="322" y="272" textLength="650" lengthAdjust="spacingAndGlyphs" className="fachada__nome" transform="rotate(-1 640 240)">BOTECO DO HUDSON</text>

      {/* Mural vermelho */}
      <path d="M612 600 L612 486 q16 -34 28 -4 q12 -70 34 -18 q12 -30 28 4 q18 -74 38 -8 q14 -34 32 6 q20 -46 32 8 L820 600 Z" fill="#d8322a" opacity=".85" />
      <g fill="#d8322a" opacity=".6">{[[630, 440, 6], [668, 418, 9], [706, 446, 5], [742, 410, 7], [790, 432, 8]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>
      <g fill="#ffc65c" stroke={TRACO} strokeWidth="5"><rect x="628" y="338" width="38" height="38" /><rect x="690" y="336" width="38" height="38" /></g>
      <path d="M647 338 v38 M709 336 v38" stroke={TRACO} strokeWidth="4" />

      {/* Portão aberto: salão, neon e gente lá dentro */}
      <rect x="336" y="336" width="244" height="264" fill="url(#f-salao)" stroke={TRACO} strokeWidth="7" />
      <g className="fachada__neon" fill="none" stroke="#fff1d0" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M430 392 v52 h48 v-52 M478 402 h12 q8 0 8 8 v14 q0 8 -8 8 h-12 M444 406 v26 M454 406 v26 M464 406 v26" />
        <path d="M428 392 q-10 -14 6 -20 q4 -16 20 -10 q14 -10 22 6 q14 6 4 24 Z" />
      </g>
      <g fill="#3b1509">
        <path d="M362 600 V520 q2 -20 20 -20 q-14 -10 -10 -24 q6 -16 22 -10 q14 8 6 24 q-4 8 -10 10 q22 2 22 24 V600 Z" />
        <path d="M414 600 V500 q4 -18 22 -18 q-12 -8 -8 -22 q8 -14 22 -6 q12 8 4 22 q18 0 26 -30 l10 3 q-6 38 -26 48 V600 Z" />
        <path d="M490 600 V524 q4 -20 22 -20 q-14 -10 -8 -24 q8 -14 22 -6 q12 10 4 24 q22 2 24 26 V600 Z" />
      </g>
      <Copo x={486} y={450} />
      <g stroke={TRACO} strokeWidth="5" fill="#57504b">
        <path d="M336 336 L304 350 V612 L336 600 Z" /><path d="M580 336 L608 350 V612 L580 600 Z" />
      </g>
      <path d="M314 346 V608 M325 341 V604 M590 341 V604 M599 346 V608 M304 440 L336 434 M580 434 L608 440 M304 530 L336 522 M580 522 L608 530" stroke={TRACO} strokeWidth="3" />

      {/* Quadro de aviso */}
      <g transform="translate(6 -42) rotate(2 886 440)">
        <rect x="838" y="368" width="98" height="132" rx="4" fill="#20160f" stroke="#8a5526" strokeWidth="8" />
        <text x="887" y="412" className="fachada__giz" textAnchor="middle">SAMBA</text>
        <text x="887" y="442" className="fachada__giz" textAnchor="middle">&amp; PAGODE</text>
        <path d="M858 466 h58 M866 480 h42" stroke="#fbf4ea" strokeWidth="3" strokeLinecap="round" opacity=".7" />
      </g>

      {/* Varal de lâmpadas */}
      <path d={LAMPADAS.map((l, i) => `${i ? "L" : "M"}${l.x} ${l.y}`).join(" ")} fill="none" stroke={TRACO} strokeWidth="3" />
      {LAMPADAS.map((l) => (
        <g key={l.x}><circle cx={l.x} cy={l.y + 9} r="30" fill="url(#f-luz)" /><circle cx={l.x} cy={l.y + 9} r="7" fill="#fff0c2" stroke={TRACO} strokeWidth="2.5" /></g>
      ))}

      {/* Calçada e rua */}
      <path d="M-10 598 L1010 598 L1010 720 L-10 720 Z" fill="url(#f-chao)" stroke={TRACO} strokeWidth="6" />
      <path d="M-10 676 L1010 664" stroke="#e9cfa6" strokeWidth="9" opacity=".75" />
      <path d="M336 602 L250 664 L668 662 L580 602 Z" fill="#ffb627" opacity=".28" />
      <g stroke={TRACO} strokeWidth="2.5" opacity=".45"><path d="M120 600 L70 672 M720 600 L770 668 M880 600 L950 666 M-10 634 L1010 630" /></g>

      {/* Mesa com o balde de cerveja */}
      <g stroke={TRACO} strokeWidth="4" strokeLinejoin="round">
        <path d="M212 560 L196 652 M282 560 L300 652 M202 616 h90" fill="none" strokeWidth="9" />
        <ellipse cx="247" cy="556" rx="68" ry="14" fill="#8a5526" />
        {[228, 246, 264].map((x, i) => (
          <path key={x} d={`M${x - 7} 526 v-24 q0 -8 3 -12 v-14 h8 v14 q3 4 3 12 v24 Z`} fill={i === 1 ? "#7a3a12" : "#1f7a3a"} />
        ))}
        <path d="M212 516 h70 l-8 38 h-54 Z" fill="#c9c4bd" />
      </g>
      <Copo x={194} y={556} /><Copo x={302} y={556} />

      {/* A roda */}
      <Pessoa x={650} y={654} pele="#8a5230" camisa="#ffb627" calca="#2b3a55"
        cabelo={<path d="M-34 -172 q2 -34 34 -34 q32 0 34 34 Z M-40 -172 h80" fill="#fbf4ea" />}>
        {/* pandeiro */}
        <path d="M-22 -120 Q-46 -96 -26 -88 M22 -120 Q50 -108 34 -92" fill="none" strokeWidth="11" />
        <path d="M-22 -120 Q-46 -96 -26 -88 M22 -120 Q50 -108 34 -92" fill="none" stroke="#8a5230" strokeWidth="5" />
        <circle cx="4" cy="-90" r="27" fill="#fff0d2" strokeWidth="7" stroke="#b14a22" /><circle cx="4" cy="-90" r="31" fill="none" strokeWidth="3" />
      </Pessoa>
      <Pessoa x={758} y={662} pele="#d99a6c" camisa="#ff5a1f" calca="#3a2717" escala={1.08}
        cabelo={<path d="M-34 -160 q-8 -44 34 -42 q42 -2 34 42 q-6 -22 -20 -24 q-24 6 -48 24 Z" fill="#23130b" />}>
        {/* cavaquinho */}
        <g transform="rotate(-24 0 -92)">
          <path d="M14 -98 h62 v10 h-62 Z M76 -102 h16 v18 h-16 Z" fill="#5b2f14" />
          <path d="M22 -93 q0 -20 -18 -18 q-8 2 -14 -2 q-26 -4 -26 20 q0 24 26 20 q6 -4 14 -2 q18 2 18 -18 Z" fill="#e08a35" />
          <circle cx="-4" cy="-93" r="7" fill="#23130b" />
        </g>
        <path d="M-22 -122 Q-40 -100 -14 -92 M22 -122 Q58 -120 50 -108" fill="none" strokeWidth="11" />
        <path d="M-22 -122 Q-40 -100 -14 -92 M22 -122 Q58 -120 50 -108" fill="none" stroke="#d99a6c" strokeWidth="5" />
      </Pessoa>
      <Pessoa x={886} y={656} pele="#5e3620" camisa="#fbf4ea" calca="#7a1f1a"
        cabelo={<path d="M-36 -160 q-14 -20 0 -34 q4 -22 26 -18 q14 -12 28 2 q22 2 18 24 q12 14 -2 28 q-4 -18 -16 -22 q-20 6 -38 0 q-14 6 -16 20 Z" fill="#170c06" />}>
        {/* tantã */}
        <path d="M-24 -96 h50 l-6 60 h-38 Z" fill="#b14a22" /><ellipse cx="1" cy="-96" rx="25" ry="9" fill="#fff0d2" />
        <path d="M-22 -122 Q-44 -108 -14 -100 M22 -122 Q48 -116 16 -100" fill="none" strokeWidth="11" />
        <path d="M-22 -122 Q-44 -108 -14 -100 M22 -122 Q48 -116 16 -100" fill="none" stroke="#5e3620" strokeWidth="5" />
      </Pessoa>
      <g className="fachada__notas" fill="#ffb627" stroke={TRACO} strokeWidth="2.5">
        <path d="M700 452 a9 7 0 1 1 -4 -6 v-34 l26 -7 v32 a9 7 0 1 1 -4 -6 v-16 l-18 5 Z" />
        <path d="M812 440 a8 6 0 1 1 -4 -5 v-32 q14 4 12 18 q-4 -7 -8 -7 Z" />
      </g>
    </svg>
  );
}
