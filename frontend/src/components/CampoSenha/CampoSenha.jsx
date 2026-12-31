import { useState } from "react";
import "./CampoSenha.css";

/** Campo de senha com botão de mostrar e esconder. */
export default function CampoSenha({ id, rotulo, ...props }) {
  const [visivel, setVisivel] = useState(false);
  return (
    <div className="form-group">
      <label htmlFor={id}>{rotulo}</label>
      <div className="campo-senha">
        <input id={id} type={visivel ? "text" : "password"} {...props} />
        <button type="button" aria-pressed={visivel} aria-label={`${visivel ? "Esconder" : "Mostrar"} senha`}
          onClick={() => setVisivel((v) => !v)}>
          {visivel ? "Esconder" : "Mostrar"}
        </button>
      </div>
    </div>
  );
}
