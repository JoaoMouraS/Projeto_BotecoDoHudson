import { Braco, Copo, Pessoa } from "../Fachada/Pessoa";
import { TRACO } from "../Fachada/traco";
import "./Balcao.css";

const GARRAFAS = ["#1f7a3a", "#7a3a12", "#f9be79", "#a3200f", "#1f7a3a"];

/** Prateleira com garrafas, atrás do balcão. */
function Prateleira({ x, y, trocar = 0 }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={TRACO} strokeWidth="4" strokeLinejoin="round">
      {GARRAFAS.map((_, i) => (
        <path key={i} d={`M${12 + i * 25} 0 v-34 q0 -7 5 -12 v-15 h8 v15 q5 5 5 12 v34 Z`} fill={GARRAFAS[(i + trocar) % GARRAFAS.length]} />
      ))}
      <rect x="0" y="0" width="146" height="11" fill="#8a5526" />
    </g>
  );
}

/** Caricatura do balcão: toldo listrado, o dono servindo chope e um cliente chegando. `placa` é a frase da plaquinha. */
export default function Balcao({ placa = ["FIADO SÓ", "AMANHÃ"] }) {
  return (
    <svg className="balcao" viewBox="0 0 680 500" role="img" aria-label={`Desenho do balcão do boteco com a placa "${placa.join(" ")}"`}>
      <ellipse cx="340" cy="488" rx="322" ry="12" fill="#3e160c" opacity=".35" />

      {/* Fundo do bar */}
      <path d="M84 84 h452 v260 h-452 Z" fill="#6b2410" stroke={TRACO} strokeWidth="7" />
      <path d="M84 84 h452 v34 h-452 Z" fill="#3e160c" opacity=".55" />
      <Prateleira x={98} y={196} /><Prateleira x={376} y={196} trocar={2} />
      <Prateleira x={98} y={284} trocar={3} /><Prateleira x={376} y={284} trocar={1} />

      {/* Quem serve */}
      <Pessoa x={310} y={480} escala={1.6} pele="#c98a5c" camisa="#fff3e1" calca="#23130b"
        cabelo={<path d="M-34 -174 q4 -30 34 -30 q32 0 34 30 q-34 -12 -68 0 Z M-41 -174 q41 -14 82 0" fill="#df6210" />}>
        <path d="M-20 -158 q10 -9 20 -2 q10 -7 20 2 q-10 7 -20 1 q-10 6 -20 -1 Z" fill="#170c06" strokeWidth="2" />
        <path d="M-15 -128 L-12 -96 H12 L15 -128" fill="none" strokeWidth="4" />
        <path d="M-20 -98 H20 L22 -56 H-22 Z" fill="#df6210" />
        <Braco d="M22 -120 Q52 -122 50 -162" cor="#fff3e1" />
        <Copo x={51} y={-164} />
        <Braco d="M-22 -120 Q-46 -104 -40 -86" cor="#fff3e1" />
      </Pessoa>

      {/* Balcão */}
      <g stroke={TRACO} strokeWidth="6" strokeLinejoin="round">
        <path d="M74 362 h472 v124 h-472 Z" fill="#a34a1c" />
        <path d="M60 340 h500 v26 h-500 Z" fill="#f9be79" />
        <g fill="#8a3a14" strokeWidth="4"><rect x="92" y="384" width="98" height="84" /><rect x="430" y="384" width="98" height="84" /></g>
      </g>

      {/* Chopeira */}
      <g stroke={TRACO} strokeWidth="5" strokeLinejoin="round">
        <path d="M146 340 v-66 q0 -18 18 -18 h42 q18 0 18 18 v20 h-20 v-14 h-32 v60 Z" fill="#e9dcc8" />
        <path d="M208 256 v-26 h12 v26 Z" fill="#a3200f" /><circle cx="214" cy="226" r="9" fill="#df6210" />
      </g>
      <Copo x={214} y={340} />
      <Copo x={420} y={340} /><Copo x={446} y={340} />

      {/* Plaquinha */}
      <g transform="rotate(-2 310 426)">
        <rect x="206" y="380" width="208" height="92" rx="6" fill="#20160f" stroke="#f9be79" strokeWidth="6" />
        {placa.map((linha, i) => <text key={linha} x="310" y={i ? 459 : 420} textAnchor="middle" className="balcao__placa">{linha}</text>)}
      </g>

      {/* Toldo */}
      <g stroke={TRACO} strokeWidth="6" strokeLinejoin="round">
        {Array.from({ length: 9 }, (_, i) => {
          const topo = 84 + i * 50.2;
          const base = 50 + i * 57.8;
          return <path key={i} d={`M${topo} 24 h50.2 L${base + 57.8} 92 q0 28 -28.9 28 q-28.9 0 -28.9 -28 Z`} fill={i % 2 ? "#fff3e1" : "#a3200f"} />;
        })}
      </g>

      {/* Cliente */}
      <Pessoa x={604} y={486} escala={1.42} pele="#8a5230" camisa="#f9be79" calca="#2b3a55"
        cabelo={<path d="M-34 -160 q-14 -48 34 -46 q48 -2 34 46 q-4 -20 -18 -26 q-22 8 -34 2 q-12 6 -16 24 Z" fill="#170c06" />}>
        <Braco d="M-22 -120 Q-50 -132 -42 -190" cor="#8a5230" />
        <Copo x={-43} y={-192} />
        <Braco d="M22 -120 Q42 -100 26 -78" cor="#8a5230" />
      </Pessoa>
    </svg>
  );
}
