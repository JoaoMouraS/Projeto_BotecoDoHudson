import "./Bandeirinhas.css";

const CORES = ["#df6210", "#fff3e1", "#f9be79", "#a8330f", "#ffd9a8"];
const LARGURA = 48;
const TOTAL = 40;

/** Varal de bandeirinhas que atravessa a tela. Só enfeite: leitores de tela ignoram. */
export default function Bandeirinhas({ className = "" }) {
  return (
    <svg className={`bandeirinhas ${className}`} viewBox={`0 0 ${LARGURA * TOTAL} 64`} aria-hidden="true">
      {Array.from({ length: TOTAL }, (_, i) => {
        const x = i * LARGURA;
        const y = 6 + Math.sin(((i % 8) / 7) * Math.PI) * 14; // a corda faz uma barriga a cada 8 bandeiras
        return (
          <path key={i} d={`M${x + 5} ${y} h${LARGURA - 10} v36 l-${LARGURA / 2 - 5} -13 l-${LARGURA / 2 - 5} 13 Z`}
            fill={CORES[i % CORES.length]} stroke="#3e160c" strokeWidth="2.5" strokeLinejoin="round" />
        );
      })}
    </svg>
  );
}
