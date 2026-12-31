import { useEffect, useState } from "react";
import { AJUSTE_INICIAL, MOLDURAS, carregarFonteDaMoldura, desenharMoldura } from "../../utils/moldura";
import "./MolduraFoto.css";

const CONTROLES = [
  { campo: "zoom", nome: "Zoom", min: 1, max: 2.5, step: 0.05 },
  { campo: "x", nome: "Lados", min: 0, max: 100, step: 1 },
  { campo: "y", nome: "Altura", min: 0, max: 100, step: 1 },
];

/**
 * Escolha da moldura de aniversário e do enquadramento da foto. O resultado fica no próprio canvas
 * (`canvasRef`): quem usa transforma em arquivo com `canvasParaArquivo` na hora de enviar.
 */
export default function MolduraFoto({ arquivo, nome = "", canvasRef }) {
  const [img, setImg] = useState(null);
  const [moldura, setMoldura] = useState(MOLDURAS[0].id);
  const [ajuste, setAjuste] = useState(AJUSTE_INICIAL);
  const primeiroNome = nome.trim().split(/\s+/)[0];

  useEffect(() => {
    let ativo = true;
    const url = URL.createObjectURL(arquivo);
    const nova = new Image();
    nova.onload = async () => {
      await carregarFonteDaMoldura();
      if (!ativo) return;
      setAjuste(AJUSTE_INICIAL);
      setImg(nova);
    };
    nova.src = url;
    return () => {
      ativo = false;
      URL.revokeObjectURL(url);
    };
  }, [arquivo]);

  useEffect(() => {
    if (img && canvasRef.current) desenharMoldura(canvasRef.current, img, { moldura, nome: primeiroNome, ajuste });
  }, [img, moldura, primeiroNome, ajuste, canvasRef]);

  return (
    <div className="moldura-foto">
      <canvas ref={canvasRef} role="img" aria-label="Prévia da foto do convite" />
      <div className="moldura-foto__opcoes" role="group" aria-label="Moldura da foto">
        {MOLDURAS.map((m) => (
          <button key={m.id} type="button" aria-pressed={moldura === m.id} onClick={() => setMoldura(m.id)}>{m.nome}</button>
        ))}
      </div>
      {moldura !== "sem" && (
        <div className="moldura-foto__ajustes">
          {CONTROLES.map(({ campo, nome: rotulo, ...limites }) => (
            <label key={campo}>
              <span>{rotulo}</span>
              <input type="range" {...limites} value={ajuste[campo]}
                onChange={(e) => setAjuste((a) => ({ ...a, [campo]: Number(e.target.value) }))} />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
