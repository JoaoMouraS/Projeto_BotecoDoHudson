import { useState } from "react";
import { Link } from "react-router-dom";
import Entrada from "../../components/Entrada/Entrada";
import api, { mensagemDeErro } from "../../services/api";

export default function EsqueciSenha() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setMsg(null);
    try {
      const { data } = await api.post("/api/auth/esqueci-senha", { email });
      setMsg({ ok: true, texto: data.mensagem });
    } catch (err) {
      setMsg({ ok: false, texto: mensagemDeErro(err) });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Entrada chamada={["Acontece", "com todos."]} placa={["CALMA, A", "GENTE AJUDA"]}
      texto="A gente manda um link para o seu e-mail e você cria uma senha nova.">
      <h1>Esqueci a senha</h1>
      <p>Informe seu e-mail. Se houver conta, enviamos um link para criar uma nova senha (vale 30 minutos).</p>
      {msg && <p className={`aviso ${msg.ok ? "aviso--ok" : "aviso--erro"}`} role="status">{msg.texto}</p>}
      {!msg?.ok && (
        <form onSubmit={enviar}>
          <div className="form-group">
            <label htmlFor="esq-email">E-mail</label>
            <input id="esq-email" type="email" placeholder="seuemail@exemplo.com" autoComplete="email" required maxLength={255}
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <button className="btn-login" disabled={enviando}>{enviando ? "Enviando..." : "Enviar link"}</button>
        </form>
      )}
      <p className="entrada__troca">Lembrou? <Link to="/login">Voltar para o login</Link></p>
    </Entrada>
  );
}
