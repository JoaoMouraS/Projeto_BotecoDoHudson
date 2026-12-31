import { TRACO } from "./traco";

/** Pessoa em estilo caricatura: cabeça grande, corpo pequeno, contorno grosso. */
export function Pessoa({ x, y, pele, camisa, calca, cabelo, escala = 1, children }) {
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
export function Copo({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={TRACO} strokeWidth="3" strokeLinejoin="round">
      <path d="M-8 -22 L8 -22 L6 0 L-6 0 Z" fill="#ffb627" />
      <path d="M-9 -22 q2 -9 9 -7 q8 -3 9 7 Z" fill="#fff6e0" />
    </g>
  );
}

/** Braço por cima do corpo: contorno grosso por baixo, pele (ou manga) por cima. */
export function Braco({ d, cor }) {
  return (
    <g fill="none">
      <path d={d} strokeWidth="13" />
      <path d={d} stroke={cor} strokeWidth="6" />
    </g>
  );
}
