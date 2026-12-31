import { Braco, Copo, Pessoa } from "../Fachada/Pessoa";
import { TRACO } from "../Fachada/traco";
import "./MesaReservada.css";

/** Caricatura da reserva: o garçom chegando com a bandeja e a turma brindando na mesa guardada. */
export default function MesaReservada({ className = "" }) {
  return (
    <svg className={`mesa-reservada ${className}`} viewBox="0 0 640 520" role="img"
      aria-label="Desenho de um garçom com a bandeja e três amigos brindando em uma mesa reservada">
      <defs>
        <pattern id="m-xadrez" width="44" height="44" patternUnits="userSpaceOnUse">
          <rect width="44" height="44" fill="#fff3e1" />
          <path d="M0 0 h22 v44 h-22 Z M0 0 h44 v22 h-44 Z" fill="#c8371f" opacity=".55" />
          <rect width="22" height="22" fill="#a3200f" />
        </pattern>
      </defs>

      <ellipse cx="370" cy="508" rx="262" ry="12" fill="#3e160c" opacity=".35" />
      <ellipse cx="100" cy="508" rx="62" ry="10" fill="#3e160c" opacity=".35" />

      {/* Confete do brinde */}
      <g className="mesa-reservada__confete" stroke={TRACO} strokeWidth="2.5">
        {[[236, 70, "#fff3e1"], [300, 34, "#f9be79"], [372, 60, "#a3200f"], [436, 26, "#fff3e1"], [512, 56, "#f9be79"], [592, 92, "#fff3e1"], [196, 128, "#a3200f"]].map(([x, y, cor], i) => (
          <rect key={x} x={x} y={y} width="13" height="13" rx="2" fill={cor} transform={`rotate(${i * 27} ${x} ${y})`} />
        ))}
      </g>

      {/* A turma, atrás da mesa */}
      <Pessoa x={262} y={516} escala={1.4} pele="#8a5230" camisa="#fff3e1" calca="#2b3a55"
        cabelo={<path d="M-34 -160 q-10 -46 34 -44 q44 -2 34 44 l4 34 q-12 2 -12 -14 l-4 -34 q-26 2 -44 -8 q-4 40 -10 44 q-10 2 -8 -10 Z" fill="#23130b" />}>
        <Braco d="M22 -122 Q48 -132 40 -196" cor="#8a5230" />
        <Copo x={41} y={-198} />
      </Pessoa>
      <Pessoa x={520} y={516} escala={1.4} pele="#5e3620" camisa="#1f7a5a" calca="#3a2717"
        cabelo={<path d="M-34 -166 q0 -36 34 -36 q34 0 34 36 q-34 -16 -68 0 Z" fill="#170c06" />}>
        <path d="M-15 -146 q15 22 31 0 q2 18 -15 20 q-17 -2 -16 -20 Z" fill="#170c06" />
        <path d="M-10 -148 Q0 -138 11 -148 Z" fill="#fff" strokeWidth="2.5" />
        <Braco d="M-22 -122 Q-46 -134 -38 -196" cor="#5e3620" />
        <Copo x={-39} y={-198} />
      </Pessoa>
      {/* Aniversariante */}
      <Pessoa x={391} y={510} escala={1.45} pele="#d99a6c" camisa="#a3200f" calca="#3a2717"
        cabelo={<>
          <path d="M-34 -160 q-6 -42 34 -42 q40 0 34 42 q-8 -24 -24 -26 q-24 8 -44 26 Z" fill="#7a3a12" />
          <path d="M-20 -194 L4 -248 L24 -192 Q2 -204 -20 -194 Z" fill="#f9be79" />
          <path d="M-12 -211 L16 -217 M-5 -227 L11 -231" stroke="#a3200f" strokeWidth="6" />
          <circle cx="4" cy="-249" r="8" fill="#fff3e1" />
        </>} />

      {/* Mesa com toalha xadrez */}
      <g stroke={TRACO} strokeWidth="6" strokeLinejoin="round">
        <path d="M182 398 L600 398 L618 480 q-18 14 -36 0 q-18 14 -36 0 q-18 14 -36 0 q-18 14 -36 0 q-18 14 -36 0 q-18 14 -36 0 q-18 14 -36 0 q-18 14 -36 0 q-18 14 -36 0 q-18 14 -36 0 q-18 14 -36 0 q-18 14 -34 0 Z" fill="url(#m-xadrez)" />
        <path d="M172 382 h438 v20 h-438 Z" fill="#7a3a12" />
      </g>

      {/* Plaquinha */}
      <g transform="rotate(-2 391 372)">
        <path d="M304 338 h174 v50 h-174 Z" fill="#3e160c" stroke={TRACO} strokeWidth="5" strokeLinejoin="round" />
        <path d="M311 345 h160 v36 h-160 Z" fill="none" stroke="#f9be79" strokeWidth="2.5" />
        <text x="391" y="373" textAnchor="middle" className="mesa-reservada__placa">RESERVADO</text>
      </g>

      {/* Petisco e garrafa */}
      <g stroke={TRACO} strokeWidth="4" strokeLinejoin="round">
        <path d="M206 366 q6 -14 16 -6 q8 -12 18 0 q12 -8 16 6 Z" fill="#e8a23c" />
        <path d="M194 366 h74 l-12 16 h-50 Z" fill="#fff3e1" />
        <g transform="translate(46 0)">
        <path d="M524 382 v-52 q0 -10 6 -18 v-24 h16 v24 q6 8 6 18 v52 Z" fill="#7a3a12" />
        <rect x="524" y="338" width="28" height="24" fill="#f9be79" /><rect x="529" y="280" width="18" height="10" fill="#f9be79" />
        </g>
      </g>

      {/* Garçom */}
      <Pessoa x={104} y={508} escala={1.62} pele="#c98a5c" camisa="#fff3e1" calca="#23130b"
        cabelo={<path d="M-34 -166 q-2 -36 32 -36 q38 -2 36 36 q-8 -16 -20 -18 q-28 4 -48 18 Z" fill="#170c06" />}>
        <path d="M-19 -98 L19 -98 L22 -34 Q0 -26 -22 -34 Z" fill="#df6210" />
        <path d="M0 -124 l-13 -8 v16 Z M0 -124 l13 -8 v16 Z" fill="#a3200f" strokeWidth="3" />
        <path d="M-17 -158 q8 -9 17 -2 q9 -7 17 2 q-9 6 -17 1 q-8 5 -17 -1 Z" fill="#170c06" strokeWidth="2" />
        <Braco d="M22 -120 Q42 -104 24 -80" cor="#fff3e1" />
        <Braco d="M-22 -120 Q-50 -128 -36 -206" cor="#fff3e1" />
        <ellipse cx="-22" cy="-212" rx="40" ry="7" fill="#c9c4bd" />
        <Copo x={-44} y={-215} /><Copo x={-22} y={-215} /><Copo x={0} y={-215} />
      </Pessoa>
    </svg>
  );
}
